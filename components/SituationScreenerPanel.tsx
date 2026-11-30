import React, { useMemo, useState } from 'react';
import {
    Language,
    MarketCategory,
    MarketSituationSetup,
    ScreenerSetupKey,
    TimeframeKey,
} from '../types';
import { SCREENER_PATTERNS } from '../services/terminalIntelligenceService';
import { useStore } from '../store';
import { triggerHaptic } from '../utils/haptics';

interface SituationScreenerPanelProps {
    language: Language;
    setups: MarketSituationSetup[];
    onSelectSymbol: (symbol: string, price: number) => void;
}

const SCR_COPY: Record<Language, Record<string, string>> = {
    uk: {
        warning: 'Скрінер шукає ринкові ситуації в реальному часі — це інструмент відбору сетапів, а не автоматичний торговий сигнал.',
        smartMoney: 'Smart Money (6 ситуацій)',
        technical: 'Технічний аналіз (6 ситуацій)',
        allMarkets: 'Усі ринки',
        crypto: 'Крипта',
        metalsFx: 'Золото & DXY',
        indices: 'S&P 500',
        allTf: 'Усі TF',
        methodology: 'Формальна методологія детекції',
        matchesTitle: 'Знайдені сетапи зараз',
        emptyMatches: 'За вибраним фільтром ситуацій не знайдено. Змініть таймфрейм або ринок.',
        alertBtn: 'Алерт',
        alertSaved: 'Алерт на ситуацію активовано',
        quotaLabel: 'Ліміт алертів',
    },
    en: {
        warning: 'Situation Screener scans developing setups across markets — it is a discovery tool, not an automatic trading signal.',
        smartMoney: 'Smart Money (6 setups)',
        technical: 'Technical Analysis (6 setups)',
        allMarkets: 'All Markets',
        crypto: 'Crypto',
        metalsFx: 'Gold & DXY',
        indices: 'S&P 500',
        allTf: 'All TFs',
        methodology: 'Formal Detection Methodology',
        matchesTitle: 'Live Matching Setups',
        emptyMatches: 'No matching setups for this filter. Try another timeframe or market.',
        alertBtn: 'Alert',
        alertSaved: 'Situation alert enabled',
        quotaLabel: 'Alert quota',
    },
    pl: {
        warning: 'Screener wykrywa bieżące sytuacje techniczne — to narzędzie wyszukiwania setupów, a nie automatyczny sygnał.',
        smartMoney: 'Smart Money (6 setupów)',
        technical: 'Analiza techniczna (6 setupów)',
        allMarkets: 'Wszystkie',
        crypto: 'Krypto',
        metalsFx: 'Złoto i DXY',
        indices: 'S&P 500',
        allTf: 'Wszystkie TF',
        methodology: 'Formalna metodologia detekcji',
        matchesTitle: 'Dopasowane setupy',
        emptyMatches: 'Brak wyników dla wybranego filtra. Zmień rynek lub interwał.',
        alertBtn: 'Alert',
        alertSaved: 'Alert sytuacji zapisany',
        quotaLabel: 'Limit alertów',
    },
    ru: {
        warning: 'Скринер ищет формирующиеся ситуации на рынке — это поисковый инструмент, а не автоматический торговый сигнал.',
        smartMoney: 'Smart Money (6 ситуаций)',
        technical: 'Технический анализ (6 ситуаций)',
        allMarkets: 'Все рынки',
        crypto: 'Крипта',
        metalsFx: 'Золото и DXY',
        indices: 'S&P 500',
        allTf: 'Все TF',
        methodology: 'Формальная методология детекции',
        matchesTitle: 'Найденные сетапы сейчас',
        emptyMatches: 'По выбранному фильтру ситуаций нет. Попробуйте другой таймфрейм или рынок.',
        alertBtn: 'Алерт',
        alertSaved: 'Алерт на ситуацию включён',
        quotaLabel: 'Лимит алертов',
    },
};

const MiniPatternIcon: React.FC<{ patternKey: ScreenerSetupKey }> = ({ patternKey }) => {
    const isSMC = ['FVG_ENTRY', 'IFVG', 'LIQUIDITY_SWEEP', 'BOS_CHOCH', 'ORDER_BLOCK', 'EQUAL_HL'].includes(patternKey);
    const stroke = isSMC ? '#00F0FF' : '#A855F7';
    return (
        <svg viewBox="0 0 64 28" className="w-14 h-7 shrink-0" aria-hidden="true">
            <rect x="0" y="0" width="64" height="28" rx="6" fill="rgba(255,255,255,0.03)" />
            {patternKey === 'FVG_ENTRY' || patternKey === 'IFVG' ? (
                <>
                    <rect x="18" y="9" width="38" height="9" fill={stroke} fillOpacity="0.18" />
                    <line x1="12" y1="22" x2="12" y2="14" stroke="#00FF9D" strokeWidth="2.5" />
                    <line x1="24" y1="18" x2="24" y2="6" stroke="#00FF9D" strokeWidth="2.5" />
                    <line x1="38" y1="8" x2="38" y2="15" stroke="#FF0055" strokeWidth="2.5" />
                    <line x1="50" y1="13" x2="50" y2="5" stroke="#00FF9D" strokeWidth="2.5" />
                </>
            ) : patternKey === 'LIQUIDITY_SWEEP' || patternKey === 'EQUAL_HL' ? (
                <>
                    <line x1="6" y1="9" x2="58" y2="9" stroke="#FBBF24" strokeWidth="1" strokeDasharray="3 2" />
                    <path d="M10 21 L22 10 L32 18 L42 10 L50 5 L56 19" fill="none" stroke={stroke} strokeWidth="1.8" />
                </>
            ) : patternKey === 'VOLATILITY_SQUEEZE' ? (
                <>
                    <path d="M6 6 Q32 12 58 12" fill="none" stroke={stroke} strokeWidth="1.4" />
                    <path d="M6 22 Q32 16 58 16" fill="none" stroke={stroke} strokeWidth="1.4" />
                    <line x1="16" y1="10" x2="16" y2="18" stroke="#00FF9D" strokeWidth="2" />
                    <line x1="32" y1="12" x2="32" y2="16" stroke="#FF0055" strokeWidth="2" />
                    <line x1="48" y1="13" x2="48" y2="15" stroke="#00FF9D" strokeWidth="2" />
                </>
            ) : (
                <>
                    <path d="M6 22 L18 15 L28 19 L40 9 L50 13 L58 6" fill="none" stroke={stroke} strokeWidth="1.8" />
                    <line x1="8" y1="15" x2="56" y2="15" stroke="#FBBF24" strokeWidth="1" strokeDasharray="2 2" />
                </>
            )}
        </svg>
    );
};

export const SituationScreenerPanel: React.FC<SituationScreenerPanelProps> = ({
    language,
    setups,
    onSelectSymbol,
}) => {
    const lang: Language = (language as string) === 'ua' ? 'uk' : language || 'uk';
    const copy = SCR_COPY[lang] || SCR_COPY.en;
    const { alerts, addAlert, hasProAccess, showToast } = useStore();

    const [selectedPattern, setSelectedPattern] = useState<ScreenerSetupKey>('FVG_ENTRY');
    const [marketFilter, setMarketFilter] = useState<'ALL' | MarketCategory>('ALL');
    const [tfFilter, setTfFilter] = useState<'ALL' | TimeframeKey>('ALL');

    const activePatternDef = useMemo(
        () => SCREENER_PATTERNS.find(p => p.key === selectedPattern) || SCREENER_PATTERNS[0],
        [selectedPattern]
    );

    const matchingSetups = useMemo(() => {
        return setups.filter(item => {
            if (item.patternKey !== selectedPattern) return false;
            if (marketFilter !== 'ALL' && item.marketCategory !== marketFilter) return false;
            if (tfFilter !== 'ALL' && item.timeframe !== tfFilter) return false;
            return true;
        });
    }, [setups, selectedPattern, marketFilter, tfFilter]);

    const maxAlerts = hasProAccess() ? 25 : 5;
    const activeAlertsCount = (alerts || []).filter(a => a.active).length;

    const handleAlertSetup = (setup: MarketSituationSetup) => {
        if (activeAlertsCount >= maxAlerts) {
            triggerHaptic('error');
            showToast(`${copy.quotaLabel}: ${activeAlertsCount}/${maxAlerts}`);
            return;
        }
        triggerHaptic('success');
        addAlert({
            id: `scr_alert_${Date.now()}`,
            asset: setup.symbol,
            targetPrice: setup.price,
            condition: setup.bias === 'BEARISH' ? 'BELOW' : 'ABOVE',
            active: true,
            createdAt: new Date().toISOString(),
        });
        showToast(`${copy.alertSaved}: ${setup.symbol} (${setup.timeframe})`);
    };

    const smcPatterns = SCREENER_PATTERNS.filter(p => p.group === 'SMART_MONEY');
    const taPatterns = SCREENER_PATTERNS.filter(p => p.group === 'TECHNICAL');

    return (
        <div className="space-y-4">
            {/* Explicit Non-Signal Discovery Warning */}
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-relaxed">
                {copy.warning}
            </div>

            {/* Market & Timeframe Filters */}
            <div className="space-y-2">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {(
                        [
                            { id: 'ALL', label: copy.allMarkets },
                            { id: 'CRYPTO', label: copy.crypto },
                            { id: 'METALS_FX', label: copy.metalsFx },
                            { id: 'INDICES', label: copy.indices },
                        ] as const
                    ).map(m => (
                        <button
                            key={m.id}
                            type="button"
                            aria-pressed={marketFilter === m.id}
                            onClick={() => { triggerHaptic('selection'); setMarketFilter(m.id); }}
                            className={`min-h-[40px] px-3 rounded-xl text-[11px] font-mono font-bold whitespace-nowrap border transition-colors ${
                                marketFilter === m.id
                                    ? 'bg-brand-cyan text-black border-brand-cyan'
                                    : 'bg-black/45 text-slate-300 border-white/10 hover:text-white'
                            }`}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {(['ALL', '5m', '15m', '1h', '4h', '1d'] as const).map(tf => (
                        <button
                            key={tf}
                            type="button"
                            aria-pressed={tfFilter === tf}
                            onClick={() => { triggerHaptic('selection'); setTfFilter(tf); }}
                            className={`min-h-[38px] px-3 rounded-xl text-[10px] font-mono font-bold whitespace-nowrap border transition-colors ${
                                tfFilter === tf
                                    ? 'bg-brand-purple text-white border-brand-purple'
                                    : 'bg-black/45 text-slate-400 border-white/10 hover:text-white'
                            }`}
                        >
                            {tf === 'ALL' ? copy.allTf : tf}
                        </button>
                    ))}
                </div>
            </div>

            {/* Smart Money Grid */}
            <div className="space-y-2">
                <h3 className="text-xs font-orbitron font-bold text-brand-cyan">{copy.smartMoney}</h3>
                <div className="grid grid-cols-2 gap-2">
                    {smcPatterns.map(pat => {
                        const isSelected = selectedPattern === pat.key;
                        return (
                            <button
                                key={pat.key}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => { triggerHaptic('selection'); setSelectedPattern(pat.key); }}
                                className={`min-h-[76px] p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                                    isSelected
                                        ? 'bg-brand-cyan/15 border-brand-cyan text-white'
                                        : 'bg-[#0a1122]/80 border-white/10 text-slate-300 hover:border-white/25'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[11px] font-orbitron font-bold leading-tight">
                                        {pat.title[lang]}
                                    </span>
                                    <MiniPatternIcon patternKey={pat.key} />
                                </div>
                                <p className="text-[10px] text-slate-400 line-clamp-2">{pat.shortDesc[lang]}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Technical Analysis Grid */}
            <div className="space-y-2">
                <h3 className="text-xs font-orbitron font-bold text-brand-purple">{copy.technical}</h3>
                <div className="grid grid-cols-2 gap-2">
                    {taPatterns.map(pat => {
                        const isSelected = selectedPattern === pat.key;
                        return (
                            <button
                                key={pat.key}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => { triggerHaptic('selection'); setSelectedPattern(pat.key); }}
                                className={`min-h-[76px] p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                                    isSelected
                                        ? 'bg-brand-purple/20 border-brand-purple text-white'
                                        : 'bg-[#0a1122]/80 border-white/10 text-slate-300 hover:border-white/25'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[11px] font-orbitron font-bold leading-tight">
                                        {pat.title[lang]}
                                    </span>
                                    <MiniPatternIcon patternKey={pat.key} />
                                </div>
                                <p className="text-[10px] text-slate-400 line-clamp-2">{pat.shortDesc[lang]}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Formal Methodology Card (Addresses Audit Weakness #8) */}
            <div className="bg-black/45 border border-white/10 rounded-2xl p-3.5 space-y-1">
                <p className="text-[10px] font-mono text-brand-cyan font-bold">
                    {copy.methodology} · {activePatternDef.title[lang]}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                    {activePatternDef.methodology[lang]}
                </p>
            </div>

            {/* Matching Assets List */}
            <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                    <h3 className="font-orbitron font-bold text-white">
                        {copy.matchesTitle} ({matchingSetups.length})
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {copy.quotaLabel}: {activeAlertsCount}/{maxAlerts}
                    </span>
                </div>

                {matchingSetups.length === 0 ? (
                    <div className="p-6 text-center bg-black/35 border border-white/10 rounded-2xl text-xs text-slate-400">
                        {copy.emptyMatches}
                    </div>
                ) : (
                    matchingSetups.map(setup => (
                        <div
                            key={setup.id}
                            className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    triggerHaptic('light');
                                    onSelectSymbol(setup.symbol, setup.price);
                                }}
                                className="min-h-[44px] text-left flex-1 min-w-0"
                            >
                                <div className="flex items-center gap-2 text-xs font-orbitron font-black text-white">
                                    <span>{setup.symbol}</span>
                                    <span className={`text-[10px] font-mono ${setup.bias === 'BULLISH' ? 'text-emerald-400' : setup.bias === 'BEARISH' ? 'text-rose-400' : 'text-amber-300'}`}>
                                        {setup.bias}
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-400">· {setup.timeframe}</span>
                                </div>
                                <p className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5 truncate">
                                    Zone: {setup.zoneLabel} · Score {setup.strength}%
                                </p>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleAlertSetup(setup)}
                                className="min-h-[44px] px-3.5 rounded-xl bg-white/5 hover:bg-brand-cyan/20 border border-white/15 hover:border-brand-cyan text-xs font-mono font-bold text-brand-cyan shrink-0 transition-colors"
                            >
                                {copy.alertBtn}
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default SituationScreenerPanel;
