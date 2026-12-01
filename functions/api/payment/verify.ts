// Cloudflare Pages Functions: Route handler for /api/payment/verify
// Verifies Telegram Stars, TON on-chain transfers, and GRAM Jetton (TEP-74) transfers against TonAPI & ADMIN_TREASURY_WALLET

import { activeIntents, getTreasuryWallet, PLAN_PRICING, PaymentPlan } from './intent';
import { OrdersStore } from '../payments/stars/ordersStore';
import { getCorsHeaders, isLocalDevHost, verifyTelegramInitData } from '../payments/stars/auth';
import { GRAM_JETTON_MASTER, isSameTonAddress } from '../../../utils/tonJetton';

interface Context {
  request: Request;
  env: Record<string, string>;
}

const verifiedTransactionHashes = new Set<string>();

function isValidTxOrBoc(val: string): boolean {
  const trimmed = val.trim();
  if (trimmed.length < 32) return false;
  if (/^(boc_|tx_|demo_|sim_|fake_)/i.test(trimmed)) return false;
  return true;
}

async function computeSha256HexFromBase64(b64: string): Promise<string | null> {
  try {
    const clean = b64.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

async function resolveCandidateTxIds(txOrBoc: string): Promise<string[]> {
  const clean = txOrBoc.trim();
  const candidates: string[] = [];
  if (/^[0-9a-fA-F]{64}$/.test(clean)) {
    candidates.push(clean);
  } else {
    const hashed = await computeSha256HexFromBase64(clean);
    if (hashed) candidates.push(hashed);
    candidates.push(clean);
  }
  return candidates;
}

function getTonApiHeaders(env?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { Accept: 'application/json' };
  if (env?.TONAPI_KEY) {
    h['Authorization'] = `Bearer ${env.TONAPI_KEY}`;
  }
  return h;
}

async function fetchTransactionByAnyId(
  id: string,
  tonApiHeaders: Record<string, string>
): Promise<any | null> {
  try {
    const txRes = await fetch(
      `https://tonapi.io/v2/blockchain/transactions/${encodeURIComponent(id)}`,
      { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
    );
    if (txRes.ok) {
      return await txRes.json();
    }

    const msgRes = await fetch(
      `https://tonapi.io/v2/blockchain/messages/${encodeURIComponent(id)}/transaction`,
      { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
    );
    if (msgRes.ok) {
      return await msgRes.json();
    }
  } catch {
    // Indexer lag or network timeout
  }
  return null;
}

async function verifyTonTransactionOnChain(
  txOrBoc: string,
  expectedReceiver: string,
  expectedMinNano: bigint,
  env?: Record<string, string>
): Promise<{ verified: boolean; pending?: boolean; txId?: string; reason?: string }> {
  const tonApiHeaders = getTonApiHeaders(env);
  const candidates = await resolveCandidateTxIds(txOrBoc);
  const minAccepted = (expectedMinNano * 98n) / 100n;

  for (const id of candidates) {
    const tx = await fetchTransactionByAnyId(id, tonApiHeaders);
    if (!tx || tx.success === false || tx.aborted === true) continue;

    // 1. Check outgoing messages from sender wallet to treasury
    const outMsgs = Array.isArray(tx.out_msgs) ? tx.out_msgs : [];
    const matchedOut = outMsgs.find((m: any) => {
      const value = BigInt(m?.value || 0);
      const dest = m?.destination?.address || '';
      return value >= minAccepted && isSameTonAddress(dest, expectedReceiver);
    });
    if (matchedOut) {
      return { verified: true, txId: tx.hash || id };
    }

    // 2. Check incoming message directly on treasury account
    const inValue = BigInt(tx?.in_msg?.value || 0);
    const inDest = tx?.in_msg?.destination?.address || tx?.account?.address || '';
    if (inValue >= minAccepted && isSameTonAddress(inDest, expectedReceiver)) {
      return { verified: true, txId: tx.hash || id };
    }

    // 3. Fallback: inspect TonAPI event TonTransfer actions for this tx hash
    const eventLookupId = tx.hash || id;
    try {
      const evRes = await fetch(
        `https://tonapi.io/v2/events/${encodeURIComponent(eventLookupId)}`,
        { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
      );
      if (evRes.ok) {
        const ev = (await evRes.json()) as any;
        const actions = Array.isArray(ev?.actions) ? ev.actions : [];
        const matchedTransfer = actions.find((a: any) => {
          if (a?.type !== 'TonTransfer' || a?.status !== 'ok') return false;
          const transfer = a.TonTransfer;
          const amount = BigInt(transfer?.amount || 0);
          const recipient = transfer?.recipient?.address || '';
          return amount >= minAccepted && isSameTonAddress(recipient, expectedReceiver);
        });
        if (matchedTransfer) {
          return { verified: true, txId: tx.hash || ev.event_id || id };
        }
      }
    } catch {}
  }

  return {
    verified: false,
    pending: true,
    reason: 'Transaction not yet confirmed to treasury on TON Mainnet indexer',
  };
}

async function verifyGramJettonTransferOnChain(
  txOrBoc: string,
  expectedReceiver: string,
  expectedMinUnits: bigint,
  env?: Record<string, string>
): Promise<{ verified: boolean; pending?: boolean; txId?: string; reason?: string }> {
  const tonApiHeaders = getTonApiHeaders(env);
  const candidates = await resolveCandidateTxIds(txOrBoc);
  const minAccepted = (expectedMinUnits * 98n) / 100n;

  for (const id of candidates) {
    // First resolve canonical tx hash if possible
    const tx = await fetchTransactionByAnyId(id, tonApiHeaders);
    const eventIds = Array.from(new Set([tx?.hash, id].filter(Boolean) as string[]));

    for (const evId of eventIds) {
      try {
        const evRes = await fetch(
          `https://tonapi.io/v2/events/${encodeURIComponent(evId)}`,
          { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
        );
        if (!evRes.ok) continue;
        const ev = (await evRes.json()) as any;
        if (ev?.in_progress) {
          return {
            verified: false,
            pending: true,
            reason: 'GRAM Jetton transfer is still finalizing on TON Mainnet',
          };
        }
        const actions = Array.isArray(ev?.actions) ? ev.actions : [];
        const matchedGram = actions.find((a: any) => {
          if (a?.type !== 'JettonTransfer' || a?.status !== 'ok') return false;
          const jt = a.JettonTransfer;
          const jettonAddr = jt?.jetton?.address || '';
          const recipientAddr = jt?.recipient?.address || '';
          const amount = BigInt(jt?.amount || 0);
          return (
            isSameTonAddress(jettonAddr, GRAM_JETTON_MASTER) &&
            isSameTonAddress(recipientAddr, expectedReceiver) &&
            amount >= minAccepted
          );
        });

        if (matchedGram) {
          return { verified: true, txId: tx?.hash || ev?.event_id || evId };
        }
      } catch {}
    }
  }

  return {
    verified: false,
    pending: true,
    reason: 'GRAM Jetton transfer not yet confirmed to treasury on TON Mainnet indexer',
  };
}

export async function onRequestOptions(context: Context): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env),
  });
}

export async function onRequestPost(context: Context): Promise<Response> {
  const headers = getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env);

  let payload: any = null;
  try {
    payload = await context.request.json();
  } catch {
    return new Response(
      JSON.stringify({
        success: false,
        status: 'FAILED',
        error: 'MALFORMED_JSON',
        message: 'Malformed JSON payload',
      }),
      { status: 400, headers }
    );
  }

  if (payload?.isSimulation === true) {
    return new Response(
      JSON.stringify({
        success: false,
        status: 'FAILED',
        error: 'SIMULATION_REJECTED',
        message: 'DEMO SIMULATION — no blockchain transaction was sent. Cannot grant real PRO.',
      }),
      { status: 400, headers }
    );
  }

  const { method, plan, txHash, boc, invoicePayload, telegramPaymentIdentifier, amount, intentId } =
    payload || {};
  const normalizedPlan = String(plan || '').toUpperCase();

  if (normalizedPlan !== 'STARTER' && normalizedPlan !== 'PRO' && normalizedPlan !== 'WHALE') {
    return new Response(
      JSON.stringify({
        success: false,
        status: 'FAILED',
        error: 'INVALID_PLAN',
        message: 'Invalid subscription plan',
      }),
      { status: 400, headers }
    );
  }
  const typedPlan = normalizedPlan as PaymentPlan;

  // TELEGRAM STARS FLOW: verify against authoritative server order store
  if (method === 'STARS') {
    const chargeId = telegramPaymentIdentifier || invoicePayload;
    if (!chargeId || !amount) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'MISSING_STARS_FIELDS',
          message: 'Missing Telegram Stars invoice verification fields',
        }),
        { status: 400, headers }
      );
    }

    const order = await OrdersStore.getOrderByPayloadAsync(invoicePayload || '', context.env);
    if (!order || order.status !== 'PAID') {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'UNVERIFIED_STARS_ORDER',
          message: 'Telegram Stars receipt has not been confirmed by webhook',
        }),
        { status: 402, headers }
      );
    }

    const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
    return new Response(
      JSON.stringify({
        success: true,
        status: 'CONFIRMED',
        paymentId: chargeId,
        plan: typedPlan,
        method: 'STARS',
        expiresAt,
        message: `Verified Telegram Stars payment for ${typedPlan}. Access granted.`,
      }),
      { status: 200, headers }
    );
  }

  // TON OR GRAM JETTON ON-CHAIN FLOW
  if (method === 'TON' || method === 'GRAM') {
    const rawProof = String(txHash || boc || '').trim();
    if (!rawProof || !isValidTxOrBoc(rawProof)) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'INVALID_TX_HASH',
          message: `Valid ${method} BOC or 64-char transaction hash is required`,
        }),
        { status: 400, headers }
      );
    }

    if (verifiedTransactionHashes.has(rawProof)) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'DUPLICATE_HASH_REJECTED',
          message: 'Duplicate transaction hash already used. Replay claim rejected.',
        }),
        { status: 400, headers }
      );
    }

    const isDevHost = isLocalDevHost(context.request, context.env);
    const treasuryWallet = getTreasuryWallet(context.env, isDevHost);
    if (!treasuryWallet) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'TREASURY_NOT_CONFIGURED',
          message: 'Server ADMIN_TREASURY_WALLET is not configured',
        }),
        { status: 503, headers }
      );
    }

    // Validate intent if supplied
    if (intentId) {
      const intent = activeIntents.get(intentId);
      if (intent) {
        if (intent.expiry < Date.now()) {
          return new Response(
            JSON.stringify({
              success: false,
              status: 'FAILED',
              error: 'INTENT_EXPIRED',
              message: 'Payment intent has expired. Please start a new payment.',
            }),
            { status: 400, headers }
          );
        }
        if (intent.plan !== typedPlan || intent.asset !== method) {
          return new Response(
            JSON.stringify({
              success: false,
              status: 'FAILED',
              error: 'INTENT_MISMATCH',
              message: 'Payment intent does not match requested plan or asset.',
            }),
            { status: 400, headers }
          );
        }
      }
    }

    const pricing = PLAN_PRICING[typedPlan];
    const chainCheck =
      method === 'GRAM'
        ? await verifyGramJettonTransferOnChain(
            rawProof,
            treasuryWallet,
            BigInt(pricing.gramUnits),
            context.env
          )
        : await verifyTonTransactionOnChain(
            rawProof,
            treasuryWallet,
            BigInt(pricing.tonNano),
            context.env
          );

    if (!chainCheck.verified) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'PENDING_CONFIRMATION',
          error: 'CHAIN_CONFIRMATION_PENDING',
          message: chainCheck.reason || `Awaiting ${method} confirmation on TON Mainnet`,
        }),
        { status: 202, headers }
      );
    }

    const canonicalId = chainCheck.txId || rawProof;
    if (verifiedTransactionHashes.has(canonicalId)) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'DUPLICATE_HASH_REJECTED',
          message: 'Duplicate transaction hash already used.',
        }),
        { status: 400, headers }
      );
    }

    verifiedTransactionHashes.add(rawProof);
    verifiedTransactionHashes.add(canonicalId);
    const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

    // If caller also provided valid Telegram Mini App auth, persist subscription server-side
    const authHeader = context.request.headers.get('Authorization') || '';
    if (authHeader.startsWith('tma ')) {
      const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
      const authRes = await verifyTelegramInitData(authHeader.slice(4).trim(), botToken, isDevHost);
      if (authRes.valid && authRes.userId) {
        await OrdersStore.activateSubscriptionAsync(
          authRes.userId,
          typedPlan,
          `${method}:${canonicalId}`,
          context.env
        );
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        status: 'CONFIRMED',
        txHash: canonicalId,
        intentId: intentId || null,
        plan: typedPlan,
        method,
        expiresAt,
        message: `Verified ${method} on-chain transaction for ${typedPlan}. Access granted.`,
      }),
      { status: 200, headers }
    );
  }

  return new Response(
    JSON.stringify({
      success: false,
      status: 'FAILED',
      error: 'UNSUPPORTED_METHOD',
      message: 'Unsupported payment method',
    }),
    { status: 400, headers }
  );
}
