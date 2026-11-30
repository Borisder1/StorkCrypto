import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { EnhancedSignalRecord, Language, TimeframeKey } from '../types';
import { fetchMicroLiquidity } from '../services/terminalIntelligenceService';
import { useStore } from '../store';
import { triggerHaptic } from '../utils/haptics';
import { useScrollLock } from '../utils/useScrollLock';

interface SignalDetailSheetProps {
    signal: EnhancedSignalRecord;
    onClose: () => void;
    onOpenReplay?: (symbol: string) => void;
}

const SHEET_COPY: Record<Language, Record<string, string>> = {
    uk: {
        tabPlan: 'План і MTF',
        tabRisk: 'Ризик-рушій',
        tabAi: 'AI-розбір',
        entryZone: 'Зона входу',
        stopInvalidation: 'Стоп / Інвалідація',
        targets: 'Цілі фіксації (TP1 / TP2 / TP3)',
        mtfTitle: 'Матриця тренду по таймфреймах',
        whyTitle: 'Фактори сигналу (прозорі входи)',
        microTitle: 'Мікро-ліквідність ф’ючерсів',
        funding: 'Funding',
        openInterest: 'Open Interest',
        liqBalance: 'Ліквідації L / S',
        auditTitle: 'Фіксація без перемальовування',
        barClose: 'Закриття свічки',
        visibleAt: 'Поява в стрічці',
        equity: 'Депозит ($)',
        riskPct: 'Ризик на угоду (%)',
        leverage: 'Кредитне плече',
        posSize: 'Розмір позиції',
        riskUsd: 'Макс. ризик ($)',
        stopDist: 'Дистанція стопу',
        liqEst: 'Орієнтовна ліквідація',
        openPaper: 'Відкрити Демо-угоду (TP2 / SL)',
        createAlert: 'Створити Price Alert',
        alertLimit: 'Ліміт алертів тарифу',
        alertCreated: 'Ціновий алерт збережено',
        alertLimitHit: 'Досягнуто ліміту алертів для поточного тарифу',
        openReplay: 'Перевірити в Replay',
        aiDisclaimer: 'AI є виключно пояснювальним шаром на основі знімка даних нижче і не виконує торгових дій.',
        factualInputs: 'Фактичні вхідні дані знімка',
        runAi: 'Згенерувати AI-розбір сигналу',
        aiLoading: 'Аналіз структури і ризику...',
        aiVerdictTitle: 'Пояснення AI (не є фінансовою порадою)',
        tradeOpened: 'Демо-позицію відкрито і синхронізовано з Портфелем',
        freshLive: 'LIVE',
        freshCache: 'SNAPSHOT',
    },
    en: {
        tabPlan: 'Plan & MTF',
        tabRisk: 'Risk Engine',
        tabAi: 'AI Read',
        entryZone: 'Entry Zone',
        stopInvalidation: 'Stop / Invalidation',
        targets: 'Take-Profit Ladder (TP1 / TP2 / TP3)',
        mtfTitle: 'Multi-Timeframe Trend Matrix',
        whyTitle: 'Explainable Signal Factors',
        microTitle: 'Futures Micro-Liquidity',
        funding: 'Funding',
        openInterest: 'Open Interest',
        liqBalance: 'Liquidations L / S',
        auditTitle: 'Non-Repainting Record',
        barClose: 'Bar Close',
        visibleAt: 'Visible At',
        equity: 'Account Equity ($)',
        riskPct: 'Risk per Trade (%)',
        leverage: 'Leverage',
        posSize: 'Position Size',
        riskUsd: 'Max Risk ($)',
        stopDist: 'Stop Distance',
        liqEst: 'Est. Liquidation',
        openPaper: 'Open Demo Trade (TP2 / SL)',
        createAlert: 'Set Price Alert',
        alertLimit: 'Plan Alert Quota',
        alertCreated: 'Price alert created',
        alertLimitHit: 'Alert quota reached for your current plan',
        openReplay: 'Verify in Replay',
        aiDisclaimer: 'AI is strictly an explanatory layer grounded in the snapshot inputs below and cannot execute trades.',
        factualInputs: 'Factual Snapshot Inputs',
        runAi: 'Run Instant AI Chart Read',
        aiLoading: 'Analyzing structure and risk...',
        aiVerdictTitle: 'AI Explanation (Informational Only)',
        tradeOpened: 'Demo position opened and synced to Portfolio',
        freshLive: 'LIVE',
        freshCache: 'SNAPSHOT',
    },
    pl: {
        tabPlan: 'Plan i MTF',
        tabRisk: 'Kalkulator Ryzyka',
        tabAi: 'Analiza AI',
        entryZone: 'Strefa wejścia',
        stopInvalidation: 'Stop / Unieważnienie',
        targets: 'Cele realizacji (TP1 / TP2 / TP3)',
        mtfTitle: 'Macierz trendu MTF',
        whyTitle: 'Czynniki sygnału',
        microTitle: 'Mikro-płynność futures',
        funding: 'Funding',
        openInterest: 'Open Interest',
        liqBalance: 'Likwidacje L / S',
        auditTitle: 'Rejestr bez przemalowywania',
        barClose: 'Zamknięcie świecy',
        visibleAt: 'Widoczny od',
        equity: 'Kapitał ($)',
        riskPct: 'Ryzyko na transakcję (%)',
        leverage: 'Dźwignia',
        posSize: 'Wielkość pozycji',
        riskUsd: 'Maks. ryzyko ($)',
        stopDist: 'Odległość SL',
        liqEst: 'Szac. likwidacja',
        openPaper: 'Otwórz transakcję Demo (TP2 / SL)',
        createAlert: 'Ustaw Price Alert',
        alertLimit: 'Limit alertów w planie',
        alertCreated: 'Alert cenowy zapisany',
        alertLimitHit: 'Osiągnięto limit alertów dla obecnego planu',
        openReplay: 'Sprawdź w Replay',
        aiDisclaimer: 'AI jest wyłącznie warstwą wyjaśniającą opartą na poniższych danych i nie składa zleceń.',
        factualInputs: 'Faktyczne dane wejściowe',
        runAi: 'Uruchom analizę AI sygnału',
        aiLoading: 'Analizuję strukturę i ryzyko...',
        aiVerdictTitle: 'Wyjaśnienie AI (nie stanowi porady)',
        tradeOpened: 'Pozycja demo otwarta i zsynchronizowana z Portfelem',
        freshLive: 'LIVE',
        freshCache: 'SNAPSHOT',
    },
    ru: {
        tabPlan: 'План и MTF',
        tabRisk: 'Риск-движок',
        tabAi: 'AI-разбор',
        entryZone: 'Зона входа',
        stopInvalidation: 'Стоп / Инвалидация',
        targets: 'Цели фиксации (TP1 / TP2 / TP3)',
        mtfTitle: 'Матрица тренда по таймфреймам',
        whyTitle: 'Факторы сигнала (прозрачные входы)',
        microTitle: 'Микро-ликвидность фьючерсов',
        funding: 'Funding',
        openInterest: 'Open Interest',
        liqBalance: 'Ликвидации L / S',
        auditTitle: 'Фиксация без перерисовки',
        barClose: 'Закрытие свечи',
        visibleAt: 'Появление в ленте',
        equity: 'Депозит ($)',
        riskPct: 'Риск на сделку (%)',
        leverage: 'Кредитное плечо',
        posSize: 'Размер позиции',
        riskUsd: 'Макс. риск ($)',
        stopDist: 'Дистанция стопа',
        liqEst: 'Ориентир. ликвидация',
        openPaper: 'Открыть Демо-сделку (TP2 / SL)',
        createAlert: 'Создать Price Alert',
        alertLimit: 'Лимит алертов тарифа',
        alertCreated: 'Ценовой алерт сохранён',
        alertLimitHit: 'Достигнут лимит алертов для текущего тарифа',
        openReplay: 'Проверить в Replay',
        aiDisclaimer: 'AI выступает исключительно как пояснительный слой по снимку данных ниже и не совершает сделок.',
        factualInputs: 'Фактические данные снимка',
        runAi: 'Сформировать AI-разбор сигнала',
        aiLoading: 'Анализ структуры и риска...',
        aiVerdictTitle: 'Пояснение AI (не инвестсовет)',
        tradeOpened: 'Демо-позиция открыта и синхронизирована с Портфелем',
        freshLive: 'LIVE',
        freshCache: 'SNAPSHOT',
    },
};

const formatPrice = (val: number): string => {
    if (!Number.isFinite(val)) return '0';
    if (val >= 1000) return val.toLocaleString(undefined, { maximumFractionDigits: 2 });
    if (val >= 1) return val.toFixed(2);
    return val.toFixed(4);
};

export const SignalDetailSheet: React.FC<SignalDetailSheetProps> = ({
    signal,
    onClose,
    onOpenReplay,
}) => {
    const { settings, userStats, alerts, addAlert, openPosition, showToast, hasProAccess } = useStore();
    const lang: Language = (settings?.language as string) === 'ua' ? 'uk' : settings?.language || 'uk';
    const copy = SHEET_COPY[lang] || SHEET_COPY.en;

    useScrollLock(true);

    const [activeTab, setActiveTab] = useState<'PLAN' | 'RISK' | 'AI'>('PLAN');
    const [liveMicro, setLiveMicro] = useState(signal.micro);
    const [equity, setEquity] = useState<number>(Math.max(100, Math.round(userStats?.demoBalance || 10000)));
    const [riskPct, setRiskPct] = useState<number>(1);
    const [leverage, setLeverage] = useState<number>(3);
    const [aiExplanation, setAiExplanation] = useState<string | null>(null);
    const [aiMeta, setAiMeta] = useState<{ generatedAt: string; model: string } | null>(null);
    const [aiLoading, setAiLoading] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    useEffect(() => {
        let mounted = true;
        fetchMicroLiquidity(signal.asset).then(data => {
            if (mounted) setLiveMicro(data);
        });
        return () => {
            mounted = false;
        };
    }, [signal.asset]);

    const isLong = signal.signal_type === 'LONG';
    const maxAlerts = hasProAccess() ? 25 : 5;
    const activeAlertsCount = (alerts || []).filter(a => a.active).length;

    // Position Sizing & Liquidation Engine
    const riskCalc = useMemo(() => {
        const safeEquity = Math.max(50, Number(equity) || 1000);
        const safeRiskPct = Math.min(10, Math.max(0.25, Number(riskPct) || 1));
        const safeLev = Math.min(20, Math.max(1, Number(leverage) || 1));
        const riskUsd = safeEquity * (safeRiskPct / 100);
        const stopDistRatio = Math.max(0.002, Math.abs(signal.entryPrice - signal.stopLoss) / Math.max(0.0001, signal.entryPrice));
        const notionalUsd = riskUsd / stopDistRatio;
        const marginRequired = Math.min(safeEquity, notionalUsd / safeLev);
        const cappedNotional = marginRequired * safeLev;
        const units = cappedNotional / Math.max(0.0001, signal.entryPrice);
        const liqPrice = isLong
            ? Math.max(0, signal.entryPrice * (1 - 0.92 / safeLev))
            : signal.entryPrice * (1 + 0.92 / safeLev);
        const tp1Profit = Math.abs(signal.tp1 - signal.entryPrice) * units;
        const tp2Profit = Math.abs(signal.tp2 - signal.entryPrice) * units;
        const tp3Profit = Math.abs(signal.tp3 - signal.entryPrice) * units;

        return {
            riskUsd,
            stopDistPct: stopDistRatio * 100,
            notionalUsd: cappedNotional,
            marginRequired,
            units,
            liqPrice,
            tp1Profit,
            tp2Profit,
            tp3Profit,
        };
    }, [equity, riskPct, leverage, signal, isLong]);

    const handleOpenDemoTrade = () => {
        triggerHaptic('heavy');
        const safeMargin = Math.max(25, Math.min(userStats?.demoBalance || 10000, Math.round(riskCalc.marginRequired)));
        openPosition(
            signal.asset,
            signal.signal_type,
            safeMargin,
            leverage,
            signal.entryPrice,
            signal.tp2,
            signal.stopLoss
        );
        showToast(`${copy.tradeOpened}: ${signal.asset} ${signal.signal_type}`);
        onClose();
    };

    const handleCreateAlert = () => {
        if (activeAlertsCount >= maxAlerts) {
            triggerHaptic('error');
            showToast(`${copy.alertLimitHit} (${activeAlertsCount}/${maxAlerts})`);
            return;
        }
        triggerHaptic('success');
        addAlert({
            id: `alert_${Date.now()}`,
            asset: signal.asset,
            targetPrice: signal.tp1,
            condition: isLong ? 'ABOVE' : 'BELOW',
            active: true,
            createdAt: new Date().toISOString(),
        });
        showToast(`${copy.alertCreated}: ${signal.asset} @ $${formatPrice(signal.tp1)}`);
    };

    const handleRunAIRead = async () => {
        if (aiLoading) return;
        triggerHaptic('medium');
        setAiLoading(true);
        const snapshotSummary = `${signal.asset} ${signal.signal_type} (${signal.timeframe}), Entry $${formatPrice(signal.entryPrice)}, SL $${formatPrice(signal.stopLoss)}, TP1 $${formatPrice(signal.tp1)}, TP2 $${formatPrice(signal.tp2)}, TP3 $${formatPrice(signal.tp3)}, Funding ${liveMicro.fundingRate}%, Volatility ${signal.factors.volatilityRegime}.`;

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [
                        {
                            role: 'system',
                            content: `You are StorkCrypto analytical explainer. Language: ${lang}. Respond in 3 concise sentences covering: (1) trigger validation, (2) invalidation risk, (3) partial take-profit management at TP1/TP2. Never promise profit or execute trades.`,
                        },
                        { role: 'user', content: `Explain this signal snapshot: ${snapshotSummary}` },
                    ],
                    temperature: 0.25,
                }),
            });
            if (res.ok) {
                const data = await res.json();
                const text = data.reply || data.content || data.choices?.[0]?.message?.content;
                if (text) {
                    setAiExplanation(text);
                    setAiMeta({ generatedAt: new Date().toLocaleTimeString(), model: 'stork-neural-ai' });
                    setAiLoading(false);
                    return;
                }
            }
        } catch {
            // Fall back to deterministic grounded explanation below
        }

        const groundedFallback: Record<Language, string> = {
            uk: `Сценарій ${signal.asset} ${signal.signal_type} спирається на вирівнювання тренду (${signal.factors.trendState}) та ${signal.factors.liquidityNote}. Ключова інвалідація проходить на $${formatPrice(signal.invalidation)} — закриття свічки за цим рівнем скасовує ідею. Рекомендоване керування ризиком: зафіксувати 40% позиції на TP1 ($${formatPrice(signal.tp1)}) і перенести стоп у беззбиток.`,
            en: `${signal.asset} ${signal.signal_type} aligns with ${signal.factors.trendState} and ${signal.factors.liquidityNote}. Structural invalidation sits at $${formatPrice(signal.invalidation)}; a candle close beyond cancels the thesis. Standard management: scale out 40% at TP1 ($${formatPrice(signal.tp1)}) and trail stop to breakeven.`,
            pl: `Scenariusz ${signal.asset} ${signal.signal_type} opiera się na ${signal.factors.trendState}. Poziom unieważnienia to $${formatPrice(signal.invalidation)}. Zarządzanie ryzykiem: realizacja 40% na TP1 ($${formatPrice(signal.tp1)}) i przesunięcie SL na punkt wejścia.`,
            ru: `Сценарий ${signal.asset} ${signal.signal_type} опирается на ${signal.factors.trendState}. Ключевая инвалидация — $${formatPrice(signal.invalidation)}, закрытие свечи за уровнем отменяет идею. Управление позицией: фиксация 40% на TP1 ($${formatPrice(signal.tp1)}) и перевод стопа в безубыток.`,
        };
        setAiExplanation(groundedFallback[lang]);
        setAiMeta({ generatedAt: new Date().toLocaleTimeString(), model: 'stork-structured-explainer' });
        setAiLoading(false);
    };

    const microAgeSec = Math.max(1, Math.floor((Date.now() - liveMicro.fetchedAt) / 1000));
    const tfOrder: TimeframeKey[] = ['5m', '15m', '1h', '4h', '1d'];

    return (
        <div className="fixed inset-0 z-modal flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4">
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
            <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="signal-detail-title"
                initial={{ y: '100%', opacity: 0.6 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0.6 }}
                transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                className="relative z-elevated w-full max-w-lg bg-[#050b14] border border-white/15 rounded-t-3xl sm:rounded-3xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl"
            >
                {/* Grab Handle on Mobile */}
                <div className="sm:hidden flex justify-center pt-2.5 pb-1">
                    <div className="w-10 h-1 rounded-full bg-white/20" />
                </div>

                {/* Header */}
                <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-black/40">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 id="signal-detail-title" className="font-orbitron font-black text-base text-white truncate">
                                {signal.asset} · {signal.signal_type}
                            </h2>
                            <span className={`text-xs font-mono font-black ${isLong ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {signal.status}
                            </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums truncate">
                            {signal.signal_id} · TF {signal.timeframe} · {signal.algorithm_version}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close signal details"
                        className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center"
                    >
                        ✕
                    </button>
                </div>

                {/* Segmented Tabs */}
                <div className="px-4 pt-3 pb-2 bg-black/25 border-b border-white/5">
                    <div className="grid grid-cols-3 gap-1 p-1 bg-black/50 border border-white/10 rounded-xl" role="tablist">
                        {(
                            [
                                { id: 'PLAN', label: copy.tabPlan },
                                { id: 'RISK', label: copy.tabRisk },
                                { id: 'AI', label: copy.tabAi },
                            ] as const
                        ).map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.id}
                                onClick={() => { triggerHaptic('selection'); setActiveTab(tab.id); }}
                                className={`min-h-[40px] rounded-lg text-[11px] font-orbitron font-bold transition-colors whitespace-nowrap ${
                                    activeTab === tab.id
                                        ? 'bg-brand-cyan text-black'
                                        : 'text-slate-400 hover:text-white'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 overscroll-contain">
                    {activeTab === 'PLAN' && (
                        <>
                            {/* Entry & Stop */}
                            <div className="grid grid-cols-2 gap-2.5">
                                <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3">
                                    <p className="text-[10px] font-mono text-slate-400">{copy.entryZone}</p>
                                    <p className="text-sm font-mono font-black text-white tabular-nums mt-1">
                                        ${formatPrice(signal.entryPrice)}
                                    </p>
                                    <p className="text-[10px] font-mono text-slate-500 tabular-nums mt-0.5">
                                        {signal.entry_zone}
                                    </p>
                                </div>
                                <div className="bg-rose-500/5 border border-rose-500/25 rounded-2xl p-3">
                                    <p className="text-[10px] font-mono text-rose-300">{copy.stopInvalidation}</p>
                                    <p className="text-sm font-mono font-black text-rose-400 tabular-nums mt-1">
                                        ${formatPrice(signal.stopLoss)}
                                    </p>
                                    <p className="text-[10px] font-mono text-slate-400 tabular-nums mt-0.5">
                                        Inv: ${formatPrice(signal.invalidation)} (-1.0R)
                                    </p>
                                </div>
                            </div>

                            {/* TP1 / TP2 / TP3 Ladder */}
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 space-y-2.5">
                                <p className="text-[11px] font-orbitron font-bold text-white">{copy.targets}</p>
                                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                                    {[
                                        { label: 'TP1', price: signal.tp1, r: '+1.2R' },
                                        { label: 'TP2', price: signal.tp2, r: '+2.2R' },
                                        { label: 'TP3', price: signal.tp3, r: '+3.4R' },
                                    ].map(tp => (
                                        <div key={tp.label} className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5 text-center">
                                            <p className="text-[10px] text-emerald-300 font-bold">{tp.label} · {tp.r}</p>
                                            <p className="text-xs font-black text-white mt-1">${formatPrice(tp.price)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Multi-Timeframe Trend Matrix */}
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">
                                <p className="text-[11px] font-orbitron font-bold text-white mb-2.5">{copy.mtfTitle}</p>
                                <div className="grid grid-cols-5 gap-1.5 font-mono text-center">
                                    {tfOrder.map(tf => {
                                        const dir = signal.mtfMatrix[tf];
                                        const color =
                                            dir === 'UP'
                                                ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                                                : dir === 'DOWN'
                                                ? 'text-rose-400 border-rose-500/30 bg-rose-500/10'
                                                : 'text-slate-300 border-white/10 bg-white/5';
                                        return (
                                            <div key={tf} className={`rounded-xl py-2 border ${color}`}>
                                                <p className="text-[10px] font-bold">{tf}</p>
                                                <p className="text-xs font-black mt-0.5">
                                                    {dir === 'UP' ? '↑' : dir === 'DOWN' ? '↓' : '→'}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Explainable Signal Factors */}
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 space-y-2">
                                <p className="text-[11px] font-orbitron font-bold text-white">{copy.whyTitle}</p>
                                <p className="text-xs text-slate-300 leading-relaxed">{signal.technical_summary}</p>
                                <div className="text-[11px] font-mono text-slate-400 space-y-1 pt-1 border-t border-white/5">
                                    <p>• Trend: <span className="text-slate-200">{signal.factors.trendState}</span></p>
                                    <p>• Volatility: <span className="text-slate-200">{signal.factors.volatilityRegime}</span></p>
                                    <p>• Liquidity: <span className="text-slate-200">{signal.factors.liquidityNote}</span></p>
                                </div>
                            </div>

                            {/* Micro-Liquidity Strip with Freshness */}
                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-orbitron font-bold text-white">{copy.microTitle}</p>
                                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                                        {liveMicro.isLive ? copy.freshLive : copy.freshCache} · {liveMicro.provider} · {microAgeSec}s
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
                                    <div className="bg-black/40 rounded-xl p-2.5 border border-white/5">
                                        <p className="text-[9px] text-slate-400">{copy.funding}</p>
                                        <p className={`font-bold mt-0.5 ${liveMicro.fundingRate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                            {liveMicro.fundingRate >= 0 ? '+' : ''}{liveMicro.fundingRate.toFixed(4)}%
                                        </p>
                                    </div>
                                    <div className="bg-black/40 rounded-xl p-2.5 border border-white/5">
                                        <p className="text-[9px] text-slate-400">{copy.openInterest}</p>
                                        <p className="font-bold text-white mt-0.5">
                                            {liveMicro.openInterestUsd > 0 ? `$${(liveMicro.openInterestUsd / 1_000_000).toFixed(1)}M` : 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-black/40 rounded-xl p-2.5 border border-white/5">
                                        <p className="text-[9px] text-slate-400">{copy.liqBalance}</p>
                                        <p className="font-bold text-brand-cyan mt-0.5">
                                            {liveMicro.longLiqPct}% / {liveMicro.shortLiqPct}%
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Non-Repainting Audit Metadata */}
                            <div className="text-[10px] font-mono text-slate-400 bg-black/40 border border-white/5 rounded-2xl p-3 space-y-1 tabular-nums">
                                <p className="text-slate-300 font-bold">{copy.auditTitle}</p>
                                <p>{copy.barClose}: {new Date(signal.bar_close_at).toLocaleString()}</p>
                                <p>{copy.visibleAt}: {new Date(signal.visible_at).toLocaleString()} · {signal.algorithm_version}</p>
                            </div>
                        </>
                    )}

                    {activeTab === 'RISK' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <label className="block">
                                    <span className="text-[10px] font-mono text-slate-400">{copy.equity}</span>
                                    <input
                                        type="number"
                                        min={50}
                                        step={100}
                                        value={equity}
                                        onChange={e => setEquity(Math.max(50, Number(e.target.value)))}
                                        className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white tabular-nums focus:border-brand-cyan outline-none"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-[10px] font-mono text-slate-400">{copy.riskPct}</span>
                                    <input
                                        type="number"
                                        min={0.25}
                                        max={10}
                                        step={0.25}
                                        value={riskPct}
                                        onChange={e => setRiskPct(Math.min(10, Math.max(0.25, Number(e.target.value))))}
                                        className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-black/60 border border-white/15 text-sm font-mono font-bold text-white tabular-nums focus:border-brand-cyan outline-none"
                                    />
                                </label>
                            </div>

                            {/* Quick Risk Presets */}
                            <div className="flex gap-2">
                                {[0.5, 1, 2, 3].map(pct => (
                                    <button
                                        key={pct}
                                        type="button"
                                        onClick={() => { triggerHaptic('selection'); setRiskPct(pct); }}
                                        className={`flex-1 min-h-[40px] rounded-xl text-xs font-mono font-bold border transition-colors ${
                                            riskPct === pct
                                                ? 'bg-brand-cyan text-black border-brand-cyan'
                                                : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
                                        }`}
                                    >
                                        {pct}%
                                    </button>
                                ))}
                            </div>

                            {/* Leverage Selector */}
                            <div>
                                <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1.5">
                                    <span>{copy.leverage}</span>
                                    <span className="text-brand-cyan font-bold tabular-nums">{leverage}×</span>
                                </div>
                                <div className="grid grid-cols-5 gap-1.5">
                                    {[1, 2, 3, 5, 10].map(lev => (
                                        <button
                                            key={lev}
                                            type="button"
                                            onClick={() => { triggerHaptic('selection'); setLeverage(lev); }}
                                            className={`min-h-[40px] rounded-xl text-xs font-mono font-bold border transition-colors ${
                                                leverage === lev
                                                    ? 'bg-brand-purple text-white border-brand-purple'
                                                    : 'bg-white/5 text-slate-300 border-white/10'
                                            }`}
                                        >
                                            {lev}×
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Calculated Risk Output Grid */}
                            <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
                                <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3">
                                    <p className="text-[10px] text-slate-400">{copy.posSize}</p>
                                    <p className="text-base font-black text-white mt-0.5">${riskCalc.notionalUsd.toFixed(0)}</p>
                                    <p className="text-[10px] text-slate-400">{riskCalc.units.toFixed(4)} {signal.asset}</p>
                                </div>
                                <div className="bg-rose-500/10 border border-rose-500/25 rounded-2xl p-3">
                                    <p className="text-[10px] text-rose-300">{copy.riskUsd}</p>
                                    <p className="text-base font-black text-rose-400 mt-0.5">-${riskCalc.riskUsd.toFixed(2)}</p>
                                    <p className="text-[10px] text-slate-400">{copy.stopDist}: {riskCalc.stopDistPct.toFixed(2)}%</p>
                                </div>
                                <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-3">
                                    <p className="text-[10px] text-slate-400">{copy.liqEst}</p>
                                    <p className="text-sm font-black text-amber-300 mt-0.5">${formatPrice(riskCalc.liqPrice)}</p>
                                </div>
                                <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-3">
                                    <p className="text-[10px] text-emerald-300">TP1 / TP2 / TP3</p>
                                    <p className="text-xs font-black text-emerald-400 mt-1">
                                        +${riskCalc.tp1Profit.toFixed(0)} / +${riskCalc.tp2Profit.toFixed(0)} / +${riskCalc.tp3Profit.toFixed(0)}
                                    </p>
                                </div>
                            </div>

                            {/* Alert Quota Disclosure (from Audit UX rule: show BEFORE creating alert) */}
                            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5">
                                <span>{copy.alertLimit}</span>
                                <span className="text-white font-bold tabular-nums">{activeAlertsCount} / {maxAlerts}</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleOpenDemoTrade}
                                    className="min-h-[48px] px-4 rounded-2xl bg-brand-cyan hover:bg-white text-black font-orbitron font-black text-xs transition-colors active:scale-[0.98]"
                                >
                                    {copy.openPaper}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCreateAlert}
                                    className="min-h-[48px] px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-orbitron font-bold text-xs transition-colors active:scale-[0.98]"
                                >
                                    {copy.createAlert}
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'AI' && (
                        <div className="space-y-4">
                            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                                {copy.aiDisclaimer}
                            </div>

                            {/* Separated Factual Inputs Box */}
                            <div className="bg-black/45 border border-white/10 rounded-2xl p-3.5 space-y-1.5 font-mono text-[11px] tabular-nums">
                                <p className="text-slate-300 font-bold">{copy.factualInputs}</p>
                                <p className="text-slate-400">
                                    {signal.asset} {signal.signal_type} · Entry ${formatPrice(signal.entryPrice)} · SL ${formatPrice(signal.stopLoss)} · TP1 ${formatPrice(signal.tp1)}
                                </p>
                                <p className="text-slate-400">
                                    Funding {liveMicro.fundingRate}% · {liveMicro.provider} · {signal.algorithm_version}
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={aiLoading}
                                onClick={handleRunAIRead}
                                className="w-full min-h-[48px] rounded-2xl bg-brand-purple hover:bg-brand-purple/90 disabled:opacity-60 text-white font-orbitron font-black text-xs transition-colors"
                            >
                                {aiLoading ? copy.aiLoading : copy.runAi}
                            </button>

                            {aiExplanation && (
                                <div className="bg-brand-purple/10 border border-brand-purple/35 rounded-2xl p-4 space-y-2">
                                    <div className="flex items-center justify-between text-[10px] font-mono text-brand-purple">
                                        <span className="font-bold">{copy.aiVerdictTitle}</span>
                                        {aiMeta && <span>{aiMeta.model} · {aiMeta.generatedAt}</span>}
                                    </div>
                                    <p className="text-xs text-slate-200 leading-relaxed">{aiExplanation}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Quick Action */}
                {onOpenReplay && (
                    <div className="p-3.5 border-t border-white/10 bg-black/40 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                triggerHaptic('light');
                                onOpenReplay(signal.asset);
                                onClose();
                            }}
                            className="w-full min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-orbitron font-bold text-brand-cyan transition-colors"
                        >
                            {copy.openReplay} ({signal.asset})
                        </button>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default SignalDetailSheet;
