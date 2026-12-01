// Cloudflare Pages Function: POST /api/payments/stars/create
// Strict P0 Security & Telegram Stars (XTR) Order Initialization
// Rejects unauthenticated or forged requests with HTTP 401

import { OrdersStore, StarsOrder } from './ordersStore';
import { verifyTelegramInitData, isLocalDevHost, getCorsHeaders } from './auth';

interface Context {
  request: Request;
  env: Record<string, string>;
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
    const authHeader = context.request.headers.get('Authorization') || '';
    let rawInitData = '';
    if (authHeader.startsWith('tma ')) {
      rawInitData = authHeader.substring(4).trim();
    }

    const body = (await context.request.json().catch(() => ({}))) as any;
    if (!rawInitData && body?.initData && typeof body.initData === 'string') {
      rawInitData = body.initData;
    }

    const isDevHost = isLocalDevHost(context.request, context.env);
    const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';

    const authResult = await verifyTelegramInitData(rawInitData, botToken, isDevHost);

    if (!authResult.valid || !authResult.userId) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'UNAUTHORIZED',
          message: 'Valid Telegram initData is required to create a Stars invoice',
          detail: authResult.error,
        }),
        { status: 401, headers }
      );
    }

    const userId = authResult.userId;

    const rawPlan = String(body?.planId || body?.plan || 'pro_monthly').toLowerCase();
    let planId: 'STARTER' | 'PRO' | 'WHALE' = 'PRO';
    let amount = 250;

    if (rawPlan.includes('starter')) {
      planId = 'STARTER';
      amount = 99;
    } else if (rawPlan.includes('whale')) {
      planId = 'WHALE';
      amount = 500;
    } else if (rawPlan.includes('pro')) {
      planId = 'PRO';
      amount = 250;
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_PLAN',
          message: 'Plan must be strictly STARTER, PRO, or WHALE',
        }),
        { status: 400, headers }
      );
    }

    const clientRequestId = body?.clientRequestId ? String(body.clientRequestId) : '';
    const orderId = `STARS_ORD_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    const uniquePayload = `PAYLOAD_${orderId}_${userId}${clientRequestId ? `_${clientRequestId}` : ''}`;
    const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const order: StarsOrder = {
      orderId,
      userId,
      planId,
      amount,
      currency: 'XTR',
      uniquePayload,
      expiry,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };

    await OrdersStore.createOrderAsync(order, context.env);

    const botUsername = (context.env?.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');
    const botUrl = `https://t.me/${botUsername}?start=upgrade_${planId.toLowerCase()}`;
    let invoiceLink = '';

    if (botToken) {
      try {
        const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: `StorkCrypto ${planId}`,
            description: `Access to StorkCrypto ${planId} for 30 days`,
            payload: uniquePayload,
            currency: 'XTR',
            prices: [{ label: `${planId} Monthly`, amount }],
          }),
        });

        if (tgRes.ok) {
          const tgData = (await tgRes.json()) as any;
          if (tgData?.ok && typeof tgData.result === 'string' && tgData.result.startsWith('https://t.me/$')) {
            invoiceLink = tgData.result;
          }
        }
      } catch (tgErr) {
        console.warn('[Telegram Stars createInvoiceLink warning]:', tgErr);
      }
    }

    if (!invoiceLink) {
      if (!isDevHost) {
        await OrdersStore.markStatusAsync(order.orderId, 'FAILED', context.env);
        return new Response(
          JSON.stringify({
            success: false,
            error: 'INVOICE_PROVIDER_UNAVAILABLE',
            message: 'Telegram Stars invoice service is currently unavailable. Please open the bot directly or pay with TON/GRAM.',
            botUrl,
          }),
          { status: 503, headers }
        );
      }
      // Localhost dev simulator only
      invoiceLink = `https://t.me/$dev_local_${orderId}`;
    }

    return new Response(
      JSON.stringify({
        success: true,
        mode: 'INVOICE_LINK',
        invoiceUrl: invoiceLink,
        invoiceLink,
        botUrl,
        order: {
          orderId: order.orderId,
          userId: order.userId,
          planId: order.planId,
          amount: order.amount,
          currency: order.currency,
          uniquePayload: order.uniquePayload,
          expiry: order.expiry,
          status: order.status,
        },
        title: `StorkCrypto ${planId}`,
        description: `Access to StorkCrypto ${planId} for 30 days`,
      }),
      { status: 200, headers }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'ORDER_CREATION_FAILED',
        message: err?.message || 'Could not create Telegram Stars order',
      }),
      { status: 500, headers }
    );
  }
}
