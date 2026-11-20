// Cloudflare Pages Function: GET /api/subscription/status
// Strict P0 Compliance: Authoritative Subscription & Order Status Verification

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
  const url = new URL(context.request.url);

  const orderId = url.searchParams.get('orderId') || '';
  const lookupQuery = url.searchParams.get('query') || '';
  let userId = url.searchParams.get('userId') || '';

  const authHeader = context.request.headers.get('Authorization') || '';
  if (!userId && authHeader.startsWith('tma ')) {
    const isDevHost = isLocalDevHost(context.request, context.env);
    const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
    const authRes = await verifyTelegramInitData(authHeader.slice(4).trim(), botToken, isDevHost);
    if (authRes.valid && authRes.userId) {
      userId = authRes.userId;
    }
  }

  if (lookupQuery) {
    const lookedUpOrder = OrdersStore.lookupOrder(lookupQuery);
    return new Response(
      JSON.stringify({
        success: true,
        found: !!lookedUpOrder,
        order: lookedUpOrder
          ? {
              orderId: lookedUpOrder.orderId,
              userId: lookedUpOrder.userId,
              planId: lookedUpOrder.planId,
              amount: lookedUpOrder.amount,
              currency: lookedUpOrder.currency,
              status: lookedUpOrder.status,
              telegramPaymentChargeId: lookedUpOrder.telegramPaymentChargeId || null,
              paidAt: lookedUpOrder.paidAt || null,
              createdAt: lookedUpOrder.createdAt,
            }
          : null,
      }),
      { status: 200, headers }
    );
  }

  let orderData = null;
  if (orderId) {
    const order = await OrdersStore.getOrderAsync(orderId, context.env);
    if (order) {
      if (!userId) userId = order.userId;
      orderData = {
        orderId: order.orderId,
        userId: order.userId,
        planId: order.planId,
        amount: order.amount,
        currency: order.currency,
        status: order.status,
        telegramPaymentChargeId: order.telegramPaymentChargeId || null,
        paidAt: order.paidAt || null,
        expiry: order.expiry,
      };
    }
  }

  const sub = await OrdersStore.getUserSubscriptionAsync(userId || 'tg_guest_user', context.env);

  return new Response(
    JSON.stringify({
      success: true,
      plan: sub.tier.toLowerCase(),
      status: sub.isPro ? 'active' : 'inactive',
      source: 'TELEGRAM_STARS',
      expiresAt: sub.activeUntil,
      tier: sub.tier,
      isPro: sub.isPro,
      activeUntil: sub.activeUntil,
      userId: sub.userId,
      order: orderData,
      verifiedAt: new Date().toISOString(),
    }),
    { status: 200, headers }
  );
}
