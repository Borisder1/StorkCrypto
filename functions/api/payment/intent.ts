// Cloudflare Pages Functions: Route handler for /api/payment/intent
// Issues payment intent for TON or GRAM Jetton with server-configured treasury wallet (ADMIN_TREASURY_WALLET)

import { getCorsHeaders, isLocalDevHost } from '../payments/stars/auth';
import { GRAM_JETTON_MASTER, GRAM_DECIMALS } from '../../../utils/tonJetton';

interface Context {
  request: Request;
  env: Record<string, string>;
}

export type PaymentPlan = 'STARTER' | 'PRO' | 'WHALE';
export type OnChainAsset = 'TON' | 'GRAM';

export const PLAN_PRICING: Record<
  PaymentPlan,
  {
    stars: number;
    tonDisplay: string;
    tonNano: string;
    gramDisplay: string;
    gramUnits: string;
  }
> = {
  STARTER: {
    stars: 99,
    tonDisplay: '1.0',
    tonNano: '1000000000',
    gramDisplay: '1500',
    gramUnits: '1500000000000', // 1500 * 10^9
  },
  PRO: {
    stars: 250,
    tonDisplay: '2.5',
    tonNano: '2500000000',
    gramDisplay: '3500',
    gramUnits: '3500000000000', // 3500 * 10^9
  },
  WHALE: {
    stars: 500,
    tonDisplay: '5.0',
    tonNano: '5000000000',
    gramDisplay: '7000',
    gramUnits: '7000000000000', // 7000 * 10^9
  },
};

export const activeIntents = new Map<
  string,
  {
    intentId: string;
    plan: PaymentPlan;
    asset: OnChainAsset;
    amountNano: string;
    amountUnits: string;
    jettonMaster?: string;
    receiver: string;
    nonce: string;
    comment: string;
    expiry: number;
  }
>();

export function getTreasuryWallet(env?: Record<string, string>, isDevHost: boolean = false): string {
  const configured = (env?.ADMIN_TREASURY_WALLET || env?.VITE_TREASURY_TON_WALLET || '').trim();
  if (configured && !configured.includes('Ваша_Публічна')) {
    return configured;
  }
  if (isDevHost && env?.PAYMENTS_ENV !== 'production') {
    return 'UQDevLocalhostTreasuryPlaceholder00000000000000000';
  }
  return '';
}

export async function onRequestOptions(context: Context): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env),
  });
}

export async function onRequestPost(context: Context): Promise<Response> {
  const headers = getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env);

  try {
    const body = (await context.request.json().catch(() => ({}))) as any;
    const rawPlan = String(body?.plan || 'PRO').toUpperCase();
    const plan: PaymentPlan | null =
      rawPlan === 'STARTER' || rawPlan === 'PRO' || rawPlan === 'WHALE' ? rawPlan : null;

    if (!plan) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_PLAN',
          message: 'Plan must be STARTER, PRO or WHALE',
        }),
        { status: 400, headers }
      );
    }

    const rawAsset = String(body?.asset || 'TON').toUpperCase();
    const asset: OnChainAsset | null = rawAsset === 'TON' || rawAsset === 'GRAM' ? rawAsset : null;
    if (!asset) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_ASSET',
          message: 'Asset must be TON or GRAM',
        }),
        { status: 400, headers }
      );
    }

    const isDevHost = isLocalDevHost(context.request, context.env);
    const treasuryReceiver = getTreasuryWallet(context.env, isDevHost);
    if (!treasuryReceiver) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'TREASURY_NOT_CONFIGURED',
          message: 'On-chain payments are temporarily unavailable. Please use Telegram Stars.',
        }),
        { status: 503, headers }
      );
    }

    const pricing = PLAN_PRICING[plan];
    const amountNano = pricing.tonNano;
    const amountUnits = asset === 'GRAM' ? pricing.gramUnits : pricing.tonNano;
    const amountDisplay = asset === 'GRAM' ? pricing.gramDisplay : pricing.tonDisplay;
    const nonce = Math.random().toString(36).substring(2, 10).toUpperCase();
    const intentId = `INTENT_${Date.now()}_${nonce}`;
    const expiry = Date.now() + 15 * 60 * 1000;
    const comment = `STORK_${asset}_${plan}_${intentId}`;

    activeIntents.set(intentId, {
      intentId,
      plan,
      asset,
      amountNano,
      amountUnits,
      jettonMaster: asset === 'GRAM' ? GRAM_JETTON_MASTER : undefined,
      receiver: treasuryReceiver,
      nonce,
      comment,
      expiry,
    });

    return new Response(
      JSON.stringify({
        success: true,
        intentId,
        plan,
        asset,
        decimals: GRAM_DECIMALS,
        jettonMaster: asset === 'GRAM' ? GRAM_JETTON_MASTER : null,
        amountNano: asset === 'TON' ? amountNano : '50000000', // 0.05 TON gas for TEP-74 Jetton transfer
        amountUnits,
        amountDisplay,
        receiver: treasuryReceiver,
        network: -239,
        nonce,
        expiry,
        comment,
      }),
      { status: 200, headers }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'MALFORMED_REQUEST',
        message: err?.message || 'Could not parse request',
      }),
      { status: 400, headers }
    );
  }
}
