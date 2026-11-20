// Cloudflare Pages Function: POST /api/payments/stars/create-link
// External Web scenario: generate one-time Telegram invoice link for browser users

import { OrdersStore } from './ordersStore';
import { getCorsHeaders } from './auth';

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
    const body = (await context.request.json().catch(() => ({}))) as any;
    const rawPlan = String(body?.planId || body?.plan || 'pro_monthly').toLowerCase();
    let planId: 'STARTER' | 'PRO' | 'WHALE' = 'PRO';
    let amount = 250;
    if (rawPlan.includes('starter')) {
      planId = 'STARTER';
      amount = 99;
    } else if (rawPlan.includes('whale')) {
      planId = 'WHALE';
      amount = 500;
    } else {
      planId = 'PRO';
      amount = 250;
    }

    const webUserId = body?.userId ? String(body.userId) : `web_user_${Date.now()}`;
    const orderId = `STARS_ORD_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const uniquePayload = `PAYLOAD_${orderId}_${webUserId}`;
    const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const order = await OrdersStore.createOrderAsync(
      {
        orderId,
        userId: webUserId,
        planId,
        amount,
        currency: 'XTR',
        uniquePayload,
        expiry,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      },
      context.env
    );

    const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
    const botUsername = (context.env?.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');
    let invoiceUrl = `https://t.me/${botUsername}?start=pay_${orderId}`;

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
          if (tgData?.ok && tgData.result) {
            invoiceUrl = tgData.result;
          }
        }
      } catch (err) {
        console.warn('[Telegram Stars web createInvoiceLink warning]:', err);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderId,
        order,
        invoiceUrl,
        invoiceLink: invoiceUrl,
        plan: planId.toLowerCase(),
        amount,
        currency: 'XTR',
      }),
      { status: 200, headers }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to create web invoice link',
      }),
      { status: 500, headers }
    );
  }
}
