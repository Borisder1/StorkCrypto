// Server-side Telegram initData HMAC-SHA256 Validator using Web Crypto API
// Enforces P0 Security: Rejects forged/missing initData with HTTP 401

export interface TelegramAuthResult {
  valid: boolean;
  userId?: string;
  username?: string;
  user?: any;
  error?: string;
}

export function isLocalDevHost(request: Request, env?: Record<string, string>): boolean {
  if (env?.PAYMENTS_ENV === 'production') return false;
  const host = (request.headers.get('Host') || '').toLowerCase();
  return host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]');
}

export function getCorsHeaders(
  request: Request,
  methods: string = 'GET, POST, OPTIONS',
  allowHeaders: string = 'Content-Type, Authorization',
  env?: Record<string, string>
): Record<string, string> {
  const origin = (request.headers.get('Origin') || '').trim();
  const appOrigin = (env?.APP_ORIGIN || 'https://storkcrypto.pages.dev').replace(/\/$/, '');
  const devHost = isLocalDevHost(request, env);

  let isAllowed = false;
  if (origin) {
    try {
      const parsed = new URL(origin);
      const protocol = parsed.protocol;
      const hostname = parsed.hostname.toLowerCase();

      let appHostname = 'storkcrypto.pages.dev';
      try {
        appHostname = new URL(appOrigin).hostname.toLowerCase();
      } catch {}

      const isHttps = protocol === 'https:';
      const isLocalOrigin =
        devHost &&
        (protocol === 'http:' || protocol === 'https:') &&
        (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]');

      const isAllowedProdOrigin =
        isHttps &&
        (origin === appOrigin ||
          hostname === appHostname ||
          hostname === 'storkcrypto.pages.dev' ||
          hostname === 'web.telegram.org' ||
          hostname === 'telegram.org' ||
          hostname.endsWith('.telegram.org'));

      isAllowed = isAllowedProdOrigin || isLocalOrigin;
    } catch {
      isAllowed = false;
    }
  }

  const safeOrigin = isAllowed && origin ? origin : appOrigin;

  return {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': safeOrigin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': allowHeaders,
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Pragma: 'no-cache',
    Vary: 'Origin',
  };
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const codeA = i < a.length ? a.charCodeAt(i) : 0;
    const codeB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= codeA ^ codeB;
  }
  return diff === 0;
}

function timingSafeHexEqual(a: string, b: string): boolean {
  return timingSafeStringEqual(a, b);
}

export async function verifyTelegramInitData(
  initData: string | null | undefined,
  botToken: string | undefined,
  isDevMode: boolean = false
): Promise<TelegramAuthResult> {
  if (!initData || typeof initData !== 'string' || !initData.trim()) {
    return { valid: false, error: 'MISSING_INIT_DATA' };
  }

  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    const userParam = params.get('user');
    const authDateStr = params.get('auth_date');

    if (!userParam) {
      return { valid: false, error: 'MISSING_USER_PAYLOAD' };
    }

    let parsedUser: any = null;
    try {
      parsedUser = JSON.parse(userParam);
    } catch {
      return { valid: false, error: 'MALFORMED_USER_PAYLOAD' };
    }

    const userId = parsedUser?.id ? String(parsedUser.id) : undefined;
    if (!userId) {
      return { valid: false, error: 'MISSING_USER_ID' };
    }

    // Strict local-dev simulator exception (never enabled in production / non-localhost)
    if (isDevMode && !hash) {
      return {
        valid: true,
        userId,
        username: parsedUser?.username,
        user: parsedUser,
      };
    }

    if (!hash) {
      return { valid: false, error: 'MISSING_HASH' };
    }

    if (!botToken) {
      if (isDevMode) {
        return { valid: true, userId, username: parsedUser?.username, user: parsedUser };
      }
      return { valid: false, error: 'BOT_TOKEN_NOT_CONFIGURED' };
    }

    // Check auth_date replay window (max 24 hours in production)
    if (!isDevMode && authDateStr) {
      const authDate = parseInt(authDateStr, 10);
      if (Number.isFinite(authDate) && Math.floor(Date.now() / 1000) - authDate > 86400) {
        return { valid: false, error: 'INIT_DATA_EXPIRED' };
      }
    }

    params.delete('hash');
    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const encoder = new TextEncoder();

    const hmacSha256 = async (keyBuffer: Uint8Array, dataBuffer: Uint8Array): Promise<Uint8Array> => {
      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        keyBuffer,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const signature = await crypto.subtle.sign('HMAC', cryptoKey, dataBuffer);
      return new Uint8Array(signature);
    };

    const secretKey = await hmacSha256(
      encoder.encode('WebAppData'),
      encoder.encode(botToken)
    );

    const calculatedHashBuffer = await hmacSha256(
      secretKey,
      encoder.encode(dataCheckString)
    );

    const calculatedHash = Array.from(calculatedHashBuffer)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    if (!timingSafeHexEqual(calculatedHash, hash.toLowerCase())) {
      return { valid: false, error: 'INVALID_SIGNATURE' };
    }

    return {
      valid: true,
      userId,
      username: parsedUser?.username,
      user: parsedUser,
    };
  } catch (err: any) {
    return { valid: false, error: err?.message || 'VALIDATION_EXCEPTION' };
  }
}
