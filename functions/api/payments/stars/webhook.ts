// Cloudflare Pages Function: POST /api/payments/stars/webhook
// Strict P0 Security: Telegram Stars pre_checkout_query & successful_payment Verification

import { OrdersStore } from './ordersStore';
import { getCorsHeaders, isLocalDevHost, timingSafeStringEqual } from './auth';

interface Context {
  request: Request;
  env: Record<string, string>;
}

export async function onRequestOptions(context: Context): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(
      context.request,
      'POST, OPTIONS',
      'Content-Type, Authorization, X-Telegram-Bot-Api-Secret-Token',
      context.env
    ),
  });
}

export async function onRequestPost(context: Context): Promise<Response> {
  const headers = getCorsHeaders(
    context.request,
    'POST, OPTIONS',
    'Content-Type, Authorization, X-Telegram-Bot-Api-Secret-Token',
    context.env
  );
  const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
  const isDevHost = isLocalDevHost(context.request, context.env);
  const webhookSecret = (context.env?.TELEGRAM_WEBHOOK_SECRET || '').trim();

  // P0-04: Fail-closed webhook secret verification BEFORE parsing or routing ANY event
  if (!isDevHost) {
    if (!webhookSecret) {
      return new Response(
        JSON.stringify({
          error: 'WEBHOOK_SECRET_NOT_CONFIGURED',
          message: 'Webhook secret token is not configured on the server',
        }),
        { status: 503, headers }
      );
    }
    const provided = (context.request.headers.get('X-Telegram-Bot-Api-Secret-Token') || '').trim();
    if (!provided || !timingSafeStringEqual(provided, webhookSecret)) {
      return new Response(
        JSON.stringify({
          error: 'UNAUTHORIZED_WEBHOOK',
          message: 'Invalid or missing Telegram webhook secret token',
        }),
        { status: 401, headers }
      );
    }
  } else if (webhookSecret) {
    // Even on localhost, if a secret is explicitly configured and caller supplies a wrong one, reject it
    const provided = context.request.headers.get('X-Telegram-Bot-Api-Secret-Token');
    if (provided !== null && !timingSafeStringEqual(provided.trim(), webhookSecret)) {
      return new Response(
        JSON.stringify({
          error: 'UNAUTHORIZED_WEBHOOK',
          message: 'Invalid Telegram webhook secret token',
        }),
        { status: 401, headers }
      );
    }
  }

  let update: any;
  try {
    update = await context.request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'MALFORMED_JSON', message: 'Request body must be valid JSON' }),
      { status: 400, headers }
    );
  }

  try {
    // 1. Handle pre_checkout_query (must answer within 10s)
    if (update?.pre_checkout_query) {
      const pcq = update.pre_checkout_query;
      const pcqId = pcq.id;
      const payload = pcq.invoice_payload;
      const currency = pcq.currency;
      const amount = pcq.total_amount;

      const order = await OrdersStore.getOrderByPayloadAsync(payload, context.env);
      let ok = false;
      let errorMessage = 'Order not found or expired';

      if (order && currency === 'XTR' && order.amount === amount && order.status === 'PENDING') {
        if (new Date(order.expiry).getTime() > Date.now()) {
          ok = true;
        } else {
          errorMessage = 'Invoice has expired';
        }
      }

      if (botToken) {
        try {
          await fetch(`https://api.telegram.org/bot${botToken}/answerPreCheckoutQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              pre_checkout_query_id: pcqId,
              ok,
              error_message: ok ? undefined : errorMessage,
            }),
          });
        } catch (tgErr) {
          console.error('[answerPreCheckoutQuery Error]:', tgErr);
        }
      }

      return new Response(
        JSON.stringify({
          ok,
          pre_checkout_query_id: pcqId,
          currency,
          verified: ok,
        }),
        { status: 200, headers }
      );
    }

    // 2. Handle successful_payment from message update
    const message = update?.message;
    const successfulPayment = message?.successful_payment;

    if (successfulPayment) {
      const currency = successfulPayment.currency;
      const totalAmount = successfulPayment.total_amount;
      const payload = successfulPayment.invoice_payload;
      const chargeId = successfulPayment.telegram_payment_charge_id;

      if (currency !== 'XTR') {
        return new Response(
          JSON.stringify({ error: 'INVALID_CURRENCY', message: 'Only XTR currency is accepted' }),
          { status: 400, headers }
        );
      }

      if (!chargeId) {
        return new Response(
          JSON.stringify({ error: 'MISSING_CHARGE_ID', message: 'telegram_payment_charge_id is required' }),
          { status: 400, headers }
        );
      }

      const order = await OrdersStore.getOrderByPayloadAsync(payload, context.env);
      if (!order) {
        return new Response(
          JSON.stringify({ error: 'UNKNOWN_ORDER', message: 'Order could not be matched' }),
          { status: 404, headers }
        );
      }

      if (order.amount !== totalAmount) {
        return new Response(
          JSON.stringify({ error: 'AMOUNT_MISMATCH', message: 'Payment amount mismatch' }),
          { status: 400, headers }
        );
      }

      const result = await OrdersStore.markPaidAsync(order.orderId, chargeId, context.env);
      if (!result.success && result.error !== 'ALREADY_PROCESSED') {
        return new Response(
          JSON.stringify({ error: result.error, message: 'Could not process order' }),
          { status: 400, headers }
        );
      }

      return new Response(
        JSON.stringify({
          ok: true,
          orderId: order.orderId,
          userId: order.userId,
          status: 'PAID',
          telegram_payment_charge_id: chargeId,
          idempotent: result.error === 'ALREADY_PROCESSED',
          activatedTier: order.planId,
        }),
        { status: 200, headers }
      );
    }

    // 3. Simulator Support: STRICTLY restricted to non-production localhost!
    if (update?.action === 'simulate_payment' && update?.orderId) {
      if (!isDevHost) {
        return new Response(
          JSON.stringify({
            error: 'FORBIDDEN',
            message: 'simulate_payment is disabled in production',
          }),
          { status: 403, headers }
        );
      }

      const order = await OrdersStore.getOrderAsync(update.orderId, context.env);
      if (!order) {
        return new Response(JSON.stringify({ error: 'ORDER_NOT_FOUND' }), { status: 404, headers });
      }

      const mockChargeId =
        update.chargeId || `tg_charge_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const result = await OrdersStore.markPaidAsync(order.orderId, mockChargeId, context.env);

      return new Response(
        JSON.stringify({
          ok: true,
          orderId: order.orderId,
          userId: order.userId,
          status: 'PAID',
          telegram_payment_charge_id: mockChargeId,
          idempotent: result.error === 'ALREADY_PROCESSED',
          activatedTier: order.planId,
        }),
        { status: 200, headers }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, message: 'Unhandled event acknowledged' }),
      { status: 200, headers }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: 'WEBHOOK_ERROR', message: err?.message || 'Webhook processing failed' }),
      { status: 500, headers }
    );
  }
}
