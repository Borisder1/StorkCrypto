import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useTonConnectUI, useTonWallet, useTonAddress } from '@tonconnect/ui-react';
import { useStore } from '../store';
import { StorkIcon, ShieldIcon } from './icons';
import { triggerHaptic } from '../utils/haptics';
import { getTranslation } from '../utils/translations';
import { safeOpenTelegramInvoice } from '../utils/telegram';
import {
    GRAM_JETTON_MASTER,
    buildJettonTransferPayloadBase64,
    buildTextCommentPayloadBase64,
} from '../utils/tonJetton';

interface SubscriptionModalProps {
    onClose: () => void;
}

export type PaymentStatus =
    | 'BASIC'
    | 'Invoice preparing...'
    | 'Waiting for Telegram payment...'
    | 'Payment verification...'
    | 'PRO active'
    | 'Payment canceled'
    | 'Payment failed'
    | 'Payment pending';

type PaymentMethodType = 'STARS' | 'TON' | 'GRAM';
type PlanType = 'STARTER' | 'PRO' | 'WHALE';

interface PaymentConfig {
    starsEnabled: boolean;
    starsInvoiceApiReady: boolean;
    tonEnabled: boolean;
    gramEnabled: boolean;
    gramJettonMaster: string;
    botUsername: string;
    loaded: boolean;
}

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onClose }) => {
    const { settings, showToast, userStats, upgradeUserTier } = useStore();
    const t = (key: string) => getTranslation(settings?.language || 'en', key);

    const [tonConnectUI] = useTonConnectUI();
    const tonWallet = useTonWallet();
    const tonAddress = useTonAddress();

    const isCurrentPro =
        userStats?.subscriptionTier === 'PRO' ||
        userStats?.subscriptionTier === 'WHALE' ||
        userStats?.subscriptionTier === 'STARTER';

    const [selectedPlan, setSelectedPlan] = useState<PlanType>('PRO');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('STARS');
    const [status, setStatus] = useState<PaymentStatus>(isCurrentPro ? 'PRO active' : 'BASIC');
    const [orderId, setOrderId] = useState<string>('');
    const [chargeId, setChargeId] = useState<string>('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState<string>('');
    const [invoiceLink, setInvoiceLink] = useState<string>('');
    const [botRedirectUrl, setBotRedirectUrl] = useState<string>('');
    const [showLegal, setShowLegal] = useState<'terms' | 'privacy' | null>(null);
    const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>({
        starsEnabled: true,
        starsInvoiceApiReady: true,
        tonEnabled: true,
        gramEnabled: true,
        gramJettonMaster: GRAM_JETTON_MASTER,
        botUsername: 'StorkCryptoBot',
        loaded: false,
    });

    const isMountedRef = useRef(true);
    const statusRef = useRef<PaymentStatus>(status);
    statusRef.current = status;
    const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const plans = [
        {
            id: 'STARTER' as const,
            name: 'STARTER',
            priceStars: 99,
            priceTon: '1.0',
            priceGram: '1,500',
            popular: false,
            description: '30 днів доступу',
            features: [
                'Актуальні market signals з fair-use',
                '10–20 AI scans на день',
                'Базові alerts',
                'Basic Academy',
                'Базовий Whale Radar',
            ],
        },
        {
            id: 'PRO' as const,
            name: 'PRO',
            priceStars: 250,
            priceTon: '2.5',
            priceGram: '3,500',
            popular: true,
            description: '30 днів доступу',
            features: [
                'Unlimited Signals з fair-use limit',
                'AI Market Scan',
                'Whale Radar',
                'Liquidation Heatmap',
                'Без реклами (No ads)',
                'Повна Academy',
                'Advanced alerts',
                'Dashboard customization',
            ],
        },
        {
            id: 'WHALE' as const,
            name: 'WHALE',
            priceStars: 500,
            priceTon: '5.0',
            priceGram: '7,000',
            popular: false,
            description: '30 днів VIP',
            features: [
                'Усе з тарифу PRO',
                'VIP Whale Radar',
                'Advanced on-chain intelligence',
                'Custom alerts',
                'Priority AI queue',
                'Early access',
                'Розширені metrics',
            ],
        },
    ];

    const getStarsAmount = (plan: PlanType) => (plan === 'STARTER' ? 99 : plan === 'WHALE' ? 500 : 250);
    const getTonAmount = (plan: PlanType) => (plan === 'STARTER' ? '1.0' : plan === 'WHALE' ? '5.0' : '2.5');
    const getGramAmount = (plan: PlanType) => (plan === 'STARTER' ? '1,500' : plan === 'WHALE' ? '7,000' : '3,500');

    const clearTimers = () => {
        if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
            pollIntervalRef.current = null;
        }
        if (timeoutTimerRef.current) {
            clearTimeout(timeoutTimerRef.current);
            timeoutTimerRef.current = null;
        }
    };

    // Load live server payment capabilities (Stars + TON + GRAM)
    useEffect(() => {
        let active = true;
        fetch('/api/payment/config', { cache: 'no-store' })
            .then((res) => (res.ok ? res.json() : null))
            .then((cfg) => {
                if (!active || !cfg) return;
                const nextConfig: PaymentConfig = {
                    starsEnabled: cfg.starsEnabled !== false,
                    starsInvoiceApiReady: Boolean(cfg.starsInvoiceApiReady),
                    tonEnabled: Boolean(cfg.tonEnabled),
                    gramEnabled: Boolean(cfg.gramEnabled),
                    gramJettonMaster: cfg.gramJettonMaster || GRAM_JETTON_MASTER,
                    botUsername: cfg.botUsername || 'StorkCryptoBot',
                    loaded: true,
                };
                setPaymentConfig(nextConfig);
                if (!nextConfig.tonEnabled && (paymentMethod === 'TON' || paymentMethod === 'GRAM')) {
                    setPaymentMethod('STARS');
                }
            })
            .catch(() => {
                if (!active) return;
                setPaymentConfig((prev) => ({ ...prev, loaded: true }));
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (showLegal) {
                    setShowLegal(null);
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            isMountedRef.current = false;
            clearTimers();
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose, showLegal]);

    // Backend order status check: strictly server-authoritative (requires TMA initData)
    const checkBackendStatus = async (targetOrderId: string, silent: boolean = false) => {
        if (!targetOrderId) return;
        const tgInitData = (window as any).Telegram?.WebApp?.initData || '';
        if (!tgInitData) {
            if (!silent && isMountedRef.current) {
                showToast('Перевірка статусу Stars доступна всередині Telegram Mini App');
            }
            return;
        }

        try {
            let res = await fetch(`/api/payments/stars/status?orderId=${encodeURIComponent(targetOrderId)}`, {
                headers: {
                    Authorization: `tma ${tgInitData}`,
                },
            });
            if (!res.ok) {
                res = await fetch(`/api/subscription/status?orderId=${encodeURIComponent(targetOrderId)}`, {
                    headers: {
                        Authorization: `tma ${tgInitData}`,
                    },
                });
            }
            if (!res.ok) throw new Error('Status fetch failed');
            const data = await res.json();

            if (!isMountedRef.current) return;

            const isOrderPaid =
                data?.status === 'PAID' ||
                data?.order?.status === 'PAID' ||
                data?.paymentVerified === true ||
                data?.subscriptionActive === true;

            if (isOrderPaid) {
                clearTimers();
                setStatus('PRO active');
                setChargeId(data.telegramPaymentChargeId || data.order?.telegramPaymentChargeId || 'VERIFIED_ON_SERVER');
                setIsProcessing(false);
                upgradeUserTier(data.plan?.toUpperCase() || data.order?.planId || selectedPlan, 30);
                triggerHaptic('success');
                showToast('Оплату успішно підтверджено сервером! Доступ активовано.');
            } else if (data?.order?.status === 'CANCELLED') {
                clearTimers();
                setStatus('Payment canceled');
                setIsProcessing(false);
                setStatusMessage('Платіж скасовано');
            } else if (data?.order?.status === 'FAILED') {
                clearTimers();
                setStatus('Payment failed');
                setIsProcessing(false);
                setStatusMessage('Помилка обробки замовлення сервером');
            } else if (!silent) {
                showToast('Статус замовлення: Очікує підтвердження');
            }
        } catch {
            if (!silent && isMountedRef.current) {
                showToast("Не вдалося зв'язатися з сервером перевірки");
            }
        }
    };

    const getAuthHeaders = (): Record<string, string> => {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        const tgInitData = (window as any).Telegram?.WebApp?.initData || '';
        if (tgInitData) {
            headers['Authorization'] = `tma ${tgInitData}`;
        }
        return headers;
    };

    // 1. ОПЛАТА В КРИПТОВАЛЮТІ TON ЧЕРЕЗ TON CONNECT
    const handlePayWithTon = async () => {
        if (isProcessing || !paymentConfig.tonEnabled) return;
        triggerHaptic('heavy');
        clearTimers();

        if (!tonWallet) {
            triggerHaptic('medium');
            showToast('Будь ласка, оберіть гаманець у списку (Telegram Wallet або Tonkeeper)');
            try {
                tonConnectUI.openModal();
            } catch (e) {
                console.error('[TON Connect modal error]', e);
            }
            return;
        }

        setIsProcessing(true);
        setStatus('Payment verification...');
        setStatusMessage('Отримання платіжного наміру TON від сервера...');

        try {
            const res = await fetch('/api/payment/intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plan: selectedPlan,
                    asset: 'TON',
                    userId: userStats?.username || 'user',
                }),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData?.message || 'Помилка сервера при створенні платіжного наміру');
            }
            const intent = await res.json();
            const receiverAddress = intent?.receiver;
            if (!receiverAddress) {
                throw new Error('Адреса казначейства на сервері не налаштована');
            }
            const amountNano =
                intent.amountNano || (selectedPlan === 'STARTER' ? '1000000000' : selectedPlan === 'PRO' ? '2500000000' : '5000000000');

            setStatusMessage(`Очікуємо підтвердження переказу ${getTonAmount(selectedPlan)} TON у вашому гаманці...`);

            let commentPayload: string | undefined;
            if (intent.comment) {
                try {
                    commentPayload = buildTextCommentPayloadBase64(intent.comment);
                } catch {}
            }

            const tx = {
                validUntil: Math.floor(Date.now() / 1000) + 600,
                messages: [
                    {
                        address: receiverAddress,
                        amount: amountNano,
                        ...(commentPayload ? { payload: commentPayload } : {}),
                    },
                ],
            };

            const result = await tonConnectUI.sendTransaction(tx);
            const proofBoc = result?.boc?.trim();
            if (!proofBoc) {
                throw new Error('Не отримано підпис транзакції (BOC) від гаманця');
            }

            setStatusMessage('Верифікація транзакції у блокчейні TON...');

            const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    method: 'TON',
                    plan: selectedPlan,
                    boc: proofBoc,
                    intentId: intent.intentId,
                    senderAddress: tonAddress,
                }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!isMountedRef.current) return;

            if (verifyRes.ok && (verifyData.success === true || verifyData.status === 'CONFIRMED')) {
                upgradeUserTier(selectedPlan, 30);
                setStatus('PRO active');
                setChargeId(verifyData.txHash || `${proofBoc.slice(0, 12)}…`);
                setIsProcessing(false);
                triggerHaptic('success');
                showToast(`🎉 Оплату ${getTonAmount(selectedPlan)} TON підтверджено! ${selectedPlan} активовано на 30 днів.`);
            } else if (verifyRes.status === 202 || verifyData?.status === 'PENDING_CONFIRMATION') {
                setStatus('Payment pending');
                setChargeId(`${proofBoc.slice(0, 12)}…`);
                setIsProcessing(false);
                setStatusMessage(
                    verifyData?.message || 'Транзакцію надіслано. Очікуємо фінального підтвердження в мережі TON.'
                );
                showToast('Транзакція в обробці у мережі TON');
            } else {
                throw new Error(verifyData?.message || 'Сервер не підтвердив транзакцію TON');
            }
        } catch (err: any) {
            if (!isMountedRef.current) return;
            setIsProcessing(false);
            setStatus('Payment failed');
            setStatusMessage(err?.message || 'Транзакцію скасовано користувачем або відхилено гаманцем');
            triggerHaptic('error');
        }
    };

    // 2. ОПЛАТА В GRAM JETTON (TEP-74) ЧЕРЕЗ TON CONNECT
    const handlePayWithGram = async () => {
        if (isProcessing || !paymentConfig.gramEnabled) return;
        triggerHaptic('heavy');
        clearTimers();

        if (!tonWallet || !tonAddress) {
            triggerHaptic('medium');
            showToast('Підключіть TON-гаманець для оплати токеном GRAM');
            try {
                tonConnectUI.openModal();
            } catch (e) {
                console.error('[TON Connect modal error]', e);
            }
            return;
        }

        setIsProcessing(true);
        setStatus('Payment verification...');
        setStatusMessage('Підготовка наміру оплати GRAM Jetton...');

        try {
            // 2.1 Запитуємо серверний intent для GRAM
            const intentRes = await fetch('/api/payment/intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    plan: selectedPlan,
                    asset: 'GRAM',
                    userId: userStats?.username || 'user',
                }),
            });

            if (!intentRes.ok) {
                const errData = await intentRes.json().catch(() => ({}));
                throw new Error(errData?.message || 'Помилка створення наміру GRAM на сервері');
            }

            const intent = await intentRes.json();
            const receiverAddress = intent?.receiver;
            const jettonMaster = intent?.jettonMaster || paymentConfig.gramJettonMaster || GRAM_JETTON_MASTER;
            const requiredUnits = BigInt(intent.amountUnits || '3500000000000');

            if (!receiverAddress) {
                throw new Error('Адреса казначейства на сервері не налаштована');
            }

            // 2.2 Отримуємо адресу GRAM Jetton Wallet користувача та перевіряємо баланс
            setStatusMessage('Перевірка балансу GRAM у вашому гаманці...');
            const jettonRes = await fetch(
                `https://tonapi.io/v2/accounts/${encodeURIComponent(tonAddress)}/jettons/${encodeURIComponent(jettonMaster)}`,
                { headers: { Accept: 'application/json' } }
            );

            if (!jettonRes.ok) {
                throw new Error(
                    `У вашому гаманці не знайдено баланс GRAM (потрібно ${getGramAmount(selectedPlan)} GRAM). Поповніть GRAM або оберіть TON / Stars.`
                );
            }

            const jettonInfo = await jettonRes.json();
            const userJettonWallet = jettonInfo?.wallet_address?.address;
            const userBalanceUnits = BigInt(jettonInfo?.balance || '0');

            if (!userJettonWallet) {
                throw new Error('Не вдалося визначити адресу вашого GRAM Jetton-гаманця');
            }
            if (userBalanceUnits < requiredUnits) {
                const currentGram = (Number(userBalanceUnits) / 1e9).toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                });
                throw new Error(
                    `Недостатньо GRAM: на балансі ${currentGram} GRAM, потрібно ${getGramAmount(selectedPlan)} GRAM.`
                );
            }

            // 2.3 Будуємо TEP-74 jetton_transfer BOC (pure TypeScript, без Buffer)
            const jettonPayloadBoc = buildJettonTransferPayloadBase64({
                amountUnits: requiredUnits,
                destination: receiverAddress,
                responseDestination: tonAddress,
                forwardTonNano: 1n,
                comment: intent.comment || `STORK_GRAM_${selectedPlan}`,
            });

            setStatusMessage(
                `Підтвердьте переказ ${getGramAmount(selectedPlan)} GRAM (+0.05 TON газ) у гаманці...`
            );

            const tx = {
                validUntil: Math.floor(Date.now() / 1000) + 600,
                messages: [
                    {
                        address: userJettonWallet,
                        amount: intent.amountNano || '50000000', // 0.05 TON gas (excess returned to sender)
                        payload: jettonPayloadBoc,
                    },
                ],
            };

            const result = await tonConnectUI.sendTransaction(tx);
            const proofBoc = result?.boc?.trim();
            if (!proofBoc) {
                throw new Error('Не отримано підпис транзакції GRAM (BOC) від гаманця');
            }

            setStatusMessage('Верифікація переказу GRAM Jetton у блокчейні TON...');

            const verifyRes = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    method: 'GRAM',
                    plan: selectedPlan,
                    boc: proofBoc,
                    intentId: intent.intentId,
                    senderAddress: tonAddress,
                }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!isMountedRef.current) return;

            if (verifyRes.ok && (verifyData.success === true || verifyData.status === 'CONFIRMED')) {
                upgradeUserTier(selectedPlan, 30);
                setStatus('PRO active');
                setChargeId(verifyData.txHash || `${proofBoc.slice(0, 12)}…`);
                setIsProcessing(false);
                triggerHaptic('success');
                showToast(`🎉 Оплату ${getGramAmount(selectedPlan)} GRAM підтверджено! ${selectedPlan} активовано.`);
            } else if (verifyRes.status === 202 || verifyData?.status === 'PENDING_CONFIRMATION') {
                setStatus('Payment pending');
                setChargeId(`${proofBoc.slice(0, 12)}…`);
                setIsProcessing(false);
                setStatusMessage(
                    verifyData?.message ||
                        'Переказ GRAM надіслано. Очікуємо фінального підтвердження індексатора TON.'
                );
                showToast('Переказ GRAM в обробці у мережі TON');
            } else {
                throw new Error(verifyData?.message || 'Сервер не підтвердив переказ GRAM');
            }
        } catch (err: any) {
            if (!isMountedRef.current) return;
            setIsProcessing(false);
            setStatus('Payment failed');
            setStatusMessage(err?.message || 'Переказ GRAM скасовано або відхилено');
            triggerHaptic('error');
        }
    };

    // 3. ОПЛАТА ЧЕРЕЗ TELEGRAM STARS (XTR)
    const handlePayWithStars = async () => {
        if (isProcessing) return;
        setIsProcessing(true);
        setStatus('Invoice preparing...');
        setStatusMessage('Підготовка рахунку Stars...');
        setBotRedirectUrl('');
        setInvoiceLink('');
        triggerHaptic('heavy');
        clearTimers();

        try {
            const tg = (window as any).Telegram?.WebApp;
            const tgInitData = tg?.initData || '';

            let res: Response;
            if (tgInitData) {
                res = await fetch('/api/payments/stars/create', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `tma ${tgInitData}`,
                    },
                    body: JSON.stringify({
                        planId: selectedPlan,
                    }),
                });
            } else {
                res = await fetch('/api/payments/stars/create-link', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        planId: selectedPlan,
                    }),
                });
            }

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                if (data?.botUrl) {
                    setBotRedirectUrl(data.botUrl);
                }
                throw new Error(data.message || 'Не вдалося створити рахунок Stars');
            }

            // Honest BOT_REDIRECT mode for external browsers (no anonymous PENDING order created!)
            if (data.mode === 'BOT_REDIRECT' || !data.order?.orderId || !data.invoiceUrl) {
                setIsProcessing(false);
                setOrderId('');
                setInvoiceLink('');
                setBotRedirectUrl(
                    data.botUrl ||
                        `https://t.me/${paymentConfig.botUsername}?start=upgrade_${selectedPlan.toLowerCase()}`
                );
                setStatus('Waiting for Telegram payment...');
                setStatusMessage(
                    'Оплата Telegram Stars виконується всередині Telegram. Відкрийте бота, щоб завершити оплату.'
                );
                return;
            }

            const createdOrder = data.order;
            const link = data.invoiceUrl || data.invoiceLink;

            setOrderId(createdOrder.orderId);
            setInvoiceLink(link);
            setStatus('Waiting for Telegram payment...');
            setStatusMessage('Очікуємо оплату через Telegram Stars...');

            timeoutTimerRef.current = setTimeout(() => {
                if (isMountedRef.current && statusRef.current !== 'PRO active') {
                    clearTimers();
                    setIsProcessing(false);
                    setStatus('Payment pending');
                    setStatusMessage('Час очікування минув. Перевірте статус або спробуйте знову.');
                }
            }, 75000);

            const opened = safeOpenTelegramInvoice(link, async (invoiceStatus: string) => {
                if (!isMountedRef.current) return;

                setStatus('Payment verification...');
                setStatusMessage('Підтвердження оплати на сервері...');

                if (invoiceStatus === 'paid') {
                    checkBackendStatus(createdOrder.orderId);
                    pollIntervalRef.current = setInterval(() => {
                        checkBackendStatus(createdOrder.orderId, true);
                    }, 2000);
                } else if (invoiceStatus === 'cancelled') {
                    clearTimers();
                    setStatus('Payment canceled');
                    setIsProcessing(false);
                    setStatusMessage('Платіж було скасовано у вікні рахунку.');
                    triggerHaptic('error');
                } else {
                    clearTimers();
                    setStatus('Payment failed');
                    setIsProcessing(false);
                    setStatusMessage(`Статус рахунку: ${invoiceStatus}`);
                }
            });

            if (!opened) {
                setIsProcessing(false);
                setStatusMessage('Рахунок створено. Відкрийте Telegram для завершення оплати.');
                pollIntervalRef.current = setInterval(() => {
                    checkBackendStatus(createdOrder.orderId, true);
                }, 3000);
            }
        } catch (err: any) {
            if (isMountedRef.current) {
                clearTimers();
                setStatus('Payment failed');
                setIsProcessing(false);
                setStatusMessage(err?.message || 'Помилка створення рахунку');
                triggerHaptic('error');
            }
        }
    };

    // Cancel strictly locally (client NEVER calls secret-protected Telegram webhook)
    const handleCancelPayment = () => {
        triggerHaptic('light');
        clearTimers();
        setIsProcessing(false);
        if (
            status === 'Waiting for Telegram payment...' ||
            status === 'Payment verification...' ||
            status === 'Payment pending'
        ) {
            setStatus('Payment canceled');
            setStatusMessage('Очікування оплати скасовано.');
            setInvoiceLink('');
            setBotRedirectUrl('');
        } else {
            onClose();
        }
    };

    const handleRetryPayment = () => {
        triggerHaptic('medium');
        setStatus('BASIC');
        setStatusMessage('');
        setIsProcessing(false);
        setOrderId('');
        setChargeId('');
        setInvoiceLink('');
        setBotRedirectUrl('');
    };

    const getStatusBadgeClass = () => {
        switch (status) {
            case 'PRO active':
                return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
            case 'Waiting for Telegram payment...':
            case 'Payment verification...':
            case 'Invoice preparing...':
                return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30 animate-pulse';
            case 'Payment failed':
            case 'Payment canceled':
                return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
            default:
                return 'text-slate-400 bg-white/5 border-white/10';
        }
    };

    const activeAmountLabel =
        paymentMethod === 'TON'
            ? `${getTonAmount(selectedPlan)} TON`
            : paymentMethod === 'GRAM'
            ? `${getGramAmount(selectedPlan)} GRAM`
            : `${getStarsAmount(selectedPlan)} XTR`;

    const isSelectedOnChainUnavailable =
        (paymentMethod === 'TON' && !paymentConfig.tonEnabled) ||
        (paymentMethod === 'GRAM' && !paymentConfig.gramEnabled);

    return (
        <motion.div
            data-modal-layer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-layer modal-layer--compact"
        >
            <button
                data-modal-backdrop
                className="modal-backdrop"
                aria-label="Закрити вікно підписки"
                onClick={onClose}
            />

            <motion.section
                role="dialog"
                aria-modal="true"
                aria-labelledby="subscription-modal-title"
                tabIndex={-1}
                data-modal-panel
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="modal-panel w-full max-w-md bg-brand-bg rounded-[1.5rem] sm:rounded-[2rem] border border-white/10 shadow-[0_0_60px_rgba(139,92,246,0.3)] flex flex-col max-h-[90dvh] overflow-hidden my-auto"
            >
                {showLegal ? (
                    /* Single-dialog legal view (prevents nested simultaneous role="dialog" nodes) */
                    <div className="flex flex-col max-h-[85dvh] p-6">
                        <div className="flex justify-between items-center pb-3 border-b border-white/10 mb-3">
                            <h2 id="subscription-modal-title" className="text-sm font-bold text-white font-orbitron uppercase">
                                {showLegal === 'terms' ? 'Умови використання (Terms)' : 'Політика конфіденційності (Privacy)'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => {
                                    triggerHaptic('light');
                                    setShowLegal(null);
                                }}
                                aria-label="Повернутися до тарифів"
                                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="overflow-y-auto custom-scrollbar flex-1 text-xs text-slate-300 font-mono leading-relaxed space-y-3 pr-1">
                            {showLegal === 'terms' ? (
                                <>
                                    <p className="font-bold text-white">1. Загальні положення</p>
                                    <p>
                                        StorkCrypto надає інформаційно-аналітичний інтерфейс для моніторингу відкритих
                                        блокчейн-даних. Сервіс не є брокером, фінансовим радником чи депозитарієм.
                                    </p>
                                    <p className="font-bold text-white">2. Ризики та відсутність гарантій</p>
                                    <p>
                                        Усі сигнали, теплові карти та розрахунки надаються за принципом «як є» (AS IS).
                                        Користувач несе одноосібну відповідальність за свої торгові та фінансові рішення.
                                    </p>
                                    <p className="font-bold text-white">3. Відповідальність та ліміти</p>
                                    <p>
                                        StorkCrypto не несе відповідальності за збитки внаслідок волатильності ринку,
                                        затримок постачальників котирувань або збоїв мереж блокчейну.
                                    </p>
                                    <p className="font-bold text-white">4. Політика повернення коштів (Refunds)</p>
                                    <p>
                                        Цифрові підписки у Telegram Stars підлягають стандартним правилам повернення
                                        згідно з Telegram Bot Developer Terms за запитом у службу підтримки. On-chain
                                        перекази у мережі TON (TON / GRAM) є незворотними.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="font-bold text-white">1. Збір та обробка даних</p>
                                    <p>
                                        StorkCrypto не зберігає особисті паролі, seed-фрази чи приватні ключі гаманців.
                                        Для аналітики використовуються лише публічні адреси та анонімні ідентифікатори
                                        сесій Telegram.
                                    </p>
                                    <p className="font-bold text-white">2. Локальне збереження (Storage)</p>
                                    <p>
                                        Налаштування інтерфейсу та мови зберігаються локально на пристрої користувача.
                                        Будь-які чутливі кеші автоматично очищуються при виході з облікового запису.
                                    </p>
                                    <p className="font-bold text-white">3. Зв'язок із підтримкою</p>
                                    <p>
                                        Запити щодо видалення або експорту даних приймаються за адресою
                                        contact@storkcrypto.io або через офіційного бота підтримки @storkcrypto.
                                    </p>
                                </>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                triggerHaptic('light');
                                setShowLegal(null);
                            }}
                            className="mt-4 w-full min-h-[44px] py-3 bg-brand-cyan text-black font-orbitron font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-colors"
                        >
                            {t('legal.understood')}
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="shrink-0 px-6 py-5 text-center border-b border-white/5 relative bg-brand-card/50">
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Закрити вікно підписки"
                                className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/5 text-slate-400 flex items-center justify-center hover:bg-white/10 transition-colors"
                            >
                                ✕
                            </button>
                            <div className="flex items-center justify-center gap-3 mb-1">
                                <div className="w-10 h-10 bg-brand-purple/20 rounded-xl flex items-center justify-center border border-brand-purple/30">
                                    <StorkIcon className="w-6 h-6 text-brand-purple" />
                                </div>
                                <h2
                                    id="subscription-modal-title"
                                    className="text-xl font-black text-white font-orbitron uppercase tracking-widest"
                                >
                                    {t('sub.title') || 'PRO MEMBERSHIP'}
                                </h2>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 sm:p-6 custom-scrollbar overscroll-contain pb-8 space-y-5">
                            {/* Plan Selector */}
                            {status !== 'PRO active' && (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="План підписки">
                                        {plans.map((p) => {
                                            const active = selectedPlan === p.id;
                                            const accentClass =
                                                p.id === 'PRO'
                                                    ? active
                                                        ? 'border-brand-cyan bg-brand-cyan/15 ring-2 ring-brand-cyan shadow-[0_0_15px_rgba(0,240,255,0.2)]'
                                                        : 'border-white/10 bg-white/5 opacity-75'
                                                    : p.id === 'WHALE'
                                                    ? active
                                                        ? 'border-brand-purple bg-brand-purple/15 ring-1 ring-brand-purple'
                                                        : 'border-white/10 bg-white/5 opacity-75'
                                                    : active
                                                    ? 'border-amber-400 bg-amber-400/10 ring-1 ring-amber-400'
                                                    : 'border-white/10 bg-white/5 opacity-75';

                                            const displayPrice =
                                                paymentMethod === 'TON'
                                                    ? `${p.priceTon} TON`
                                                    : paymentMethod === 'GRAM'
                                                    ? `${p.priceGram} GRAM`
                                                    : `${p.priceStars} XTR`;

                                            return (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    role="radio"
                                                    aria-checked={active}
                                                    onClick={() => {
                                                        setSelectedPlan(p.id);
                                                        triggerHaptic('selection');
                                                    }}
                                                    disabled={isProcessing}
                                                    className={`relative p-2.5 sm:p-3 rounded-2xl border text-left transition-all ${accentClass}`}
                                                >
                                                    {p.popular && (
                                                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand-cyan to-blue-500 text-black text-[8px] font-black font-orbitron px-2 py-0.5 rounded-full uppercase tracking-wider shadow-md whitespace-nowrap">
                                                            POPULAR
                                                        </span>
                                                    )}
                                                    <div className="flex items-center justify-between mb-1 mt-0.5">
                                                        <span
                                                            className={`font-bold text-[11px] font-orbitron ${
                                                                p.id === 'PRO'
                                                                    ? 'text-brand-cyan'
                                                                    : p.id === 'WHALE'
                                                                    ? 'text-brand-purple'
                                                                    : 'text-white'
                                                            }`}
                                                        >
                                                            {p.name}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs sm:text-sm font-black text-white font-orbitron tabular-nums whitespace-nowrap">
                                                        {displayPrice}
                                                    </div>
                                                    <div className="text-[9px] text-slate-400 font-mono mt-1">
                                                        {p.description}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* 3-Way Payment Method Switcher: Stars | TON | GRAM */}
                                    <div
                                        className="grid grid-cols-3 gap-1 p-1 bg-black/50 rounded-xl border border-white/10 shadow-inner"
                                        role="radiogroup"
                                        aria-label="Спосіб оплати"
                                    >
                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={paymentMethod === 'STARS'}
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setPaymentMethod('STARS');
                                            }}
                                            disabled={isProcessing}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-[11px] font-black font-orbitron transition-all flex items-center justify-center gap-1 uppercase whitespace-nowrap ${
                                                paymentMethod === 'STARS'
                                                    ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-black shadow-lg'
                                                    : 'text-slate-400 hover:text-white'
                                            }`}
                                        >
                                            <StarIcon className="w-3.5 h-3.5 shrink-0" />
                                            <span>Stars</span>
                                        </button>

                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={paymentMethod === 'TON'}
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setPaymentMethod('TON');
                                            }}
                                            disabled={isProcessing}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-[11px] font-black font-orbitron transition-all flex items-center justify-center gap-1 uppercase whitespace-nowrap ${
                                                paymentMethod === 'TON'
                                                    ? 'bg-gradient-to-r from-brand-cyan to-blue-500 text-black shadow-lg'
                                                    : 'text-slate-400 hover:text-white'
                                            }`}
                                        >
                                            <span>💎</span>
                                            <span>TON</span>
                                        </button>

                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={paymentMethod === 'GRAM'}
                                            onClick={() => {
                                                triggerHaptic('selection');
                                                setPaymentMethod('GRAM');
                                            }}
                                            disabled={isProcessing}
                                            className={`min-h-[44px] px-2 py-2 rounded-lg text-[11px] font-black font-orbitron transition-all flex items-center justify-center gap-1 uppercase whitespace-nowrap ${
                                                paymentMethod === 'GRAM'
                                                    ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-black shadow-lg'
                                                    : 'text-slate-400 hover:text-white'
                                            }`}
                                        >
                                            <span>🪙</span>
                                            <span>GRAM</span>
                                        </button>
                                    </div>

                                    <div className="text-center text-[10px] text-slate-500 font-mono">
                                        Безкоштовний тариф <span className="text-slate-300 font-bold">BASIC</span> активний за замовчуванням
                                    </div>
                                </div>
                            )}

                            {/* Payment Summary Box */}
                            <div className="bg-black/60 rounded-2xl p-4 border border-white/10 space-y-2.5 font-mono text-xs">
                                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                    <span className="text-slate-400 uppercase tracking-wider text-[11px]">Спосіб оплати:</span>
                                    <span className="text-white font-bold text-[11px]">
                                        {paymentMethod === 'TON'
                                            ? '💎 TON Crypto (Mainnet)'
                                            : paymentMethod === 'GRAM'
                                            ? '🪙 GRAM Jetton (TEP-74)'
                                            : '⭐ Telegram Stars (XTR)'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                    <span className="text-slate-400 uppercase tracking-wider text-[11px]">Сума до сплати:</span>
                                    <span className="text-brand-cyan font-bold text-[12px] tabular-nums">{activeAmountLabel}</span>
                                </div>
                                {paymentMethod === 'GRAM' && (
                                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                        <span className="text-slate-400 uppercase tracking-wider text-[11px]">Контракт GRAM:</span>
                                        <span className="text-emerald-400 font-mono text-[10px]" title={paymentConfig.gramJettonMaster}>
                                            {paymentConfig.gramJettonMaster.slice(0, 6)}…{paymentConfig.gramJettonMaster.slice(-5)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                    <span className="text-slate-400 uppercase tracking-wider text-[11px]">Отримувач:</span>
                                    <span className="text-emerald-400 font-mono text-[10px] truncate max-w-[200px]">
                                        {paymentMethod === 'STARS'
                                            ? `@${paymentConfig.botUsername} (Telegram)`
                                            : 'Казначейство проєкту (On-Chain)'}
                                    </span>
                                </div>
                                {(paymentMethod === 'TON' || paymentMethod === 'GRAM') && (
                                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                                        <span className="text-slate-400 uppercase tracking-wider text-[11px]">Ваш гаманець:</span>
                                        <span className="text-white font-mono text-[10px]">
                                            {tonAddress ? `${tonAddress.slice(0, 6)}…${tonAddress.slice(-4)}` : '⚠️ Не підключено'}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-400 uppercase tracking-wider text-[11px]">Статус:</span>
                                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getStatusBadgeClass()}`}>
                                        {status}
                                    </span>
                                </div>
                                {orderId && (
                                    <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500">
                                        <span>Order ID:</span>
                                        <span className="text-slate-300 font-mono">{orderId}</span>
                                    </div>
                                )}
                                {chargeId && (
                                    <div className="flex justify-between items-center text-[10px] text-emerald-400">
                                        <span>TX / Charge ID:</span>
                                        <span className="font-mono">{chargeId}</span>
                                    </div>
                                )}
                            </div>

                            {/* Graceful Degradation Banner when Treasury is not configured on server */}
                            {status === 'BASIC' && isSelectedOnChainUnavailable && (
                                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 text-xs font-mono text-amber-200 space-y-2.5">
                                    <p>
                                        On-chain оплата ({paymentMethod}) тимчасово налаштовується на сервері. Скористайтесь
                                        миттєвою оплатою через Telegram Stars.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            triggerHaptic('selection');
                                            setPaymentMethod('STARS');
                                        }}
                                        className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-amber-400 text-black font-orbitron font-bold text-[11px] uppercase tracking-wider hover:bg-amber-300 transition-colors"
                                    >
                                        ⭐ Перейти на Telegram Stars
                                    </button>
                                </div>
                            )}

                            {statusMessage && (
                                <p className="text-center text-xs text-slate-300 font-mono animate-fade-in bg-white/5 py-2.5 px-3 rounded-xl border border-white/5">
                                    {statusMessage}
                                </p>
                            )}

                            {/* Features list */}
                            {(status === 'BASIC' || status === 'Invoice preparing...') && (
                                <div className="bg-white/[0.02] rounded-2xl p-4 border border-white/5">
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                                        Включено в підписку:
                                    </div>
                                    <ul className="space-y-1.5 text-xs text-slate-300">
                                        {(plans.find((p) => p.id === selectedPlan)?.features || []).map(
                                            (f: string, idx: number) => (
                                                <li key={idx} className="flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan shrink-0" />
                                                    <span>{f}</span>
                                                </li>
                                            )
                                        )}
                                    </ul>
                                </div>
                            )}

                            {/* Success Screen when PRO active */}
                            {status === 'PRO active' && (
                                <div className="py-6 text-center space-y-4">
                                    <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                                        <ShieldIcon className="w-8 h-8 text-emerald-400" />
                                    </div>
                                    <h3 className="text-lg font-black text-white font-orbitron uppercase">
                                        {selectedPlan} АКТИВОВАНО
                                    </h3>
                                    <p className="text-xs text-slate-400 font-mono">
                                        Оплату успішно підтверджено. Повний доступ активовано на 30 днів.
                                    </p>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="space-y-2 pt-1">
                                {status === 'BASIC' && paymentMethod === 'TON' && (
                                    <button
                                        type="button"
                                        onClick={handlePayWithTon}
                                        disabled={isProcessing || !paymentConfig.tonEnabled}
                                        aria-label="Pay with TON"
                                        className="w-full py-4 bg-gradient-to-r from-brand-cyan via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest shadow-[0_0_25px_rgba(0,240,255,0.35)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <span className="text-sm">💎</span>
                                        <span>
                                            {(tonWallet ? t('sub.pay_ton_btn') : t('sub.connect_and_pay_ton')).replace(
                                                '{amount}',
                                                getTonAmount(selectedPlan)
                                            )}
                                        </span>
                                    </button>
                                )}

                                {status === 'BASIC' && paymentMethod === 'GRAM' && (
                                    <button
                                        type="button"
                                        onClick={handlePayWithGram}
                                        disabled={isProcessing || !paymentConfig.gramEnabled}
                                        aria-label="Pay with GRAM Jetton"
                                        className="w-full py-4 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest shadow-[0_0_25px_rgba(16,185,129,0.3)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <span className="text-sm">🪙</span>
                                        <span>
                                            {tonWallet
                                                ? `Оплатити ${getGramAmount(selectedPlan)} GRAM`
                                                : `Підключити гаманець (${getGramAmount(selectedPlan)} GRAM)`}
                                        </span>
                                    </button>
                                )}

                                {status === 'BASIC' && paymentMethod === 'STARS' && (
                                    <button
                                        type="button"
                                        onClick={handlePayWithStars}
                                        disabled={isProcessing}
                                        aria-label="Pay with Telegram Stars"
                                        className="w-full py-4 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest shadow-[0_0_25px_rgba(234,179,8,0.3)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[48px]"
                                    >
                                        <StarIcon className="w-4 h-4 text-black" />
                                        <span>
                                            {t('sub.pay_stars_btn').replace('{amount}', String(getStarsAmount(selectedPlan)))}
                                        </span>
                                    </button>
                                )}

                                {status === 'Invoice preparing...' && (
                                    <button
                                        type="button"
                                        disabled
                                        aria-label="Invoice preparing"
                                        className="w-full py-4 bg-yellow-500/20 border border-yellow-500/40 text-yellow-300 font-bold font-orbitron text-xs rounded-2xl uppercase tracking-widest flex items-center justify-center gap-2 min-h-[48px] cursor-not-allowed"
                                    >
                                        <span className="w-4 h-4 border-2 border-yellow-300 border-t-transparent rounded-full animate-spin" />
                                        Підготовка рахунку...
                                    </button>
                                )}

                                {(status === 'Waiting for Telegram payment...' || status === 'Payment verification...') && (
                                    <>
                                        {(invoiceLink || botRedirectUrl) && (
                                            <a
                                                href={invoiceLink || botRedirectUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label="Open in Telegram"
                                                className="w-full py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest transition-all flex items-center justify-center gap-2 min-h-[44px] shadow-md"
                                            >
                                                <StarIcon className="w-4 h-4 text-black" />
                                                {botRedirectUrl && !invoiceLink ? 'Відкрити в Telegram-боті' : t('sub.open_tg')}
                                            </a>
                                        )}

                                        {orderId && (
                                            <button
                                                type="button"
                                                onClick={() => checkBackendStatus(orderId)}
                                                aria-label="View payment status"
                                                className="w-full py-3.5 bg-brand-cyan text-black font-bold font-orbitron text-xs rounded-2xl uppercase tracking-widest hover:bg-cyan-300 transition-all shadow-md min-h-[44px]"
                                            >
                                                {t('sub.check_status')}
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={handleCancelPayment}
                                            aria-label="Cancel"
                                            className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-400 font-semibold text-xs rounded-xl uppercase transition-colors min-h-[44px]"
                                        >
                                            {t('sub.cancel')}
                                        </button>
                                    </>
                                )}

                                {(status === 'Payment failed' || status === 'Payment canceled' || status === 'Payment pending') && (
                                    <>
                                        {botRedirectUrl && (
                                            <a
                                                href={botRedirectUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full py-3.5 bg-gradient-to-r from-yellow-500 to-amber-600 text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest transition-all flex items-center justify-center gap-2 min-h-[44px]"
                                            >
                                                <StarIcon className="w-4 h-4 text-black" />
                                                Перейти в Telegram-бот
                                            </a>
                                        )}
                                        <button
                                            type="button"
                                            onClick={handleRetryPayment}
                                            aria-label="Retry payment"
                                            className="w-full py-4 bg-gradient-to-r from-brand-cyan to-blue-500 text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest transition-all min-h-[48px]"
                                        >
                                            {t('sub.retry')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            aria-label="Cancel"
                                            className="w-full py-3 bg-white/5 text-slate-400 font-semibold text-xs rounded-xl uppercase transition-colors min-h-[44px]"
                                        >
                                            {t('sub.cancel')}
                                        </button>
                                    </>
                                )}

                                {status === 'PRO active' && (
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        aria-label="Закрити"
                                        className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black font-orbitron text-xs rounded-2xl uppercase tracking-widest transition-all min-h-[48px]"
                                    >
                                        {t('sub.back_btn')}
                                    </button>
                                )}
                            </div>

                            {/* Legal & Support Footer */}
                            <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-slate-500 font-mono">
                                <button
                                    type="button"
                                    onClick={() => {
                                        triggerHaptic('light');
                                        setShowLegal('terms');
                                    }}
                                    className="hover:text-slate-300 underline transition-colors"
                                >
                                    Умови (Terms)
                                </button>
                                <span>·</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        triggerHaptic('light');
                                        setShowLegal('privacy');
                                    }}
                                    className="hover:text-slate-300 underline transition-colors"
                                >
                                    Конфіденційність (Privacy)
                                </button>
                                <span>·</span>
                                <a
                                    href="https://t.me/storkcrypto"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => {
                                        triggerHaptic('light');
                                        const tg = (window as any).Telegram?.WebApp;
                                        if (tg?.openTelegramLink) {
                                            e.preventDefault();
                                            tg.openTelegramLink('https://t.me/storkcrypto');
                                        }
                                    }}
                                    className="hover:text-brand-cyan transition-colors"
                                >
                                    Підтримка @storkcrypto
                                </a>
                            </div>
                        </div>
                    </>
                )}
            </motion.section>
        </motion.div>
    );
};

export default SubscriptionModal;