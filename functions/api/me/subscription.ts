import { OrdersStore } from '../payments/stars/ordersStore';
import { getCorsHeaders, isLocalDevHost, verifyTelegramInitData } from '../payments/stars/auth';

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
  const authHeader = context.request.headers.get('Authorization') || '';
  const isDevHost = isLocalDevHost(context.request, context.env);
  const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';

  let userId = 'tg_guest_user';
  let authenticated = false;

  if (authHeader.startsWith('tma ')) {
    const rawInitData = authHeader.slice(4).trim();
    const authRes = await verifyTelegramInitData(rawInitData, botToken, isDevHost);
    if (authRes.valid && authRes.userId) {
      userId = authRes.userId;
      authenticated = true;
    }
  }

  const sub = authenticated
    ? await OrdersStore.getUserSubscriptionAsync(userId, context.env)
    : OrdersStore.getUserSubscription(userId);

  return new Response(
    JSON.stringify({
      authenticated,
      userId: sub.userId,
      plan: sub.tier.toLowerCase(),
      status: sub.isPro ? 'active' : 'inactive',
      source: 'TELEGRAM_STARS',
      expiresAt: sub.activeUntil,
      tier: sub.tier,
      isPro: sub.isPro,
      activeUntil: sub.activeUntil,
      trialActive: false,
      verifiedAt: new Date().toISOString(),
    }),
    { status: 200, headers }
  );
}
