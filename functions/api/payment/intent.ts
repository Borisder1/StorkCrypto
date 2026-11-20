// Cloudflare Pages Functions: Route handler for /api/payment/intent
// Issues payment intent with server-configured treasury wallet (ADMIN_TREASURY_WALLET)

import { getCorsHeaders, isLocalDevHost } from '../payments/stars/auth';

interface Context {
  request: Request;
  env: Record<string, string>;
}

export const activeIntents = new Map<
  string,
  {
    intentId: string;
    plan: 'STARTER' | 'PRO' | 'WHALE';
    amountNano: string;
    receiver: string;
    nonce: string;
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
    const plan = rawPlan === 'STARTER' || rawPlan === 'PRO' || rawPlan === 'WHALE' ? rawPlan : null;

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

    const isDevHost = isLocalDevHost(context.request, context.env);
    const treasuryReceiver = getTreasuryWallet(context.env, isDevHost);
    if (!treasuryReceiver) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'TREASURY_NOT_CONFIGURED',
          message: 'Server ADMIN_TREASURY_WALLET is not configured',
        }),
        { status: 503, headers }
      );
    }

    const amountNano = plan === 'STARTER' ? '1000000000' : plan === 'PRO' ? '2500000000' : '5000000000';
    const nonce = Math.random().toString(36).substring(2, 10).toUpperCase();
    const intentId = `INTENT_${Date.now()}_${nonce}`;
    const expiry = Date.now() + 15 * 60 * 1000;

    activeIntents.set(intentId, {
      intentId,
      plan,
      amountNano,
      receiver: treasuryReceiver,
      nonce,
      expiry,
    });

    return new Response(
      JSON.stringify({
        success: true,
        intentId,
        plan,
        amountNano,
        receiver: treasuryReceiver,
        network: -239,
        nonce,
        expiry,
        comment: `STORK_${plan}_${intentId}`,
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
