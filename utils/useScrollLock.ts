
import { useEffect } from 'react';

const activeLocks = new Set<symbol>();
let savedScrollY = 0;
let previousBodyStyles: {
    overflow: string;
    position: string;
    top: string;
    left: string;
    right: string;
    width: string;
} | null = null;
let previousHtmlOverflow = '';

function applyBodyLock() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    previousBodyStyles = {
        overflow: document.body.style.overflow,
        position: document.body.style.position,
        top: document.body.style.top,
        left: document.body.style.left,
        right: document.body.style.right,
        width: document.body.style.width,
    };
    previousHtmlOverflow = document.documentElement.style.overflow;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
}

function restoreBodyUnlock() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const restoreY = savedScrollY;
    if (previousBodyStyles) {
        document.body.style.overflow = previousBodyStyles.overflow;
        document.body.style.position = previousBodyStyles.position;
        document.body.style.top = previousBodyStyles.top;
        document.body.style.left = previousBodyStyles.left;
        document.body.style.right = previousBodyStyles.right;
        document.body.style.width = previousBodyStyles.width;
        previousBodyStyles = null;
    } else {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        document.body.style.width = '';
    }
    document.documentElement.style.overflow = previousHtmlOverflow || '';
    previousHtmlOverflow = '';

    if (restoreY > 0) {
        window.scrollTo(0, restoreY);
    }
}

/**
 * Guaranteed safety valve called by ModalManager whenever zero overlays remain open.
 * Eliminates stuck body overflow:hidden / position:fixed after rapid modal stress cycles.
 */
export const forceUnlockScroll = () => {
    activeLocks.clear();
    restoreBodyUnlock();
};

/**
 * Leak-proof token-based scroll lock hook for mobile WebKit / Telegram Mini App.
 */
export const useScrollLock = (isLocked: boolean) => {
    useEffect(() => {
        if (!isLocked || typeof document === 'undefined') return;

        const token = Symbol('scroll-lock');
        if (activeLocks.size === 0) {
            applyBodyLock();
        }
        activeLocks.add(token);

        return () => {
            activeLocks.delete(token);
            if (activeLocks.size === 0) {
                restoreBodyUnlock();
            }
        };
    }, [isLocked]);
};

