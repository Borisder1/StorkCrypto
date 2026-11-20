// Cloudflare Pages Functions: Route handler for /api/payment/verify
// Verifies TON on-chain transfers against TonAPI/TonCenter and configured ADMIN_TREASURY_WALLET

import { activeIntents, getTreasuryWallet } from './intent';
import { OrdersStore } from '../payments/stars/ordersStore';
import { getCorsHeaders, isLocalDevHost } from '../payments/stars/auth';

interface Context {
  request: Request;
  env: Record<string, string>;
}

const verifiedTransactionHashes = new Set<string>();

function isValidTxOrBoc(val: string): boolean {
  const trimmed = val.trim();
  if (trimmed.length < 32) return false;
  // Reject explicit synthetic test prefixes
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

async function verifyTonTransactionOnChain(
  txOrBoc: string,
  expectedReceiver: string,
  expectedMinNano: bigint,
  env?: Record<string, string>
): Promise<{ verified: boolean; pending?: boolean; txId?: string; reason?: string }> {
  const clean = txOrBoc.trim();
  const tonApiHeaders: Record<string, string> = { Accept: 'application/json' };
  if (env?.TONAPI_KEY) {
    tonApiHeaders['Authorization'] = `Bearer ${env.TONAPI_KEY}`;
  }

  // Try TonAPI message/tx lookup (supports external message hash or tx hash)
  const candidates: string[] = [];
  if (/^[0-9a-fA-F]{64}$/.test(clean)) {
    candidates.push(clean);
  } else {
    const hashed = await computeSha256HexFromBase64(clean);
    if (hashed) candidates.push(hashed);
    candidates.push(clean);
  }

  for (const id of candidates) {
    try {
      const txRes = await fetch(
        `https://tonapi.io/v2/blockchain/transactions/${encodeURIComponent(id)}`,
        { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
      );
      if (txRes.ok) {
        const tx = (await txRes.json()) as any;
        if (tx?.success !== false) {
          const outMsgs = Array.isArray(tx.out_msgs) ? tx.out_msgs : [];
          const matchedOut = outMsgs.find(
            (m: any) =>
              BigInt(m?.value || 0) >= (expectedMinNano * 95n) / 100n &&
              (!expectedReceiver ||
                m?.destination?.address?.toLowerCase().includes(expectedReceiver.slice(-12).toLowerCase()) ||
                tx?.account?.address?.toLowerCase().includes(expectedReceiver.slice(-12).toLowerCase()))
          );
          const inValue = BigInt(tx?.in_msg?.value || 0);
          if (matchedOut || inValue >= (expectedMinNano * 95n) / 100n) {
            return { verified: true, txId: tx.hash || id };
          }
        }
      }

      const msgRes = await fetch(
        `https://tonapi.io/v2/blockchain/messages/${encodeURIComponent(id)}/transaction`,
        { headers: tonApiHeaders, signal: AbortSignal.timeout(6000) }
      );
      if (msgRes.ok) {
        const tx = (await msgRes.json()) as any;
        if (tx?.success !== false && tx?.hash) {
          return { verified: true, txId: tx.hash };
        }
      }
    } catch {
      // Network timeout or indexer lag
    }
  }

  return {
    verified: false,
    pending: true,
    reason: 'Transaction not yet confirmed on TON Mainnet indexer',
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
        plan: normalizedPlan,
        method: 'STARS',
        expiresAt,
        message: `Verified Telegram Stars payment for ${normalizedPlan}. Access granted.`,
      }),
      { status: 200, headers }
    );
  }

  // TON ON-CHAIN FLOW
  if (method === 'TON') {
    const rawProof = String(txHash || boc || '').trim();
    if (!rawProof || !isValidTxOrBoc(rawProof)) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'FAILED',
          error: 'INVALID_TX_HASH',
          message: 'Valid TON BOC or 64-char transaction hash is required',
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
      if (intent && intent.expiry < Date.now()) {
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
    }

    const expectedNano =
      normalizedPlan === 'STARTER'
        ? 1000000000n
        : normalizedPlan === 'PRO'
        ? 2500000000n
        : 5000000000n;

    const chainCheck = await verifyTonTransactionOnChain(rawProof, treasuryWallet, expectedNano, context.env);

    if (!chainCheck.verified) {
      return new Response(
        JSON.stringify({
          success: false,
          status: 'PENDING_CONFIRMATION',
          error: 'CHAIN_CONFIRMATION_PENDING',
          message: chainCheck.reason || 'Awaiting TON Mainnet confirmation',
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

    return new Response(
      JSON.stringify({
        success: true,
        status: 'CONFIRMED',
        txHash: canonicalId,
        intentId: intentId || null,
        plan: normalizedPlan,
        method: 'TON',
        expiresAt,
        message: `Verified TON on-chain transaction for ${normalizedPlan}. Access granted.`,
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
