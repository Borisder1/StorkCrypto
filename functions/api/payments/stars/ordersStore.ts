// Server-side Store for Telegram Stars Orders & Subscriptions
// Dual-layer: In-memory cache + optional Supabase REST persistence when env secrets are configured

export interface StarsOrder {
  orderId: string;
  userId: string;
  planId: 'STARTER' | 'PRO' | 'WHALE';
  amount: number; // in Stars (XTR)
  currency: 'XTR';
  uniquePayload: string;
  expiry: string; // ISO 8601
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'FAILED';
  createdAt: string;
  telegramPaymentChargeId?: string;
  paidAt?: string;
}

export interface UserSubscription {
  userId: string;
  tier: 'BASIC' | 'STARTER' | 'PRO' | 'WHALE';
  isPro: boolean;
  activeUntil: string;
  lastOrderId?: string;
  lastChargeId?: string;
  updatedAt: string;
}

const globalOrders = new Map<string, StarsOrder>();
const globalSubscriptions = new Map<string, UserSubscription>();
const processedCharges = new Set<string>();

function getSupabaseAdminConfig(env?: Record<string, string>) {
  const url = env?.SUPABASE_URL || env?.VITE_SUPABASE_URL || '';
  const serviceKey = env?.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/$/, ''), serviceKey };
}

async function supabaseRest(
  cfg: { url: string; serviceKey: string },
  path: string,
  init: RequestInit = {}
) {
  return fetch(`${cfg.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      apikey: cfg.serviceKey,
      Authorization: `Bearer ${cfg.serviceKey}`,
      ...(init.headers || {}),
    },
  });
}

export const OrdersStore = {
  createOrder(order: StarsOrder): StarsOrder {
    globalOrders.set(order.orderId, order);
    return order;
  },

  async createOrderAsync(order: StarsOrder, env?: Record<string, string>): Promise<StarsOrder> {
    globalOrders.set(order.orderId, order);
    const cfg = getSupabaseAdminConfig(env);
    if (cfg) {
      try {
        await supabaseRest(cfg, 'stars_orders', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify({
            order_id: order.orderId,
            user_id: order.userId,
            plan_id: order.planId,
            amount: order.amount,
            currency: order.currency,
            unique_payload: order.uniquePayload,
            expiry: order.expiry,
            status: order.status,
            created_at: order.createdAt,
          }),
        });
      } catch {
        // Non-blocking fallback to worker cache if table unavailable
      }
    }
    return order;
  },

  getOrder(orderId: string): StarsOrder | undefined {
    return globalOrders.get(orderId);
  },

  async getOrderAsync(orderId: string, env?: Record<string, string>): Promise<StarsOrder | undefined> {
    const cached = globalOrders.get(orderId);
    if (cached) return cached;

    const cfg = getSupabaseAdminConfig(env);
    if (!cfg) return undefined;
    try {
      const res = await supabaseRest(
        cfg,
        `stars_orders?order_id=eq.${encodeURIComponent(orderId)}&limit=1`
      );
      if (res.ok) {
        const rows = (await res.json()) as any[];
        if (rows[0]) {
          const r = rows[0];
          const hydrated: StarsOrder = {
            orderId: r.order_id,
            userId: r.user_id,
            planId: r.plan_id,
            amount: Number(r.amount),
            currency: r.currency || 'XTR',
            uniquePayload: r.unique_payload,
            expiry: r.expiry,
            status: r.status,
            createdAt: r.created_at,
            telegramPaymentChargeId: r.telegram_payment_charge_id || undefined,
            paidAt: r.paid_at || undefined,
          };
          globalOrders.set(hydrated.orderId, hydrated);
          return hydrated;
        }
      }
    } catch {}
    return undefined;
  },

  getOrderByPayload(payload: string): StarsOrder | undefined {
    for (const order of globalOrders.values()) {
      if (order.uniquePayload === payload) {
        return order;
      }
    }
    return undefined;
  },

  async getOrderByPayloadAsync(payload: string, env?: Record<string, string>): Promise<StarsOrder | undefined> {
    const cached = this.getOrderByPayload(payload);
    if (cached) return cached;

    const cfg = getSupabaseAdminConfig(env);
    if (!cfg) return undefined;
    try {
      const res = await supabaseRest(
        cfg,
        `stars_orders?unique_payload=eq.${encodeURIComponent(payload)}&limit=1`
      );
      if (res.ok) {
        const rows = (await res.json()) as any[];
        if (rows[0]) {
          const r = rows[0];
          const hydrated: StarsOrder = {
            orderId: r.order_id,
            userId: r.user_id,
            planId: r.plan_id,
            amount: Number(r.amount),
            currency: r.currency || 'XTR',
            uniquePayload: r.unique_payload,
            expiry: r.expiry,
            status: r.status,
            createdAt: r.created_at,
            telegramPaymentChargeId: r.telegram_payment_charge_id || undefined,
            paidAt: r.paid_at || undefined,
          };
          globalOrders.set(hydrated.orderId, hydrated);
          return hydrated;
        }
      }
    } catch {}
    return undefined;
  },

  isChargeProcessed(chargeId: string): boolean {
    return processedCharges.has(chargeId);
  },

  markPaid(orderId: string, chargeId: string): { success: boolean; order?: StarsOrder; error?: string } {
    const order = globalOrders.get(orderId);
    if (!order) {
      return { success: false, error: 'ORDER_NOT_FOUND' };
    }

    if (processedCharges.has(chargeId) || order.telegramPaymentChargeId === chargeId) {
      return { success: true, order, error: 'ALREADY_PROCESSED' };
    }

    if (new Date(order.expiry).getTime() < Date.now()) {
      order.status = 'FAILED';
      return { success: false, error: 'ORDER_EXPIRED' };
    }

    order.status = 'PAID';
    order.telegramPaymentChargeId = chargeId;
    order.paidAt = new Date().toISOString();
    processedCharges.add(chargeId);

    const activeUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    globalSubscriptions.set(order.userId, {
      userId: order.userId,
      tier: order.planId,
      isPro: true,
      activeUntil,
      lastOrderId: order.orderId,
      lastChargeId: chargeId,
      updatedAt: new Date().toISOString(),
    });

    return { success: true, order };
  },

  async markPaidAsync(
    orderId: string,
    chargeId: string,
    env?: Record<string, string>
  ): Promise<{ success: boolean; order?: StarsOrder; error?: string }> {
    const res = this.markPaid(orderId, chargeId);
    if (res.success && res.order && res.error !== 'ALREADY_PROCESSED') {
      const cfg = getSupabaseAdminConfig(env);
      if (cfg) {
        try {
          await supabaseRest(cfg, `stars_orders?order_id=eq.${encodeURIComponent(orderId)}`, {
            method: 'PATCH',
            body: JSON.stringify({
              status: 'PAID',
              telegram_payment_charge_id: chargeId,
              paid_at: res.order.paidAt,
            }),
          });
          const profileId = res.order.userId.startsWith('tg_')
            ? res.order.userId
            : `tg_${res.order.userId}`;
          const activeUntil = globalSubscriptions.get(res.order.userId)?.activeUntil;
          await supabaseRest(cfg, `profiles?id=eq.${encodeURIComponent(profileId)}`, {
            method: 'PATCH',
            body: JSON.stringify({
              subscription_tier: res.order.planId,
              trial_ends_at: activeUntil,
            }),
          });
        } catch {}
      }
    }
    return res;
  },

  markStatus(orderId: string, status: 'CANCELLED' | 'FAILED'): StarsOrder | undefined {
    const order = globalOrders.get(orderId);
    if (order && order.status === 'PENDING') {
      order.status = status;
    }
    return order;
  },

  async markStatusAsync(
    orderId: string,
    status: 'CANCELLED' | 'FAILED',
    env?: Record<string, string>
  ): Promise<StarsOrder | undefined> {
    const order = this.markStatus(orderId, status);
    const cfg = getSupabaseAdminConfig(env);
    if (cfg && order) {
      try {
        await supabaseRest(cfg, `stars_orders?order_id=eq.${encodeURIComponent(orderId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });
      } catch {}
    }
    return order;
  },

  getUserSubscription(userId: string): UserSubscription {
    const sub = globalSubscriptions.get(userId);
    if (sub && new Date(sub.activeUntil).getTime() > Date.now()) {
      return sub;
    }
    return {
      userId,
      tier: 'BASIC',
      isPro: false,
      activeUntil: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async getUserSubscriptionAsync(userId: string, env?: Record<string, string>): Promise<UserSubscription> {
    const cached = globalSubscriptions.get(userId);
    if (cached && new Date(cached.activeUntil).getTime() > Date.now()) {
      return cached;
    }
    const cfg = getSupabaseAdminConfig(env);
    if (cfg && userId && !userId.startsWith('web_user')) {
      try {
        const profileId = userId.startsWith('tg_') ? userId : `tg_${userId}`;
        const res = await supabaseRest(
          cfg,
          `profiles?id=eq.${encodeURIComponent(profileId)}&select=subscription_tier,trial_ends_at&limit=1`
        );
        if (res.ok) {
          const rows = (await res.json()) as any[];
          const row = rows[0];
          const tier = (row?.subscription_tier || 'BASIC').toUpperCase();
          const activeUntil = row?.trial_ends_at || new Date().toISOString();
          const isPro = tier !== 'FREE' && tier !== 'BASIC' && new Date(activeUntil).getTime() > Date.now();
          if (isPro) {
            const hydrated: UserSubscription = {
              userId,
              tier: tier as any,
              isPro: true,
              activeUntil,
              updatedAt: new Date().toISOString(),
            };
            globalSubscriptions.set(userId, hydrated);
            return hydrated;
          }
        }
      } catch {}
    }
    return this.getUserSubscription(userId);
  },

  async activateSubscriptionAsync(
    userId: string,
    planId: 'STARTER' | 'PRO' | 'WHALE',
    paymentRef: string,
    env?: Record<string, string>
  ): Promise<UserSubscription> {
    const activeUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const sub: UserSubscription = {
      userId,
      tier: planId,
      isPro: true,
      activeUntil,
      lastChargeId: paymentRef,
      updatedAt: new Date().toISOString(),
    };
    globalSubscriptions.set(userId, sub);

    const cfg = getSupabaseAdminConfig(env);
    if (cfg && userId && !userId.startsWith('web_user')) {
      try {
        const profileId = userId.startsWith('tg_') ? userId : `tg_${userId}`;
        await supabaseRest(cfg, `profiles?id=eq.${encodeURIComponent(profileId)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            subscription_tier: planId,
            trial_ends_at: activeUntil,
          }),
        });
      } catch {}
    }
    return sub;
  },

  lookupOrder(query: string): StarsOrder | undefined {
    return (
      globalOrders.get(query) ||
      Array.from(globalOrders.values()).find(
        (o) => o.telegramPaymentChargeId === query || o.uniquePayload === query
      )
    );
  },
};
