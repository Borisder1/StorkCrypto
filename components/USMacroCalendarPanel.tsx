import React, { useEffect, useMemo, useState } from 'react';
import { Language, MacroEconomicEvent } from '../types';
import {
    MacroProxyQuote,
    fetchMacroProxyQuotes,
    formatCountdown,
    formatLocalEventTime,
    getUSMacroEvents,
    getUserTimezone,
} from '../services/terminalIntelligenceService';
import { triggerHaptic } from '../utils/haptics';

interface USMacroCalendarPanelProps {
    language: Language;
    compact?: boolean;
    onSelectProxy?: (symbol: 'XAU' | 'DXY' | 'SPX', price: number, change: number) => void;
}

const UI_TEXT: Record<Language, Record<string, string>> = {
    uk: {
        title: 'Макро США та Глобальні Проксі',
        highImpactOnly: 'Лише High-Impact',
        allEvents: 'Усі події',
        nextRelease: 'Наступний High-Impact реліз США',
        prev: 'Поперед.',
        forecast: 'Прогноз',
        actual: 'Факт',
        pending: 'Очікується',
        tzLabel: 'Локальний час',
        contextNote: 'Макродані — контекст ризику, не автоматичний сигнал входу. Фактичні значення з’являються лише після публікації.',
        live: 'LIVE',
        ref: 'ОРІЄНТИР',
        updated: 'Оновлено',
        secAgo: 'с тому',
        revised: 'Переглянуто',
    },
    en: {
        title: 'US Macro Calendar & Global Proxies',
        highImpactOnly: 'High-Impact Only',
        allEvents: 'All Events',
        nextRelease: 'Next High-Impact US Release',
        prev: 'Prev',
        forecast: 'Forecast',
        actual: 'Actual',
        pending: 'Pending',
        tzLabel: 'Local time',
        contextNote: 'Macro events provide risk context, not an automatic entry trigger. Actual prints appear only after release.',
        live: 'LIVE',
        ref: 'PROXY',
        updated: 'Updated',
        secAgo: 's ago',
        revised: 'Revised',
    },
    pl: {
        title: 'Makro USA i Globalne Proxy',
        highImpactOnly: 'Tylko High-Impact',
        allEvents: 'Wszystkie',
        nextRelease: 'Następna publikacja High-Impact USA',
        prev: 'Poprz.',
        forecast: 'Prognoza',
        actual: 'Fakt',
        pending: 'Oczekuje',
        tzLabel: 'Czas lokalny',
        contextNote: 'Dane makro to kontekst ryzyka, nie automatyczny sygnał wejścia. Wartości faktyczne pojawiają się po publikacji.',
        live: 'LIVE',
        ref: 'PROXY',
        updated: 'Odświeżono',
        secAgo: 's temu',
        revised: 'Korekta',
    },
    ru: {
        title: 'Макро США и Глобальные Прокси',
        highImpactOnly: 'Только High-Impact',
        allEvents: 'Все события',
        nextRelease: 'Ближайший High-Impact релиз США',
        prev: 'Пред.',
        forecast: 'Прогноз',
        actual: 'Факт',
        pending: 'Ожидается',
        tzLabel: 'Местное время',
        contextNote: 'Макроданные — контекст риска, а не автоматический сигнал входа. Факт появляется строго после релиза.',
        live: 'LIVE',
        ref: 'ОРИЕНТИР',
        updated: 'Обновлено',
        secAgo: 'с назад',
        revised: 'Пересмотрено',
    },
};

export const USMacroCalendarPanel: React.FC<USMacroCalendarPanelProps> = ({
    language,
    compact = false,
    onSelectProxy,
}) => {
    const lang: Language = (language as string) === 'ua' ? 'uk' : language || 'uk';
    const copy = UI_TEXT[lang] || UI_TEXT.en;

    const [nowMs, setNowMs] = useState(() => Date.now());
    const [highImpactOnly, setHighImpactOnly] = useState(true);
    const [expandedEventId, setExpandedEventId] = useState<string | null>('us_cpi_next');
    const [proxies, setProxies] = useState<MacroProxyQuote[]>([]);
    const [lastFetchedAt, setLastFetchedAt] = useState(() => Date.now());

    const userTz = useMemo(() => getUserTimezone(), []);

    useEffect(() => {
        let mounted = true;
        const loadProxies = async () => {
            const data = await fetchMacroProxyQuotes();
            if (mounted) {
                setProxies(data);
                setLastFetchedAt(Date.now());
            }
        };
        loadProxies();
        const timer = setInterval(() => setNowMs(Date.now()), 30000);
        const proxyTimer = setInterval(loadProxies, 45000);
        return () => {
            mounted = false;
            clearInterval(timer);
            clearInterval(proxyTimer);
        };
    }, []);

    const events = useMemo(() => getUSMacroEvents(nowMs), [nowMs]);
    const filteredEvents = useMemo(
        () => (highImpactOnly ? events.filter(e => e.impact === 'HIGH') : events),
        [events, highImpactOnly]
    );

    const nextHighImpact: MacroEconomicEvent | undefined = useMemo(
        () => events.find(e => e.impact === 'HIGH' && new Date(e.releaseUtcIso).getTime() > nowMs),
        [events, nowMs]
    );

    const ageSec = Math.max(1, Math.floor((nowMs - lastFetchedAt) / 1000));

    return (
        <section
            aria-label={copy.title}
            className="bg-[#0a1122]/90 border border-white/10 rounded-3xl p-4 space-y-3.5 shadow-xl"
        >
            {/* Header & Local Timezone Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div>
                    <h2 className="font-orbitron font-black text-xs sm:text-sm text-white tracking-wide">
                        {copy.title}
                    </h2>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">
                        {copy.tzLabel}: {userTz} · {copy.updated} {ageSec}{copy.secAgo}
                    </p>
                </div>

                {/* High-Impact Segmented Control */}
                <div className="flex items-center gap-1 p-0.5 bg-black/50 border border-white/10 rounded-xl">
                    <button
                        type="button"
                        aria-pressed={highImpactOnly}
                        onClick={() => { triggerHaptic('selection'); setHighImpactOnly(true); }}
                        className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold transition-colors whitespace-nowrap ${
                            highImpactOnly
                                ? 'bg-amber-400 text-black'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        {copy.highImpactOnly}
                    </button>
                    <button
                        type="button"
                        aria-pressed={!highImpactOnly}
                        onClick={() => { triggerHaptic('selection'); setHighImpactOnly(false); }}
                        className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold transition-colors whitespace-nowrap ${
                            !highImpactOnly
                                ? 'bg-brand-cyan text-black'
                                : 'text-slate-400 hover:text-white'
                        }`}
                    >
                        {copy.allEvents}
                    </button>
                </div>
            </div>

            {/* Next High-Impact Countdown Banner */}
            {nextHighImpact && (() => {
                const cd = formatCountdown(nextHighImpact.releaseUtcIso, nowMs, lang);
                const local = formatLocalEventTime(nextHighImpact.releaseUtcIso, lang);
                return (
                    <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                            <p className="text-[10px] font-mono text-amber-300 font-bold">
                                {copy.nextRelease} · {local.dateStr}, {local.timeStr}
                            </p>
                            <p className="text-xs font-orbitron font-black text-white mt-0.5 truncate">
                                {nextHighImpact.code} — {nextHighImpact.title[lang]}
                            </p>
                        </div>
                        <div className="text-right shrink-0">
                            <p className="font-mono font-black text-sm text-amber-300 tabular-nums">
                                T-{cd.label}
                            </p>
                            <p className="text-[9px] font-mono text-slate-300 tabular-nums">
                                {copy.forecast}: {nextHighImpact.forecast} · {copy.prev}: {nextHighImpact.previous}
                            </p>
                        </div>
                    </div>
                );
            })()}

            {/* Global Macro Proxies Strip: Gold (XAU), DXY, S&P 500 */}
            <div className="grid grid-cols-3 gap-2">
                {proxies.map(proxy => {
                    const isUp = proxy.change24h >= 0;
                    return (
                        <button
                            key={proxy.symbol}
                            type="button"
                            onClick={() => {
                                triggerHaptic('light');
                                onSelectProxy?.(proxy.symbol, proxy.price, proxy.change24h);
                            }}
                            className="min-h-[44px] text-left bg-black/45 hover:bg-black/70 border border-white/10 hover:border-brand-cyan/40 rounded-2xl p-2.5 transition-all active:scale-[0.98]"
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className="font-orbitron font-black text-[11px] text-white">{proxy.symbol}</span>
                                <span className={`text-[9px] font-mono font-bold ${proxy.isLive ? 'text-emerald-400' : 'text-slate-400'}`}>
                                    {proxy.isLive ? copy.live : copy.ref}
                                </span>
                            </div>
                            <p className="font-mono font-bold text-xs text-white tabular-nums mt-1">
                                {proxy.symbol === 'DXY' ? proxy.price.toFixed(2) : `$${proxy.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                            </p>
                            <p className={`text-[10px] font-mono font-bold tabular-nums ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {isUp ? '+' : ''}{proxy.change24h.toFixed(2)}%
                            </p>
                            {!compact && (
                                <p className="text-[9px] text-slate-400 mt-1 line-clamp-1">
                                    {proxy.correlationNote[lang]}
                                </p>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* US Economic Events List */}
            <div className="space-y-2">
                {(compact ? filteredEvents.slice(0, 4) : filteredEvents).map(ev => {
                    const local = formatLocalEventTime(ev.releaseUtcIso, lang);
                    const cd = formatCountdown(ev.releaseUtcIso, nowMs, lang);
                    const isOpen = expandedEventId === ev.id;
                    const isHigh = ev.impact === 'HIGH';

                    return (
                        <div
                            key={ev.id}
                            className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden transition-colors"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    triggerHaptic('selection');
                                    setExpandedEventId(isOpen ? null : ev.id);
                                }}
                                aria-expanded={isOpen}
                                className="w-full min-h-[52px] p-3 text-left flex items-center justify-between gap-3 hover:bg-white/[0.03]"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 tabular-nums">
                                        <span className={isHigh ? 'text-amber-400 font-bold' : 'text-slate-400 font-bold'}>
                                            {ev.impact}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <span>{local.dateStr} {local.timeStr}</span>
                                        <span aria-hidden="true">·</span>
                                        <span className={cd.isPast ? 'text-emerald-400' : 'text-brand-cyan'}>
                                            {cd.isPast ? cd.label : `T-${cd.label}`}
                                        </span>
                                    </div>
                                    <p className="text-xs font-bold text-white mt-0.5 truncate">
                                        {ev.title[lang]}
                                    </p>
                                </div>

                                <div className="text-right shrink-0 font-mono text-[10px] tabular-nums">
                                    <div className="text-slate-300">
                                        {copy.forecast}: <strong className="text-white">{ev.forecast}</strong>
                                    </div>
                                    <div className={ev.actual ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                                        {copy.actual}: {ev.actual ?? copy.pending}
                                    </div>
                                </div>
                            </button>

                            {isOpen && (
                                <div className="px-3 pb-3 pt-2 border-t border-white/5 space-y-2 text-[11px]">
                                    <p className="text-slate-300 leading-relaxed">{ev.impactSummary[lang]}</p>
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-400 tabular-nums">
                                        <span>
                                            {copy.prev}: {ev.previous} · {copy.forecast}: {ev.forecast} · {copy.actual}: {ev.actual ?? copy.pending}
                                        </span>
                                        <span>{ev.provider} · {ev.affectedAssets.join(' / ')}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed pt-1">
                {copy.contextNote}
            </p>
        </section>
    );
};

export default USMacroCalendarPanel;
