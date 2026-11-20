// Telegram WebApp Native Integration Helper
export interface TelegramUser {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    language_code?: string;
    photo_url?: string;
    is_premium?: boolean;
}

export const getTelegramWebApp = () => {
    if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp) {
        return (window as any).Telegram.WebApp;
    }
    return null;
};

export const initTelegramApp = () => {
    const tg = getTelegramWebApp();
    if (tg) {
        try {
            tg.ready();
            tg.expand();
            
            // Set native header/bg colors
            if (tg.setHeaderColor) tg.setHeaderColor('#020617');
            if (tg.setBackgroundColor) tg.setBackgroundColor('#020617');
            
            // Enable closing confirmation for active trading sessions
            if (tg.enableClosingConfirmation) tg.enableClosingConfirmation();
        } catch (e) {
            console.warn("Telegram WebApp initialization warning:", e);
        }
    }
};

export const getTelegramUser = (): TelegramUser | null => {
    const tg = getTelegramWebApp();
    if (tg?.initDataUnsafe?.user) {
        return tg.initDataUnsafe.user as TelegramUser;
    }
    return null;
};

const GENERIC_PLACEHOLDER_NAMES = new Set([
    'GUEST',
    'PILOT',
    'OPERATOR',
    'GUEST_PILOT',
    'WEB_PILOT',
    'TG_PILOT',
    'INIT'
]);

export const resolveTelegramAvatarUrl = (
    savedAvatarUrl?: string | null,
    fallbackUsername?: string | null
): string | null => {
    const tgUser = getTelegramUser();
    if (tgUser?.photo_url && typeof tgUser.photo_url === 'string' && tgUser.photo_url.trim().length > 0) {
        return tgUser.photo_url.trim();
    }
    if (savedAvatarUrl && typeof savedAvatarUrl === 'string' && savedAvatarUrl.trim().length > 0) {
        return savedAvatarUrl.trim();
    }
    if (typeof window !== 'undefined') {
        try {
            const localSaved = localStorage.getItem('stork_user_avatar');
            if (localSaved && localSaved.trim().length > 0) {
                return localSaved.trim();
            }
        } catch {}
    }
    const rawUsername = (tgUser?.username || fallbackUsername || '').replace(/^@/, '').trim();
    if (rawUsername && !GENERIC_PLACEHOLDER_NAMES.has(rawUsername.toUpperCase()) && /^[a-zA-Z0-9_]{4,32}$/.test(rawUsername)) {
        return `https://t.me/i/userpic/320/${rawUsername}.jpg`;
    }
    return null;
};

export const resolveTelegramDisplayName = (
    userStats?: { firstName?: string; username?: string },
    defaultLabel = 'PILOT'
): { displayName: string; handle: string | null; isTelegramLinked: boolean } => {
    const tgUser = getTelegramUser();
    if (tgUser) {
        const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim();
        const handle = tgUser.username ? `@${tgUser.username.replace(/^@/, '')}` : null;
        return {
            displayName: fullName || tgUser.username || defaultLabel,
            handle,
            isTelegramLinked: true
        };
    }
    const statFirst = (userStats?.firstName || '').trim();
    const statUser = (userStats?.username || '').replace(/^@/, '').trim();
    const hasCustomFirst = statFirst.length > 0 && !GENERIC_PLACEHOLDER_NAMES.has(statFirst.toUpperCase());
    const hasCustomUser = statUser.length > 0 && !GENERIC_PLACEHOLDER_NAMES.has(statUser.toUpperCase());

    return {
        displayName: hasCustomFirst ? statFirst : (hasCustomUser ? statUser : defaultLabel),
        handle: hasCustomUser ? `@${statUser}` : null,
        isTelegramLinked: false
    };
};

export const tgCloudStorage = {
    setItem: (key: string, value: string): Promise<boolean> => {
        return new Promise((resolve) => {
            const tg = getTelegramWebApp();
            if (tg?.CloudStorage) {
                tg.CloudStorage.setItem(key, value, (err: any, success: boolean) => {
                    resolve(!err && success);
                });
            } else {
                try {
                    localStorage.setItem(`tg_cloud_${key}`, value);
                    resolve(true);
                } catch {
                    resolve(false);
                }
            }
        });
    },

    getItem: (key: string): Promise<string | null> => {
        return new Promise((resolve) => {
            const tg = getTelegramWebApp();
            if (tg?.CloudStorage) {
                tg.CloudStorage.getItem(key, (err: any, value: string) => {
                    if (err) resolve(null);
                    else resolve(value || null);
                });
            } else {
                try {
                    resolve(localStorage.getItem(`tg_cloud_${key}`));
                } catch {
                    resolve(null);
                }
            }
        });
    }
};

export const updateTelegramMainButton = (params: { text: string; visible: boolean; onClick?: () => void }) => {
    const tg = getTelegramWebApp();
    if (tg?.MainButton) {
        if (params.visible) {
            tg.MainButton.setText(params.text);
            tg.MainButton.show();
            if (params.onClick) {
                tg.MainButton.offClick(params.onClick);
                tg.MainButton.onClick(params.onClick);
            }
        } else {
            tg.MainButton.hide();
        }
    }
};

export const isTelegramVersionAtLeast = (version: string): boolean => {
    const tg = getTelegramWebApp();
    if (!tg) return false;
    if (typeof tg.isVersionAtLeast === 'function') {
        try {
            return tg.isVersionAtLeast(version);
        } catch {
            return false;
        }
    }
    if (tg.version) {
        return parseFloat(tg.version) >= parseFloat(version);
    }
    return false;
};

export const safeOpenTelegramInvoice = (invoiceUrl: string, callback?: (status: string) => void): boolean => {
    const tg = getTelegramWebApp();
    // openInvoice requires Telegram WebApp v6.1+
    if (tg && isTelegramVersionAtLeast('6.1') && typeof tg.openInvoice === 'function') {
        try {
            tg.openInvoice(invoiceUrl, callback);
            return true;
        } catch (e) {
            console.warn("Telegram openInvoice failed, falling back:", e);
            return false;
        }
    }
    return false;
};

export const safeOpenTelegramLink = (url: string) => {
    const tg = getTelegramWebApp();
    if (tg && typeof tg.openLink === 'function') {
        try {
            tg.openLink(url);
            return;
        } catch (e) {
            console.warn("Telegram openLink failed, fallback to anchor click:", e);
        }
    }
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
};

