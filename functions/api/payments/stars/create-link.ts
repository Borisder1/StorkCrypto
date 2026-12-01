// Cloudflare Pages Function: POST /api/payments/stars/create-link
// External Web & Authenticated TMA scenario:
// - Authenticated Telegram user -> creates bound order & real Bot API createInvoiceLink (https://t.me/$...)
// - Unauthenticated external browser -> returns honest BOT_REDIRECT without creating anonymous PENDING orders

import { OrdersStore } from './ordersStore';
import { getCorsHeaders, isLocalDevHost, verifyTelegramInitData } from './auth';

interface Context {
  request: Request;
  env: Record<string, string>;
}

const ipRateLimit = new Map<string, { count: number; resetAt: number }>();

function checkCreateLinkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 15;
  const entry = ipRateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateLimit.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export async function onRequestOptions(context: Context): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env),
  });
}

export async function onRequestPost(context: Context): Promise<Response> {
  const headers = getCorsHeaders(context.request, 'POST, OPTIONS', 'Content-Type, Authorization', context.env);

  const clientIp = context.request.headers.get('cf-connecting-ip') || 'client_default';
  if (!checkCreateLinkRateLimit(clientIp)) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please wait a minute before trying again.',
      }),
      { status: 429, headers }
    );
  }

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
    } else if (rawPlan.includes('pro')) {
      planId = 'PRO';
      amount = 250;
    } else {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'INVALID_PLAN',
          message: 'Plan must be STARTER, PRO, or WHALE',
        }),
        { status: 400, headers }
      );
    }

    const botToken = context.env?.TELEGRAM_BOT_TOKEN || context.env?.BOT_TOKEN || '';
    const botUsername = (context.env?.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');
    const botUrl = `https://t.me/${botUsername}?start=upgrade_${planId.toLowerCase()}`;
    const isDevHost = isLocalDevHost(context.request, context.env);

    // Check if caller supplied valid Telegram Mini App authentication
    const authHeader = context.request.headers.get('Authorization') || '';
    let rawInitData = authHeader.startsWith('tma ') ? authHeader.slice(4).trim() : '';
    if (!rawInitData && typeof body?.initData === 'string') {
      rawInitData = body.initData.trim();
    }

    if (rawInitData) {
      const authResult = await verifyTelegramInitData(rawInitData, botToken, isDevHost);
      if (!authResult.valid || !authResult.userId) {
        return new Response(
          JSON.stringify({
            success: false,
            error: 'UNAUTHORIZED',
            message: 'Invalid Telegram initData signature',
          }),
          { status: 401, headers }
        );
      }

      const orderId = `STARS_ORD_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const uniquePayload = `PAYLOAD_${orderId}_${authResult.userId}`;
      const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      const order = await OrdersStore.createOrderAsync(
        {
          orderId,
          userId: authResult.userId,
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

      let invoiceUrl = '';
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
              invoiceUrl = tgData.result;
            }
          }
        } catch (err) {
          console.warn('[Telegram Stars web createInvoiceLink warning]:', err);
        }
      }

      if (!invoiceUrl) {
        if (!isDevHost) {
          await OrdersStore.markStatusAsync(orderId, 'FAILED', context.env);
          return new Response(
            JSON.stringify({
              success: false,
              mode: 'BOT_REDIRECT',
              error: 'INVOICE_PROVIDER_UNAVAILABLE',
              message: 'Telegram Stars invoice service is currently unavailable. Continue in Telegram bot.',
              botUrl,
              invoiceUrl: null,
              invoiceLink: null,
            }),
            { status: 503, headers }
          );
        }
        invoiceUrl = `https://t.me/$dev_local_${orderId}`;
      }

      return new Response(
        JSON.stringify({
          success: true,
          mode: 'INVOICE_LINK',
          requiresTelegramApp: false,
          orderId,
          order,
          invoiceUrl,
          invoiceLink: invoiceUrl,
          botUrl,
          plan: planId.toLowerCase(),
          amount,
          currency: 'XTR',
        }),
        { status: 200, headers }
      );
    }

    // Unauthenticated external browser: NEVER create anonymous PENDING orders or pretend bot deep link is an invoiceLink
    return new Response(
      JSON.stringify({
        success: true,
        mode: 'BOT_REDIRECT',
        requiresTelegramApp: true,
        orderId: null,
        order: null,
        invoiceUrl: null,
        invoiceLink: null,
        botUrl,
        plan: planId.toLowerCase(),
        amount,
        currency: 'XTR',
        message: 'Open @' + botUsername + ' in Telegram to complete Stars payment.',
      }),
      { status: 200, headers }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'SERVER_ERROR',
        message: err?.message || 'Failed to prepare Stars payment redirect',
      }),
      { status: 500, headers }
    );
  }
}
