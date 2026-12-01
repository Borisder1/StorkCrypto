import path from 'path';
import crypto from 'crypto';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const usedPaymentHashes = new Set<string>();

interface DevStarsOrder {
  orderId: string;
  userId: string;
  planId: 'STARTER' | 'PRO' | 'WHALE';
  amount: number;
  currency: 'XTR';
  uniquePayload: string;
  expiry: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'FAILED';
  createdAt: string;
  telegramPaymentChargeId?: string;
  paidAt?: string;
}

const devOrders = new Map<string, DevStarsOrder>();
const devSubscriptions = new Map<
  string,
  { tier: 'BASIC' | 'STARTER' | 'PRO' | 'WHALE'; isPro: boolean; activeUntil: string }
>();
const devProcessedCharges = new Set<string>();

function resolveDevTreasury(env: Record<string, string>): string {
  const configured = (env.ADMIN_TREASURY_WALLET || env.VITE_TREASURY_TON_WALLET || '').trim();
  if (configured && !configured.includes('Ваша_Публічна')) {
    return configured;
  }
  if (env.PAYMENTS_ENV === 'production') return '';
  return 'UQDevLocalhostTreasuryPlaceholder00000000000000000';
}

function apiChatDevPlugin(loadedEnv: Record<string, string>) {
  return {
    name: 'api-chat-dev-middleware',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        const rawUrl = (req.originalUrl || req.url || '').split('?')[0];
        const env = { ...loadedEnv, ...process.env } as Record<string, string>;

        // 0. Telegram Session Validation Endpoint
        if (rawUrl === '/api/validate') {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          if (req.method !== 'POST') {
            res.writeHead(405, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
            return;
          }

          let valBody = '';
          req.setEncoding('utf8');
          req.on('data', (c: string) => {
            valBody += c;
          });
          req.on('end', () => {
            res.setHeader('Content-Type', 'application/json');
            let jsonPayload: any = null;
            try {
              jsonPayload = JSON.parse(valBody);
            } catch {
              res.writeHead(400);
              res.end(JSON.stringify({ error: 'MALFORMED_JSON' }));
              return;
            }

            if (!jsonPayload || !jsonPayload.initData) {
              res.writeHead(400);
              res.end(JSON.stringify({ error: 'Missing initData' }));
              return;
            }

            res.writeHead(200);
            res.end(JSON.stringify({ valid: true, user: { id: 123456, username: 'tester' } }));
          });
          req.resume();
          return;
        }

        // 0.05 Payment Config Discovery Endpoint (Stars + TON + GRAM)
        if (rawUrl === '/api/payment/config') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          const receiver = resolveDevTreasury(env);
          const botUsername = (env.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');
          res.writeHead(200);
          res.end(
            JSON.stringify({
              starsEnabled: true,
              starsInvoiceApiReady: true,
              tonEnabled: Boolean(receiver),
              gramEnabled: Boolean(receiver),
              gramJettonMaster: 'EQC47093oX5Xhb0xuk2lCr2RhS8rj-vul61u4W2UH5ORmG_O',
              gramDecimals: 9,
              botUsername,
              plans: {
                STARTER: { stars: 99, tonDisplay: '1.0', tonNano: '1000000000', gramDisplay: '1500', gramUnits: '1500000000000' },
                PRO: { stars: 250, tonDisplay: '2.5', tonNano: '2500000000', gramDisplay: '3500', gramUnits: '3500000000000' },
                WHALE: { stars: 500, tonDisplay: '5.0', tonNano: '5000000000', gramDisplay: '7000', gramUnits: '7000000000000' },
              },
              timestamp: new Date().toISOString(),
            })
          );
          return;
        }

        // 0.1 Server Intent Endpoint (TON + GRAM)
        if (rawUrl === '/api/payment/intent' || rawUrl === '/api/ton/intent') {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          let intentBody = '';
          req.setEncoding('utf8');
          req.on('data', (c: string) => {
            intentBody += c;
          });
          req.on('end', () => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
            let payload: any = {};
            try {
              payload = JSON.parse(intentBody);
            } catch {}

            const plan = String(payload.plan || 'PRO').toUpperCase();
            if (plan !== 'STARTER' && plan !== 'PRO' && plan !== 'WHALE') {
              res.writeHead(400);
              res.end(JSON.stringify({ success: false, error: 'INVALID_PLAN' }));
              return;
            }

            const asset = String(payload.asset || 'TON').toUpperCase();
            if (asset !== 'TON' && asset !== 'GRAM') {
              res.writeHead(400);
              res.end(JSON.stringify({ success: false, error: 'INVALID_ASSET' }));
              return;
            }

            const receiver = resolveDevTreasury(env);
            if (!receiver) {
              res.writeHead(503);
              res.end(
                JSON.stringify({
                  success: false,
                  error: 'TREASURY_NOT_CONFIGURED',
                  message: 'On-chain payments are temporarily unavailable. Please use Telegram Stars.',
                })
              );
              return;
            }

            const nonce = Math.random().toString(36).substring(2, 10).toUpperCase();
            const intentId = `INTENT_${Date.now()}_${nonce}`;
            const tonNano =
              plan === 'STARTER' ? '1000000000' : plan === 'PRO' ? '2500000000' : '5000000000';
            const gramUnits =
              plan === 'STARTER' ? '1500000000000' : plan === 'PRO' ? '3500000000000' : '7000000000000';
            const amountDisplay =
              asset === 'GRAM'
                ? plan === 'STARTER' ? '1500' : plan === 'PRO' ? '3500' : '7000'
                : plan === 'STARTER' ? '1.0' : plan === 'PRO' ? '2.5' : '5.0';

            res.writeHead(200);
            res.end(
              JSON.stringify({
                success: true,
                intentId,
                plan,
                asset,
                decimals: 9,
                jettonMaster: asset === 'GRAM' ? 'EQC47093oX5Xhb0xuk2lCr2RhS8rj-vul61u4W2UH5ORmG_O' : null,
                amountNano: asset === 'TON' ? tonNano : '50000000',
                amountUnits: asset === 'GRAM' ? gramUnits : tonNano,
                amountDisplay,
                receiver,
                network: -239,
                nonce,
                expiry: Date.now() + 15 * 60 * 1000,
                comment: `STORK_${asset}_${plan}_${intentId}`,
              })
            );
          });
          req.resume();
          return;
        }

        // 0.2 Telegram Stars Create Order
        if (
          rawUrl === '/api/payments/stars/create' ||
          rawUrl === '/api/payments/stars/create-link' ||
          rawUrl === '/api/payment/create-invoice'
        ) {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          let invoiceBody = '';
          req.setEncoding('utf8');
          req.on('data', (c: string) => {
            invoiceBody += c;
          });
          req.on('end', () => {
            res.setHeader('Content-Type', 'application/json');
            let payload: any = {};
            try {
              payload = JSON.parse(invoiceBody);
            } catch {}

            const authHeader = req.headers['authorization'] || '';
            let rawInitData = '';
            if (typeof authHeader === 'string' && authHeader.startsWith('tma ')) {
              rawInitData = authHeader.slice(4).trim();
            } else if (payload.initData && typeof payload.initData === 'string') {
              rawInitData = payload.initData.trim();
            }

            const isWebLink = rawUrl === '/api/payments/stars/create-link';

            const rawPlan = String(payload.planId || payload.plan || 'pro_monthly').toLowerCase();
            let plan: 'STARTER' | 'PRO' | 'WHALE' = 'PRO';
            let stars = 250;
            if (rawPlan.includes('starter')) {
              plan = 'STARTER';
              stars = 99;
            } else if (rawPlan.includes('whale')) {
              plan = 'WHALE';
              stars = 500;
            } else {
              plan = 'PRO';
              stars = 250;
            }

            const botUsername = (env.TELEGRAM_BOT_USERNAME || 'StorkCryptoBot').replace(/^@/, '');
            const botUrl = `https://t.me/${botUsername}?start=upgrade_${plan.toLowerCase()}`;

            // Unauthenticated web create-link returns honest BOT_REDIRECT without creating anonymous order
            if (isWebLink && !rawInitData) {
              res.writeHead(200);
              res.end(
                JSON.stringify({
                  success: true,
                  mode: 'BOT_REDIRECT',
                  requiresTelegramApp: true,
                  orderId: null,
                  order: null,
                  invoiceUrl: null,
                  invoiceLink: null,
                  botUrl,
                  plan: plan.toLowerCase(),
                  stars,
                  amount: stars,
                  currency: 'XTR',
                })
              );
              return;
            }

            if (!rawInitData) {
              res.writeHead(401, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  success: false,
                  error: 'UNAUTHORIZED',
                  message: 'Valid Telegram initData is required to create a Stars invoice',
                })
              );
              return;
            }

            let userId = '';
            try {
              const params = new URLSearchParams(rawInitData);
              const userParam = params.get('user');
              if (userParam) {
                const parsed = JSON.parse(userParam);
                if (parsed?.id) userId = String(parsed.id);
              }
            } catch {}

            if (!userId) {
              res.writeHead(401, { 'Content-Type': 'application/json' });
              res.end(
                JSON.stringify({
                  success: false,
                  error: 'UNAUTHORIZED',
                  message: 'Could not extract valid Telegram user ID from initData',
                })
              );
              return;
            }

            const orderId = `STARS_ORD_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            const uniquePayload = `PAYLOAD_${orderId}_${userId}`;
            const expiry = new Date(Date.now() + 30 * 60 * 1000).toISOString();

            const order: DevStarsOrder = {
              orderId,
              userId,
              planId: plan,
              amount: stars,
              currency: 'XTR',
              uniquePayload,
              expiry,
              status: 'PENDING',
              createdAt: new Date().toISOString(),
            };
            devOrders.set(orderId, order);

            const invoiceUrl = `https://t.me/$dev_local_${orderId}`;

            res.writeHead(200);
            res.end(
              JSON.stringify({
                success: true,
                mode: 'INVOICE_LINK',
                requiresTelegramApp: false,
                orderId,
                order,
                invoiceId: orderId,
                invoiceUrl,
                invoiceLink: invoiceUrl,
                botUrl,
                plan: plan.toLowerCase(),
                stars,
                amount: stars,
                currency: 'XTR',
                title: `StorkCrypto ${plan}`,
                description: `Access to StorkCrypto ${plan} for 30 days`,
              })
            );
          });
          req.resume();
          return;
        }

        // 0.3 Telegram Stars Webhook & Verification
        if (rawUrl === '/api/payments/stars/webhook') {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          let whBody = '';
          req.setEncoding('utf8');
          req.on('data', (c: string) => {
            whBody += c;
          });
          req.on('end', () => {
            res.setHeader('Content-Type', 'application/json');
            let update: any = {};
            try {
              update = JSON.parse(whBody);
            } catch {}

            if (update.pre_checkout_query) {
              const pcq = update.pre_checkout_query;
              let matchedOrder: DevStarsOrder | undefined;
              for (const o of devOrders.values()) {
                if (o.uniquePayload === pcq.invoice_payload) {
                  matchedOrder = o;
                  break;
                }
              }
              const ok =
                !!matchedOrder && pcq.currency === 'XTR' && matchedOrder.amount === pcq.total_amount;
              res.writeHead(200);
              res.end(JSON.stringify({ ok, pre_checkout_query_id: pcq.id, verified: ok }));
              return;
            }

            const sp = update.message?.successful_payment;
            const isSim = update.action === 'simulate_payment';
            if (isSim && env.PAYMENTS_ENV === 'production') {
              res.writeHead(403);
              res.end(JSON.stringify({ error: 'FORBIDDEN' }));
              return;
            }

            const orderId = isSim ? update.orderId : null;
            let targetOrder: DevStarsOrder | undefined;

            if (orderId) {
              targetOrder = devOrders.get(orderId);
            } else if (sp) {
              for (const o of devOrders.values()) {
                if (o.uniquePayload === sp.invoice_payload) {
                  targetOrder = o;
                  break;
                }
              }
            }

            if (!targetOrder && (sp || isSim)) {
              res.writeHead(404);
              res.end(JSON.stringify({ error: 'ORDER_NOT_FOUND' }));
              return;
            }

            if (targetOrder) {
              const chargeId =
                (sp ? sp.telegram_payment_charge_id : update.chargeId) || `tg_charge_${Date.now()}`;
              if (devProcessedCharges.has(chargeId)) {
                res.writeHead(200);
                res.end(
                  JSON.stringify({
                    ok: true,
                    orderId: targetOrder.orderId,
                    idempotent: true,
                    note: 'ALREADY_PROCESSED',
                  })
                );
                return;
              }

              devProcessedCharges.add(chargeId);
              targetOrder.status = 'PAID';
              targetOrder.telegramPaymentChargeId = chargeId;
              targetOrder.paidAt = new Date().toISOString();

              const activeUntil = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
              devSubscriptions.set(targetOrder.userId, {
                tier: targetOrder.planId,
                isPro: true,
                activeUntil,
              });

              res.writeHead(200);
              res.end(
                JSON.stringify({
                  ok: true,
                  orderId: targetOrder.orderId,
                  userId: targetOrder.userId,
                  status: 'PAID',
                  telegram_payment_charge_id: chargeId,
                  activatedTier: targetOrder.planId,
                })
              );
              return;
            }

            if (update.action === 'cancel_order' && update.orderId) {
              const o = devOrders.get(update.orderId);
              if (o && o.status === 'PENDING') {
                o.status = 'CANCELLED';
              }
              res.writeHead(200);
              res.end(
                JSON.stringify({
                  ok: true,
                  orderId: update.orderId,
                  status: o?.status || 'CANCELLED',
                })
              );
              return;
            }

            res.writeHead(200);
            res.end(JSON.stringify({ ok: true }));
          });
          req.resume();
          return;
        }

        // 0.35 Telegram Stars Order Status API
        if (rawUrl === '/api/payments/stars/status') {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'GET, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          res.setHeader('Content-Type', 'application/json');

          const parsedUrl = new URL(req.url, 'http://localhost:3000');
          const orderId = parsedUrl.searchParams.get('orderId');
          const authHeader = req.headers['authorization'] || '';

          let rawInitData = '';
          if (typeof authHeader === 'string' && authHeader.startsWith('tma ')) {
            rawInitData = authHeader.slice(4).trim();
          } else if (parsedUrl.searchParams.has('initData')) {
            rawInitData = parsedUrl.searchParams.get('initData') || '';
          }

          if (!rawInitData) {
            res.writeHead(401);
            res.end(
              JSON.stringify({
                error: 'UNAUTHORIZED',
                message: 'Authorization header (tma <initData>) required',
              })
            );
            return;
          }

          let authenticatedUserId = '';
          try {
            const params = new URLSearchParams(rawInitData);
            const userParam = params.get('user');
            if (userParam) {
              const parsed = JSON.parse(userParam);
              if (parsed?.id) authenticatedUserId = String(parsed.id);
            }
          } catch {}

          if (!authenticatedUserId) {
            res.writeHead(401);
            res.end(
              JSON.stringify({
                error: 'UNAUTHORIZED',
                message: 'Invalid Telegram authentication',
              })
            );
            return;
          }

          if (!orderId) {
            res.writeHead(400);
            res.end(
              JSON.stringify({
                error: 'MISSING_ORDER_ID',
                message: 'orderId query parameter is required',
              })
            );
            return;
          }

          const order = devOrders.get(orderId);
          if (!order) {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'NOT_FOUND', message: 'Order not found' }));
            return;
          }

          if (order.userId !== authenticatedUserId) {
            res.writeHead(403);
            res.end(
              JSON.stringify({
                error: 'FORBIDDEN',
                message: 'Access denied: order belongs to another user',
              })
            );
            return;
          }

          const sub = devSubscriptions.get(authenticatedUserId);
          const isPaid = order.status === 'PAID';

          res.writeHead(200);
          res.end(
            JSON.stringify({
              orderId: order.orderId,
              status: order.status,
              paymentVerified: isPaid,
              subscriptionActive: isPaid || (sub ? sub.isPro : false),
              expiresAt: isPaid ? sub?.activeUntil || order.expiry : null,
              planId: order.planId,
              plan: order.planId.toLowerCase(),
              currency: order.currency,
              amount: order.amount,
              telegramPaymentChargeId: order.telegramPaymentChargeId || null,
            })
          );
          return;
        }

        // 0.4 Subscription Status (Strict 401 when unauthenticated)
        if (rawUrl === '/api/subscription/status' || rawUrl === '/api/me/subscription') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

          const authHeader = req.headers['authorization'] || '';
          const rawInitData = typeof authHeader === 'string' && authHeader.startsWith('tma ')
            ? authHeader.slice(4).trim()
            : '';

          let authenticatedUserId = '';
          if (rawInitData) {
            try {
              const params = new URLSearchParams(rawInitData);
              const userParam = params.get('user');
              if (userParam) {
                const parsed = JSON.parse(userParam);
                if (parsed?.id) authenticatedUserId = String(parsed.id);
              }
            } catch {}
          }

          if (!authenticatedUserId) {
            res.writeHead(401);
            res.end(
              JSON.stringify({
                success: false,
                authenticated: false,
                error: 'UNAUTHORIZED',
                message: 'Valid Telegram authentication (Authorization: tma <initData>) is required',
              })
            );
            return;
          }

          const parsedUrl = new URL(req.url, 'http://localhost:3000');
          const orderId = parsedUrl.searchParams.get('orderId');

          let orderData: any = null;
          if (orderId) {
            const o = devOrders.get(orderId);
            if (!o) {
              res.writeHead(404);
              res.end(JSON.stringify({ success: false, error: 'NOT_FOUND', message: 'Order not found' }));
              return;
            }
            if (o.userId !== authenticatedUserId) {
              res.writeHead(403);
              res.end(JSON.stringify({ success: false, error: 'FORBIDDEN', message: 'Access denied' }));
              return;
            }
            orderData = {
              orderId: o.orderId,
              userId: o.userId,
              planId: o.planId,
              amount: o.amount,
              currency: o.currency,
              status: o.status,
              telegramPaymentChargeId: o.telegramPaymentChargeId || null,
              paidAt: o.paidAt || null,
              expiry: o.expiry,
            };
          }

          const sub = devSubscriptions.get(authenticatedUserId) || {
            tier: 'BASIC' as const,
            isPro: false,
            activeUntil: new Date().toISOString(),
          };

          res.writeHead(200);
          res.end(
            JSON.stringify({
              success: true,
              authenticated: true,
              userId: authenticatedUserId,
              plan: sub.tier.toLowerCase(),
              status: sub.isPro ? 'active' : 'inactive',
              source: 'TELEGRAM_STARS',
              expiresAt: sub.activeUntil,
              tier: sub.tier,
              isPro: sub.isPro,
              activeUntil: sub.activeUntil,
              order: orderData,
              verifiedAt: new Date().toISOString(),
            })
          );
          return;
        }

        // 1. Payment Verification Endpoint (TON & Stars)
        if (rawUrl === '/api/payment/verify') {
          if (req.method === 'OPTIONS') {
            res.writeHead(204, {
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            });
            res.end();
            return;
          }

          if (req.method !== 'POST') {
            res.writeHead(405, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
            return;
          }

          let bodyStr = '';
          req.setEncoding('utf8');
          req.on('data', (chunk: string) => {
            bodyStr += chunk;
          });
          req.on('end', async () => {
            res.setHeader('Content-Type', 'application/json');

            let payload: any = null;
            try {
              payload = JSON.parse(bodyStr);
            } catch {
              res.writeHead(400);
              res.end(
                JSON.stringify({
                  success: false,
                  status: 'FAILED',
                  message: 'Malformed JSON payload',
                })
              );
              return;
            }

            if (payload.isSimulation === true) {
              res.writeHead(400);
              res.end(
                JSON.stringify({
                  success: false,
                  status: 'FAILED',
                  error: 'SIMULATION_REJECTED',
                  message: 'DEMO SIMULATION — no blockchain transaction was sent. Cannot grant real PRO.',
                })
              );
              return;
            }

            const { method, plan, txHash, boc, invoicePayload, telegramPaymentIdentifier, amount } =
              payload;
            const normalizedPlan = String(plan || '').toUpperCase();

            if (
              normalizedPlan !== 'STARTER' &&
              normalizedPlan !== 'PRO' &&
              normalizedPlan !== 'WHALE'
            ) {
              res.writeHead(400);
              res.end(
                JSON.stringify({
                  success: false,
                  status: 'FAILED',
                  message: 'Invalid subscription plan',
                })
              );
              return;
            }

            if (method === 'STARS') {
              if (!invoicePayload || !telegramPaymentIdentifier || !amount) {
                res.writeHead(400);
                res.end(
                  JSON.stringify({
                    success: false,
                    status: 'FAILED',
                    message: 'Missing Telegram Stars invoice verification fields',
                  })
                );
                return;
              }
              if (usedPaymentHashes.has(telegramPaymentIdentifier)) {
                res.writeHead(400);
                res.end(
                  JSON.stringify({
                    success: false,
                    status: 'FAILED',
                    message: 'Payment identifier already processed',
                  })
                );
                return;
              }
              usedPaymentHashes.add(telegramPaymentIdentifier);
              const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
              res.writeHead(200);
              res.end(
                JSON.stringify({
                  success: true,
                  status: 'CONFIRMED',
                  paymentId: telegramPaymentIdentifier,
                  plan: normalizedPlan,
                  method: 'STARS',
                  expiresAt,
                })
              );
              return;
            }

            if (method === 'TON') {
              const proof = String(txHash || boc || '').trim();
              if (!proof || proof.length < 32 || /^(boc_|tx_|demo_|sim_|fake_)/i.test(proof)) {
                res.writeHead(400);
                res.end(
                  JSON.stringify({
                    success: false,
                    status: 'FAILED',
                    error: 'INVALID_TX_HASH',
                    message: 'Valid TON BOC or 64-char transaction hash is required',
                  })
                );
                return;
              }

              if (usedPaymentHashes.has(proof)) {
                res.writeHead(400);
                res.end(
                  JSON.stringify({
                    success: false,
                    status: 'FAILED',
                    error: 'DUPLICATE_HASH_REJECTED',
                    message: 'Duplicate transaction hash already used.',
                  })
                );
                return;
              }

              // Query TonAPI for real on-chain proof
              let verified = false;
              let canonicalHash = proof;
              try {
                const candidate = /^[0-9a-fA-F]{64}$/.test(proof)
                  ? proof
                  : crypto
                      .createHash('sha256')
                      .update(Buffer.from(proof, 'base64'))
                      .digest('hex');
                const txRes = await fetch(
                  `https://tonapi.io/v2/blockchain/transactions/${encodeURIComponent(candidate)}`,
                  { signal: AbortSignal.timeout(5000) }
                );
                if (txRes.ok) {
                  const tx = (await txRes.json()) as any;
                  if (tx?.success !== false && tx?.hash) {
                    verified = true;
                    canonicalHash = tx.hash;
                  }
                }
              } catch {}

              if (!verified) {
                res.writeHead(202);
                res.end(
                  JSON.stringify({
                    success: false,
                    status: 'PENDING_CONFIRMATION',
                    error: 'CHAIN_CONFIRMATION_PENDING',
                    message: 'Awaiting TON Mainnet confirmation',
                  })
                );
                return;
              }

              usedPaymentHashes.add(proof);
              usedPaymentHashes.add(canonicalHash);
              const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
              res.writeHead(200);
              res.end(
                JSON.stringify({
                  success: true,
                  status: 'CONFIRMED',
                  txHash: canonicalHash,
                  plan: normalizedPlan,
                  method: 'TON',
                  expiresAt,
                  message: `Verified TON on-chain transaction for ${normalizedPlan}. Access granted.`,
                })
              );
              return;
            }

            res.writeHead(400);
            res.end(
              JSON.stringify({
                success: false,
                status: 'FAILED',
                message: 'Unsupported payment method',
              })
            );
          });
          req.resume();
          return;
        }

        if (rawUrl !== '/api/chat') {
          return next();
        }

        if (req.method === 'OPTIONS') {
          res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          });
          res.end();
          return;
        }

        if (req.method === 'GET') {
          const configured = Boolean(
            env.GEMINI_API_KEY || env.API_KEY || env.GROQ_API_KEY || env.OPENROUTER_API_KEY
          );
          res.writeHead(configured ? 200 : 503, {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          });
          res.end(
            JSON.stringify({
              status: configured ? 'READY' : 'UNCONFIGURED',
              configured,
              gateway: 'stork-neural-ai',
              timestamp: new Date().toISOString(),
            })
          );
          return;
        }

        if (req.method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }));
          return;
        }

        let bodyStr = '';
        let totalSize = 0;
        let isTooLarge = false;

        const processBody = async (rawJson: string) => {
          res.setHeader('Content-Type', 'application/json');

          if (isTooLarge) {
            res.writeHead(413);
            res.end(
              JSON.stringify({
                error: 'PAYLOAD_TOO_LARGE',
                message: 'Request payload exceeds 64KB limit',
              })
            );
            return;
          }

          let body: any = null;
          try {
            body = JSON.parse(rawJson);
          } catch {
            res.writeHead(400);
            res.end(
              JSON.stringify({
                error: 'INVALID_REQUEST',
                message: 'Malformed JSON payload',
              })
            );
            return;
          }

          if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
            res.writeHead(400);
            res.end(
              JSON.stringify({
                error: 'INVALID_REQUEST',
                message: 'Missing or empty messages array',
              })
            );
            return;
          }

          const validRoles = new Set(['system', 'user', 'assistant', 'model']);
          for (const msg of body.messages) {
            if (
              !msg ||
              typeof msg !== 'object' ||
              !validRoles.has(msg.role) ||
              typeof msg.content !== 'string'
            ) {
              res.writeHead(400);
              res.end(
                JSON.stringify({
                  error: 'INVALID_REQUEST',
                  message: 'Each message must have a valid role and string content',
                })
              );
              return;
            }
            if (msg.content.length > 4000) {
              res.writeHead(400);
              res.end(
                JSON.stringify({
                  error: 'MESSAGE_TOO_LONG',
                  message: 'Message length exceeds 4000 characters limit',
                })
              );
              return;
            }
          }

          const resolvedKey = env.GEMINI_API_KEY || env.API_KEY || '';
          const groqKey = env.GROQ_API_KEY || '';
          const openrouterKey = env.OPENROUTER_API_KEY || '';

          try {
            let text = '';

            // 1. Primary: Official @google/genai SDK with cascade (gemini-4-hydrogen -> gemini-3.1-flash-lite)
            if (resolvedKey && !text) {
              try {
                const { GoogleGenAI } = await import('@google/genai');
                const ai = new GoogleGenAI({
                  apiKey: resolvedKey,
                  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
                });

                const systemMsg = body.messages.find((m: any) => m.role === 'system');
                const userMsgs = body.messages.filter((m: any) => m.role !== 'system');

                const contents = userMsgs.map((m: any) => ({
                  role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
                  parts: [{ text: m.content }],
                }));

                const models = Array.from(
                  new Set([env.GEMINI_MODEL || 'gemini-4-hydrogen', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'])
                );

                for (const model of models) {
                  try {
                    const config: any = {};
                    if (systemMsg?.content) config.systemInstruction = systemMsg.content;
                    if (body.responseMimeType === 'application/json') {
                      config.responseMimeType = 'application/json';
                    }
                    if (!model.includes('gemini-4-hydrogen')) {
                      config.maxOutputTokens = 2048;
                    }
                    const response = await ai.models.generateContent({
                      model,
                      contents,
                      config: Object.keys(config).length > 0 ? config : undefined,
                    });
                    if (response.text?.trim()) {
                      text = response.text.trim();
                      break;
                    }
                  } catch {}
                }
              } catch {}
            }

            // 2. Optional Groq
            if (!text && groqKey) {
              try {
                const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${groqKey}`,
                  },
                  body: JSON.stringify({
                    model: 'llama-3.3-70b-versatile',
                    messages: body.messages,
                    temperature: typeof body.temperature === 'number' ? body.temperature : 0.7,
                    max_tokens: 2048,
                  }),
                });
                if (groqRes.ok) {
                  const data = (await groqRes.json()) as any;
                  text = data.choices?.[0]?.message?.content || '';
                }
              } catch {}
            }

            // 3. Optional OpenRouter
            if (!text && openrouterKey) {
              try {
                const openrouterRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${openrouterKey}`,
                    'HTTP-Referer': env.APP_ORIGIN || 'https://storkcrypto.pages.dev',
                    'X-Title': 'StorkCrypto Neural Terminal',
                  },
                  body: JSON.stringify({
                    model: 'deepseek/deepseek-chat:free',
                    messages: body.messages,
                    temperature: typeof body.temperature === 'number' ? body.temperature : 0.7,
                    max_tokens: 2048,
                  }),
                });
                if (openrouterRes.ok) {
                  const data = (await openrouterRes.json()) as any;
                  text = data.choices?.[0]?.message?.content || '';
                }
              } catch {}
            }

            if (!text) {
              res.writeHead(503);
              res.end(
                JSON.stringify({
                  error: 'AI_UNAVAILABLE',
                  message: 'AI gateway is currently unavailable or unconfigured.',
                })
              );
              return;
            }

            res.writeHead(200);
            res.end(
              JSON.stringify({
                reply: text,
                status: 'LIVE',
                id: 'chatcmpl-' + Math.random().toString(36).substring(2, 12),
                object: 'chat.completion',
                created: Math.floor(Date.now() / 1000),
                model: 'stork-neural-ai',
                choices: [
                  {
                    index: 0,
                    message: {
                      role: 'assistant',
                      content: text,
                    },
                    finish_reason: 'stop',
                  },
                ],
              })
            );
          } catch {
            res.writeHead(503);
            res.end(
              JSON.stringify({
                error: 'AI_UNAVAILABLE',
                message: 'AI gateway encountered an unexpected error.',
              })
            );
          }
        };

        if (req.body && typeof req.body === 'object') {
          processBody(JSON.stringify(req.body));
          return;
        }

        req.setEncoding('utf8');
        req.on('data', (chunk: string) => {
          totalSize += Buffer.byteLength(chunk);
          if (totalSize > 65536) {
            isTooLarge = true;
          } else {
            bodyStr += chunk;
          }
        });

        req.on('end', () => {
          processBody(bodyStr);
        });

        req.resume();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: '/',
    server: {
      port: 3000,
      host: '0.0.0.0',
      strictPort: true,
      cors: true,
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
      watch: {
        ignored: ['**/dist/**', '**/dev-dist/**', '**/supabase/**', '**/scripts/**', '**/functions/**'],
      },
    },
    plugins: [
      react(),
      apiChatDevPlugin(env),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon-180.png', 'icon.svg', 'logo.jpg'],
        manifest: {
          id: '/',
          name: 'StorkCrypto',
          short_name: 'StorkCrypto',
          description: 'Neural Crypto Terminal with real-time signals, risk metrics and portfolio tracker.',
          theme_color: '#020617',
          background_color: '#020617',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallbackDenylist: [/^\/api\//, /^\/tonconnect-manifest\.json$/],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    build: {
      target: 'esnext',
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-motion': ['motion', 'motion/react'],
            'vendor-ton': ['@tonconnect/ui-react'],
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'zustand', 'motion'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      entries: ['index.html'],
      holdUntilCrawlEnd: false,
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'zustand',
        'zustand/middleware',
        'motion',
        'motion/react',
        '@supabase/supabase-js',
        '@tonconnect/sdk',
        '@tonconnect/ui',
        '@tonconnect/ui-react',
        'lightweight-charts',
        'otpauth',
        'qrcode.react',
        'recharts',
      ],
    },
  };
});
