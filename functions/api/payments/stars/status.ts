// Cloudflare Pages Function: GET /api/payments/stars/status
// Strict P0 Security & Authoritative Order Status API

import { OrdersStore } from './ordersStore';
import { verifyTelegramInitData, isLocalDevHost, getCorsHeaders } from './auth';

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
  const orderId = url.searchParams.get('orderId');

  const authHeader = context.request.headers.get('Authorization') || '';
  let rawInitData = '';
  if (authHeader.startsWith('tma ')) {
    rawInitData = authHeader.substring(4).trim();
  } else if (url.searchParams.has('initData')) {
    rawInitData = url.searchParams.get('initData') || '';
  }

  if (!rawInitData) {
    return new Response(
      JSON.stringify({
        error: 'UNAUTHORIZED',
        message: 'Authorization header (tma <initData>) required',
      }),
      { status: 401, headers }
    );
  }

  const isDevHost = isLocalDevHost(context.request, context.env);
  const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';

  const authResult = await verifyTelegramInitData(rawInitData, botToken, isDevHost);

  if (!authResult.valid || !authResult.userId) {
    return new Response(
      JSON.stringify({
        error: 'UNAUTHORIZED',
        message: 'Invalid Telegram initData',
        detail: authResult.error,
      }),
      { status: 401, headers }
    );
  }

  const authenticatedUserId = authResult.userId;

  if (!orderId) {
    return new Response(
      JSON.stringify({
        error: 'MISSING_ORDER_ID',
        message: 'orderId query parameter is required',
      }),
      { status: 400, headers }
    );
  }

  const order = await OrdersStore.getOrderAsync(orderId, context.env);

  if (!order) {
    return new Response(
      JSON.stringify({
        error: 'NOT_FOUND',
        message: 'Order not found',
      }),
      { status: 404, headers }
    );
  }

  if (order.userId !== authenticatedUserId) {
    return new Response(
      JSON.stringify({
        error: 'FORBIDDEN',
        message: 'Access denied: order belongs to another user',
      }),
      { status: 403, headers }
    );
  }

  const sub = await OrdersStore.getUserSubscriptionAsync(authenticatedUserId, context.env);
  const isPaid = order.status === 'PAID';

  return new Response(
    JSON.stringify({
      orderId: order.orderId,
      status: order.status,
      paymentVerified: isPaid,
      subscriptionActive: isPaid || sub.isPro,
      expiresAt: isPaid ? sub.activeUntil || order.expiry : null,
      planId: order.planId,
      plan: order.planId.toLowerCase(),
      currency: order.currency,
      amount: order.amount,
      telegramPaymentChargeId: order.telegramPaymentChargeId || null,
    }),
    { status: 200, headers }
  );
}
