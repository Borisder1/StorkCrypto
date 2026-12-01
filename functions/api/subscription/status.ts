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

  const authHeader = context.request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('tma ')) {
    return new Response(
      JSON.stringify({
        success: false,
        authenticated: false,
        error: 'UNAUTHORIZED',
        message: 'Valid Telegram authentication (Authorization: tma <initData>) is required',
      }),
      { status: 401, headers }
    );
  }

  const isDevHost = isLocalDevHost(context.request, context.env);
  const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
  const authRes = await verifyTelegramInitData(authHeader.slice(4).trim(), botToken, isDevHost);
  if (!authRes.valid || !authRes.userId) {
    return new Response(
      JSON.stringify({
        success: false,
        authenticated: false,
        error: 'UNAUTHORIZED',
        message: 'Invalid or expired Telegram authentication',
      }),
      { status: 401, headers }
    );
  }

  const authenticatedUserId = authRes.userId;

  let orderData = null;
  if (orderId) {
    const order = await OrdersStore.getOrderAsync(orderId, context.env);
    if (!order) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'NOT_FOUND',
          message: 'Order not found',
        }),
        { status: 404, headers }
      );
    }
    if (order.userId !== authenticatedUserId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'FORBIDDEN',
          message: 'Access denied: order belongs to another user',
        }),
        { status: 403, headers }
      );
    }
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

  const sub = await OrdersStore.getUserSubscriptionAsync(authenticatedUserId, context.env);

  return new Response(
    JSON.stringify({
      success: true,
      authenticated: true,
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
