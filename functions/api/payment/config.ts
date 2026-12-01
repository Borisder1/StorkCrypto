// Cloudflare Pages Function: GET /api/payment/config
// Public non-secret payment capability discovery for SubscriptionModal (Stars + TON + GRAM Jetton)

import { getCorsHeaders, isLocalDevHost } from '../payments/stars/auth';
import { getTreasuryWallet, PLAN_PRICING } from './intent';
import { GRAM_JETTON_MASTER, GRAM_DECIMALS } from '../../../utils/tonJetton';

interface Context {
  request: Request;
  env: Record<string, string>;
}

export async function onRequestOptions(context: Context): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context.request, 'GET, OPTIONS', 'Content-Type, Authorization', context.env),
  });
}

export async function onRequestGet(context: Context): Promise<Response> {
  const headers = getCorsHeaders(context.request, 'GET, OPTIONS', 'Content-Type, Authorization', context.env);
  const isDevHost = isLocalDevHost(context.request, context.env);
  const treasuryWallet = getTreasuryWallet(context.env, isDevHost);
  const botTokenConfigured = Boolean(context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN);
  const botUsername = (context.env?.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');

  const tonEnabled = Boolean(treasuryWallet);
  const gramEnabled = Boolean(treasuryWallet);

  return new Response(
    JSON.stringify({
      starsEnabled: true,
      starsInvoiceApiReady: botTokenConfigured || isDevHost,
      tonEnabled,
      gramEnabled,
      gramJettonMaster: GRAM_JETTON_MASTER,
      gramDecimals: GRAM_DECIMALS,
      botUsername,
      plans: PLAN_PRICING,
      timestamp: new Date().toISOString(),
    }),
    { status: 200, headers }
  );
}
