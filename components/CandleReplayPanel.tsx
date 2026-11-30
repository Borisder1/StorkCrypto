import React, { useEffect, useMemo, useState } from 'react';
import { Language, TimeframeKey } from '../types';
import { generateReplaySeries } from '../services/terminalIntelligenceService';
import { triggerHaptic } from '../utils/haptics';

interface CandleReplayPanelProps {
    language: Language;
    initialSymbol?: string;
    symbolPrices: Record<string, number>;
}

const REPLAY_COPY: Record<Language, Record<string, string>> = {
    uk: {
        title: 'Candle Replay · Режим «Приховати майбутнє»',
        subtitle: 'Перевірка появи сигналів по закриттю свічки без перемальовування та підглядання у майбутні дані.',
        hiddenFuture: 'Майбутні свічки заблоковано',
        play: 'Старт',
        pause: 'Пауза',
        stepBack: '-1 свічка',
        stepNext: '+1 свічка',
        reset: 'На початок',
        backLive: 'У Live',
        barProgress: 'Свічка',
        auditTitle: 'Журнал появи сигналів (Non-Repaint Test)',
        noSignalsYet: 'Посуньте Replay вперед, щоб побачити момент фіксації сигналу на закритті свічки.',
        macroRevealed: 'Макроподія США на свічці',
        barClose: 'Закриття',
        visibleAt: 'Поява',
    },
    en: {
        title: 'Candle Replay · Hide-Future Mode',
        subtitle: 'Step bar-by-bar to verify non-repainting signals at candle close with zero future-candle leakage.',
        hiddenFuture: 'Future candles locked',
        play: 'Play',
        pause: 'Pause',
        stepBack: '-1 Bar',
        stepNext: '+1 Bar',
        reset: 'Restart',
        backLive: 'Back to Live',
        barProgress: 'Bar',
        auditTitle: 'Signal Visibility Audit Log (Non-Repaint Test)',
        noSignalsYet: 'Advance Replay to observe exact bar-close signal timestamps.',
        macroRevealed: 'US Macro Release at Bar',
        barClose: 'Bar close',
        visibleAt: 'Visible',
    },
    pl: {
        title: 'Candle Replay · Ukryj przyszłość',
        subtitle: 'Przegląd świeca po świecy w celu weryfikacji sygnałów po zamknięciu bez przemalowywania.',
        hiddenFuture: 'Przyszłe świece zablokowane',
        play: 'Start',
        pause: 'Pauza',
        stepBack: '-1 świeca',
        stepNext: '+1 świeca',
        reset: 'Reset',
        backLive: 'Do Live',
        barProgress: 'Świeca',
        auditTitle: 'Rejestr widoczności sygnałów (Non-Repaint)',
        noSignalsYet: 'Przewiń Replay do przodu, aby zobaczyć moment pojawienia się sygnału.',
        macroRevealed: 'Wydarzenie makro USA',
        barClose: 'Zamknięcie',
        visibleAt: 'Widoczny',
    },
    ru: {
        title: 'Candle Replay · Режим «Скрыть будущее»',
        subtitle: 'Пошаговый просмотр по свечам для проверки фиксации сигналов без перерисовки и заглядывания вперёд.',
        hiddenFuture: 'Будущие свечи скрыты',
        play: 'Старт',
        pause: 'Пауза',
        stepBack: '-1 свеча',
        stepNext: '+1 свеча',
        reset: 'В начало',
        backLive: 'В Live',
        barProgress: 'Свеча',
        auditTitle: 'Журнал появления сигналов (Non-Repaint Test)',
        noSignalsYet: 'Продвиньте Replay вперёд, чтобы увидеть точное время появления сигнала.',
        macroRevealed: 'Макрособытие США на свече',
        barClose: 'Закрытие',
        visibleAt: 'Появление',
    },
};

const REPLAY_SYMBOLS = ['BTC', 'ETH', 'SOL', 'XAU', 'DXY', 'SPX'];

export const CandleReplayPanel: React.FC<CandleReplayPanelProps> = ({
    language,
    initialSymbol = 'BTC',
    symbolPrices,
}) => {
    const lang: Language = (language as string) === 'ua' ? 'uk' : language || 'uk';
    const copy = REPLAY_COPY[lang] || REPLAY_COPY.en;

    const [symbol, setSymbol] = useState(REPLAY_SYMBOLS.includes(initialSymbol) ? initialSymbol : 'BTC');
    const [timeframe, setTimeframe] = useState<TimeframeKey>('1h');
    const [currentIndex, setCurrentIndex] = useState<number>(12);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [speed, setSpeed] = useState<1 | 2 | 4>(1);

    useEffect(() => {
        if (initialSymbol && REPLAY_SYMBOLS.includes(initialSymbol)) {
            setSymbol(initialSymbol);
            setCurrentIndex(12);
            setIsPlaying(false);
        }
    }, [initialSymbol]);

    const anchorPrice = symbolPrices[symbol] || (symbol === 'BTC' ? 67350 : symbol === 'ETH' ? 3480 : symbol === 'SOL' ? 145 : symbol === 'XAU' ? 2684 : symbol === 'DXY' ? 103.4 : 6018);

    const candles = useMemo(
        () => generateReplaySeries(symbol, timeframe, anchorPrice),
        [symbol, timeframe, anchorPrice]
    );

    useEffect(() => {
        if (!isPlaying) return;
        const intervalMs = speed === 4 ? 260 : speed === 2 ? 520 : 950;
        const timer = setInterval(() => {
            setCurrentIndex(prev => {
                if (prev >= candles.length - 1) {
                    setIsPlaying(false);
                    return prev;
                }
                return prev + 1;
            });
        }, intervalMs);
        return () => clearInterval(timer);
    }, [isPlaying, speed, candles.length]);

    // Strict future-data lock: ONLY candles 0..currentIndex are exposed to chart & audit log
    const visibleCandles = useMemo(() => candles.slice(0, currentIndex + 1), [candles, currentIndex]);
    const revealedSignals = useMemo(
        () => visibleCandles.filter(c => Boolean(c.signal)).map(c => c.signal!),
        [visibleCandles]
    );
    const latestMacro = useMemo(() => {
        const list = visibleCandles.filter(c => Boolean(c.macroEvent));
        return list.length > 0 ? list[list.length - 1] : null;
    }, [visibleCandles]);

    const chartMetrics = useMemo(() => {
        const highs = visibleCandles.map(c => c.high);
        const lows = visibleCandles.map(c => c.low);
        const maxP = Math.max(...highs);
        const minP = Math.min(...lows);
        const pad = Math.max((maxP - minP) * 0.14, maxP * 0.002);
        return { min: minP - pad, max: maxP + pad };
    }, [visibleCandles]);

    const chartW = 360;
    const chartH = 196;
    const plotTop = 18;
    const plotBottom = 166;
    const plotH = plotBottom - plotTop;
    const slotW = (chartW - 24) / candles.length;

    const priceToY = (p: number) => {
        const ratio = (chartMetrics.max - p) / Math.max(0.0001, chartMetrics.max - chartMetrics.min);
        return plotTop + ratio * plotH;
    };

    const currentBar = visibleCandles[visibleCandles.length - 1];
    const decimals = anchorPrice < 10 ? 3 : 2;
    const futureStartX = 12 + (currentIndex + 1) * slotW;

    return (
        <div className="space-y-4">
            {/* Title & Selectors */}
            <div className="bg-[#0a1122]/90 border border-white/10 rounded-3xl p-4 space-y-3">
                <div>
                    <h2 className="font-orbitron font-black text-sm text-white">{copy.title}</h2>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{copy.subtitle}</p>
                </div>

                {/* Symbol + TF Selectors */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1 overflow-x-auto no-scrollbar">
                        {REPLAY_SYMBOLS.map(sym => (
                            <button
                                key={sym}
                                type="button"
                                onClick={() => {
                                    triggerHaptic('selection');
                                    setSymbol(sym);
                                    setCurrentIndex(12);
                                    setIsPlaying(false);
                                }}
                                className={`min-h-[38px] px-2.5 rounded-xl text-[10px] font-orbitron font-bold border transition-colors ${
                                    symbol === sym
                                        ? 'bg-brand-cyan text-black border-brand-cyan'
                                        : 'bg-black/40 text-slate-300 border-white/10'
                                }`}
                            >
                                {sym}
                            </button>
                        ))}
                    </div>

                    <div className="flex gap-1">
                        {(['15m', '1h', '4h', '1d'] as TimeframeKey[]).map(tf => (
                            <button
                                key={tf}
                                type="button"
                                onClick={() => {
                                    triggerHaptic('selection');
                                    setTimeframe(tf);
                                    setCurrentIndex(12);
                                    setIsPlaying(false);
                                }}
                                className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold border transition-colors ${
                                    timeframe === tf
                                        ? 'bg-brand-purple text-white border-brand-purple'
                                        : 'bg-black/40 text-slate-400 border-white/10'
                                }`}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Live Bar Readout */}
                {currentBar && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums bg-black/50 border border-white/10 rounded-2xl px-3 py-2">
                        <span className="text-white font-bold">
                            {symbol} · {timeframe} · ${currentBar.close.toFixed(decimals)}
                        </span>
                        <span className="text-slate-400">
                            {copy.barProgress} {currentIndex + 1}/{candles.length} · {currentBar.label}
                        </span>
                    </div>
                )}

                {/* SVG OHLCV Replay Chart with Strict Future Lock */}
                <div className="rounded-2xl bg-[#040812] border border-white/10 overflow-hidden">
                    <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto block" role="img" aria-label={`${symbol} Replay Chart`}>
                        {/* Subtle Horizontal Grid */}
                        {[0.2, 0.5, 0.8].map((r, idx) => {
                            const y = plotTop + r * plotH;
                            const labelPrice = chartMetrics.max - r * (chartMetrics.max - chartMetrics.min);
                            return (
                                <g key={idx}>
                                    <line x1={10} y1={y} x2={chartW - 10} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                                    <text x={chartW - 12} y={y - 3} textAnchor="end" fill="#64748b" fontSize="8" fontFamily="monospace">
                                        {labelPrice.toFixed(decimals)}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Locked Future Zone Curtain */}
                        {currentIndex < candles.length - 1 && (
                            <g>
                                <rect
                                    x={futureStartX}
                                    y={plotTop}
                                    width={Math.max(0, chartW - 10 - futureStartX)}
                                    height={plotH}
                                    fill="rgba(2, 6, 23, 0.82)"
                                />
                                <line
                                    x1={futureStartX}
                                    y1={plotTop}
                                    x2={futureStartX}
                                    y2={plotBottom}
                                    stroke="#00F0FF"
                                    strokeWidth="1"
                                    strokeDasharray="3 3"
                                />
                                {chartW - futureStartX > 72 && (
                                    <text
                                        x={futureStartX + (chartW - 10 - futureStartX) / 2}
                                        y={plotTop + plotH / 2}
                                        textAnchor="middle"
                                        fill="#475569"
                                        fontSize="8.5"
                                        fontFamily="monospace"
                                    >
                                        {copy.hiddenFuture}
                                    </text>
                                )}
                            </g>
                        )}

                        {/* Visible Candles, Macro Vertical Markers & Revealed Signals */}
                        {visibleCandles.map((c, idx) => {
                            const x = 12 + idx * slotW + slotW / 2;
                            const isBull = c.close >= c.open;
                            const color = isBull ? '#00FF9D' : '#FF0055';
                            const openY = priceToY(c.open);
                            const closeY = priceToY(c.close);
                            const highY = priceToY(c.high);
                            const lowY = priceToY(c.low);
                            const bodyTop = Math.min(openY, closeY);
                            const bodyH = Math.max(2, Math.abs(closeY - openY));
                            const volH = Math.min(20, (c.volume / 600) * 20);

                            return (
                                <g key={c.index}>
                                    {/* US Macro Vertical Event Line */}
                                    {c.macroEvent && (
                                        <g>
                                            <line
                                                x1={x}
                                                y1={plotTop}
                                                x2={x}
                                                y2={plotBottom}
                                                stroke="#FBBF24"
                                                strokeWidth="1"
                                                strokeDasharray="2 2"
                                            />
                                            <rect x={x - 14} y={3} width={28} height={12} rx={3} fill="rgba(251,191,36,0.22)" />
                                            <text x={x} y={11.5} textAnchor="middle" fill="#FBBF24" fontSize="7.5" fontWeight="bold" fontFamily="monospace">
                                                {c.macroEvent.code}
                                            </text>
                                        </g>
                                    )}

                                    {/* Volume Bar */}
                                    <rect
                                        x={x - slotW * 0.3}
                                        y={chartH - 6 - volH}
                                        width={Math.max(2, slotW * 0.6)}
                                        height={volH}
                                        fill={color}
                                        fillOpacity="0.22"
                                    />

                                    {/* Candle Wick & Body */}
                                    <line x1={x} y1={highY} x2={x} y2={lowY} stroke={color} strokeWidth="1" />
                                    <rect
                                        x={x - Math.max(1.8, slotW * 0.32)}
                                        y={bodyTop}
                                        width={Math.max(3.6, slotW * 0.64)}
                                        height={bodyH}
                                        rx="0.8"
                                        fill={color}
                                    />

                                    {/* Non-Repainting Signal Marker + Entry/SL/TP1 Lines */}
                                    {c.signal && (
                                        <g>
                                            <circle cx={x} cy={lowY + 6} r="3.5" fill="#00F0FF" />
                                            <line
                                                x1={x}
                                                y1={priceToY(c.signal.tp1)}
                                                x2={Math.min(futureStartX, x + slotW * 9)}
                                                y2={priceToY(c.signal.tp1)}
                                                stroke="#00FF9D"
                                                strokeWidth="1"
                                                strokeDasharray="3 2"
                                            />
                                            <line
                                                x1={x}
                                                y1={priceToY(c.signal.stopLoss)}
                                                x2={Math.min(futureStartX, x + slotW * 9)}
                                                y2={priceToY(c.signal.stopLoss)}
                                                stroke="#FF0055"
                                                strokeWidth="1"
                                                strokeDasharray="3 2"
                                            />
                                        </g>
                                    )}
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* Transport Controls (>= 44px touch targets) */}
                <div className="grid grid-cols-5 gap-1.5">
                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('light');
                            setIsPlaying(false);
                            setCurrentIndex(prev => Math.max(5, prev - 1));
                        }}
                        className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono font-bold text-slate-200"
                    >
                        {copy.stepBack}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('medium');
                            if (currentIndex >= candles.length - 1) setCurrentIndex(8);
                            setIsPlaying(p => !p);
                        }}
                        className="min-h-[44px] rounded-xl bg-brand-cyan text-black text-xs font-orbitron font-black"
                    >
                        {isPlaying ? copy.pause : copy.play}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('light');
                            setIsPlaying(false);
                            setCurrentIndex(prev => Math.min(candles.length - 1, prev + 1));
                        }}
                        className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono font-bold text-slate-200"
                    >
                        {copy.stepNext}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('selection');
                            setSpeed(s => (s === 1 ? 2 : s === 2 ? 4 : 1));
                        }}
                        className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono font-black text-brand-purple"
                    >
                        {speed}×
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('selection');
                            setIsPlaying(false);
                            setCurrentIndex(candles.length - 1);
                        }}
                        className="min-h-[44px] rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[10px] font-mono font-bold text-emerald-300"
                    >
                        {copy.backLive}
                    </button>
                </div>

                {/* Revealed US Macro Overlay Detail (Zero Look-Ahead) */}
                {latestMacro?.macroEvent && (
                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono tabular-nums flex flex-wrap items-center justify-between gap-2">
                        <span className="text-amber-300 font-bold">
                            {copy.macroRevealed}: {latestMacro.macroEvent.code} ({latestMacro.label})
                        </span>
                        <span className="text-slate-200">
                            Prev {latestMacro.macroEvent.previous} · Est {latestMacro.macroEvent.forecast} · Actual{' '}
                            <strong className="text-emerald-400">{latestMacro.macroEvent.actual}</strong>
                        </span>
                    </div>
                )}
            </div>

            {/* Non-Repainting Visibility Audit Log */}
            <div className="bg-[#0a1122]/85 border border-white/10 rounded-3xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                    <h3 className="text-xs font-orbitron font-bold text-white">{copy.auditTitle}</h3>
                    <button
                        type="button"
                        onClick={() => {
                            triggerHaptic('light');
                            setIsPlaying(false);
                            setCurrentIndex(8);
                        }}
                        className="text-[10px] font-mono text-brand-cyan hover:underline min-h-[32px] px-2"
                    >
                        {copy.reset}
                    </button>
                </div>

                {revealedSignals.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">{copy.noSignalsYet}</p>
                ) : (
                    revealedSignals.map(sig => (
                        <div key={sig.id} className="bg-black/45 border border-white/10 rounded-2xl p-3 font-mono text-[11px] tabular-nums space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-white">
                                    {sig.id} · <span className="text-emerald-400">{sig.side}</span>
                                </span>
                                <span className="text-brand-cyan font-bold">{sig.outcomeLabel}</span>
                            </div>
                            <p className="text-slate-300">
                                Entry ${sig.entry.toFixed(decimals)} · SL ${sig.stopLoss.toFixed(decimals)} · TP1 ${sig.tp1.toFixed(decimals)} · TP2 ${sig.tp2.toFixed(decimals)}
                            </p>
                            <p className="text-[10px] text-slate-400">
                                {copy.barClose}: {new Date(sig.barCloseAt).toLocaleTimeString()} · {copy.visibleAt}: {new Date(sig.visibleAt).toLocaleTimeString()} · {sig.algorithmVersion}
                            </p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CandleReplayPanel;
