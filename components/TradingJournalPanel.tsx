import React, { useMemo, useState } from 'react';
import { JournalTradeRecord, Language, TimeframeKey } from '../types';
import { useStore } from '../store';
import { getSampleJournalTrades } from '../services/terminalIntelligenceService';
import { triggerHaptic } from '../utils/haptics';

interface TradingJournalPanelProps {
    language: Language;
}

const JRN_COPY: Record<Language, Record<string, string>> = {
    uk: {
        title: 'Журнал Дисципліни Трейдера',
        subtitle: 'Автосинхронізація із закритими демо-угодами + ручний облік, календар PnL та розбір помилок.',
        demoBanner: 'Демо-приклад журналу — закрийте першу демо-угоду або додайте угоду вручну, щоб бачити власну статистику.',
        addTrade: '+ Додати угоду',
        closeForm: 'Скасувати',
        period30: '30д',
        period90: '90д',
        periodYear: 'Рік',
        periodAll: 'Усі',
        stratAll: 'Усі',
        stratStork: 'Сигнали Stork',
        stratMain: 'Основна',
        stratOther: 'Інші',
        netResult: 'Чистий результат',
        winners: 'Прибуткові',
        avgR: 'Середній R',
        profitFactor: 'Profit Factor',
        maxDd: 'Макс. просадка',
        tradesCount: 'Угод',
        equityCurve: 'Крива капіталу (Equity Curve)',
        calendarTitle: 'Календар PnL за місяць',
        clearDay: 'Показати всі дні',
        disciplineTitle: 'Аналіз виконання та дисципліни',
        lateEntries: 'Пізні входи (після ціни сигналу)',
        earlyCloses: 'Ранні закриття прибутку',
        stopDiscipline: 'Дотримання стоп-лосу',
        bestWindow: 'Найкращі години',
        worstWindow: 'Зона ризику (слабкі години)',
        recentTrades: 'Журнал угод',
        symbol: 'Актив',
        side: 'Напрямок',
        entry: 'Вхід ($)',
        exit: 'Вихід ($)',
        size: 'Обсяг ($)',
        fees: 'Комісія ($)',
        flagLate: 'Пізній вхід',
        flagEarly: 'Ранній вихід у плюсі',
        flagStopOk: 'Стоп дотримано',
        saveTrade: 'Зберегти в журнал',
        savedToast: 'Угоду додано до журналу',
        delete: 'Видалити',
        syncedTag: 'AUTO-DEMO',
        manualTag: 'MANUAL',
    },
    en: {
        title: 'Trading Discipline Journal',
        subtitle: 'Auto-synced with closed demo trades + manual entry, monthly PnL calendar, and behavior diagnostics.',
        demoBanner: 'Demo preview active — close a demo trade or log a manual entry to track your own execution stats.',
        addTrade: '+ Log Trade',
        closeForm: 'Cancel',
        period30: '30d',
        period90: '90d',
        periodYear: 'Year',
        periodAll: 'All',
        stratAll: 'All',
        stratStork: 'Stork Signals',
        stratMain: 'Main Strategy',
        stratOther: 'Other',
        netResult: 'Net Result',
        winners: 'Win Rate',
        avgR: 'Average R',
        profitFactor: 'Profit Factor',
        maxDd: 'Max Drawdown',
        tradesCount: 'Trades',
        equityCurve: 'Equity Curve',
        calendarTitle: 'Monthly PnL Calendar',
        clearDay: 'Show all days',
        disciplineTitle: 'Execution & Discipline Breakdown',
        lateEntries: 'Late entries (after signal price)',
        earlyCloses: 'Early profit closes',
        stopDiscipline: 'Stop-loss discipline',
        bestWindow: 'Best trading hours',
        worstWindow: 'Weakest trading hours',
        recentTrades: 'Logged Trades',
        symbol: 'Symbol',
        side: 'Side',
        entry: 'Entry ($)',
        exit: 'Exit ($)',
        size: 'Position Size ($)',
        fees: 'Fees ($)',
        flagLate: 'Late entry',
        flagEarly: 'Closed profit early',
        flagStopOk: 'Stop respected',
        saveTrade: 'Save to Journal',
        savedToast: 'Trade added to Journal',
        delete: 'Delete',
        syncedTag: 'AUTO-DEMO',
        manualTag: 'MANUAL',
    },
    pl: {
        title: 'Dziennik Dyscypliny Tradera',
        subtitle: 'Autosynchronizacja z pozycjami demo + ręczny wpis, kalendarz PnL i analiza błędów.',
        demoBanner: 'Podgląd demo — zamknij transakcję demo lub dodaj własną, aby śledzić swoje wyniki.',
        addTrade: '+ Dodaj transakcję',
        closeForm: 'Anuluj',
        period30: '30d',
        period90: '90d',
        periodYear: 'Rok',
        periodAll: 'Wszystkie',
        stratAll: 'Wszystkie',
        stratStork: 'Sygnały Stork',
        stratMain: 'Główna',
        stratOther: 'Inne',
        netResult: 'Wynik netto',
        winners: 'Skuteczność',
        avgR: 'Średnie R',
        profitFactor: 'Profit Factor',
        maxDd: 'Maks. obsunięcie',
        tradesCount: 'Transakcje',
        equityCurve: 'Krzywa kapitału',
        calendarTitle: 'Kalendarz PnL',
        clearDay: 'Pokaż wszystkie dni',
        disciplineTitle: 'Analiza wykonania i dyscypliny',
        lateEntries: 'Spóźnione wejścia',
        earlyCloses: 'Przedwczesne zamknięcia zysku',
        stopDiscipline: 'Przestrzeganie Stop-Loss',
        bestWindow: 'Najlepsze godziny',
        worstWindow: 'Najsłabsze godziny',
        recentTrades: 'Lista transakcji',
        symbol: 'Aktywo',
        side: 'Kierunek',
        entry: 'Wejście ($)',
        exit: 'Wyjście ($)',
        size: 'Wielkość ($)',
        fees: 'Prowizja ($)',
        flagLate: 'Spóźnione wejście',
        flagEarly: 'Wczesne zamknięcie',
        flagStopOk: 'SL zachowany',
        saveTrade: 'Zapisz w dzienniku',
        savedToast: 'Transakcja dodana do dziennika',
        delete: 'Usuń',
        syncedTag: 'AUTO-DEMO',
        manualTag: 'MANUAL',
    },
    ru: {
        title: 'Журнал Дисциплины Трейдера',
        subtitle: 'Автосинхронизация с закрытыми демо-сделками + ручной ввод, календарь PnL и разбор ошибок.',
        demoBanner: 'Демо-пример журнала — закройте демо-сделку или добавьте свою вручную для личной статистики.',
        addTrade: '+ Добавить сделку',
        closeForm: 'Отмена',
        period30: '30д',
        period90: '90д',
        periodYear: 'Год',
        periodAll: 'Все',
        stratAll: 'Все',
        stratStork: 'Сигналы Stork',
        stratMain: 'Основная',
        stratOther: 'Другие',
        netResult: 'Чистый результат',
        winners: 'Прибыльные',
        avgR: 'Средний R',
        profitFactor: 'Profit Factor',
        maxDd: 'Макс. просадка',
        tradesCount: 'Сделок',
        equityCurve: 'Кривая капитала (Equity Curve)',
        calendarTitle: 'Календарь PnL за месяц',
        clearDay: 'Показать все дни',
        disciplineTitle: 'Разбор исполнения и дисциплины',
        lateEntries: 'Поздние входы (после цены сигнала)',
        earlyCloses: 'Ранние закрытия прибыли',
        stopDiscipline: 'Соблюдение стоп-лосса',
        bestWindow: 'Лучшие часы',
        worstWindow: 'Зона риска (слабые часы)',
        recentTrades: 'Журнал сделок',
        symbol: 'Актив',
        side: 'Направление',
        entry: 'Вход ($)',
        exit: 'Выход ($)',
        size: 'Объём ($)',
        fees: 'Комиссия ($)',
        flagLate: 'Поздний вход',
        flagEarly: 'Ранний выход в плюсе',
        flagStopOk: 'Стоп соблюдён',
        saveTrade: 'Сохранить в журнал',
        savedToast: 'Сделка добавлена в журнал',
        delete: 'Удалить',
        syncedTag: 'AUTO-DEMO',
        manualTag: 'MANUAL',
    },
};

export const TradingJournalPanel: React.FC<TradingJournalPanelProps> = ({ language }) => {
    const lang: Language = (language as string) === 'ua' ? 'uk' : language || 'uk';
    const copy = JRN_COPY[lang] || JRN_COPY.en;
    const { journalTrades = [], addJournalTrade, deleteJournalTrade, showToast } = useStore();

    const [period, setPeriod] = useState<'30' | '90' | '365' | 'ALL'>('90');
    const [strategyFilter, setStrategyFilter] = useState<'ALL' | 'STORK_SIGNAL' | 'MAIN_STRATEGY' | 'OTHER'>('ALL');
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);

    // Manual Entry State
    const [symbol, setSymbol] = useState('BTC');
    const [side, setSide] = useState<'LONG' | 'SHORT'>('LONG');
    const [timeframe, setTimeframe] = useState<TimeframeKey>('1h');
    const [strategyGroup, setStrategyGroup] = useState<'STORK_SIGNAL' | 'MAIN_STRATEGY' | 'OTHER'>('STORK_SIGNAL');
    const [entryPrice, setEntryPrice] = useState('67500');
    const [exitPrice, setExitPrice] = useState('68600');
    const [sizeUsd, setSizeUsd] = useState('1000');
    const [feesUsd, setFeesUsd] = useState('1.2');
    const [lateEntry, setLateEntry] = useState(false);
    const [earlyProfitClose, setEarlyProfitClose] = useState(false);
    const [stopRespected, setStopRespected] = useState(true);

    const isDemoPreview = journalTrades.length === 0;
    const sampleTrades = useMemo(() => getSampleJournalTrades(), []);
    const activeDataset: JournalTradeRecord[] = isDemoPreview ? sampleTrades : journalTrades;

    const filteredTrades = useMemo(() => {
        const now = Date.now();
        const maxAgeMs =
            period === '30' ? 30 * 86400000 :
            period === '90' ? 90 * 86400000 :
            period === '365' ? 365 * 86400000 : Infinity;

        return activeDataset.filter(t => {
            if (strategyFilter !== 'ALL' && t.strategyGroup !== strategyFilter) return false;
            const ts = new Date(t.closedAt).getTime();
            if (Number.isFinite(maxAgeMs) && now - ts > maxAgeMs) return false;
            if (selectedDay !== null) {
                const d = new Date(t.closedAt);
                if (d.getDate() !== selectedDay) return false;
            }
            return true;
        });
    }, [activeDataset, period, strategyFilter, selectedDay]);

    const stats = useMemo(() => {
        const list = filteredTrades;
        if (list.length === 0) {
            return {
                netPnl: 0,
                winRate: 0,
                avgR: 0,
                pf: 0,
                maxDd: 0,
                lateCount: 0,
                earlyCount: 0,
                stopRespectPct: 100,
                equityPoints: [0],
                bestSlot: '10:00–14:00',
                worstSlot: '04:00–08:00',
            };
        }

        const ordered = [...list].sort((a, b) => new Date(a.closedAt).getTime() - new Date(b.closedAt).getTime());
        let cum = 0;
        let peak = 0;
        let maxDd = 0;
        let grossWin = 0;
        let grossLoss = 0;
        let wins = 0;
        let totalR = 0;
        const equityPoints = [0];

        const hourBuckets: Record<string, number> = {
            '00:00–04:00': 0,
            '04:00–08:00': 0,
            '08:00–12:00': 0,
            '12:00–16:00': 0,
            '16:00–20:00': 0,
            '20:00–24:00': 0,
        };

        ordered.forEach(tr => {
            cum += tr.pnlUsd;
            equityPoints.push(cum);
            if (cum > peak) peak = cum;
            const dd = peak - cum;
            if (dd > maxDd) maxDd = dd;
            if (tr.pnlUsd > 0) {
                wins++;
                grossWin += tr.pnlUsd;
            } else {
                grossLoss += Math.abs(tr.pnlUsd);
            }
            totalR += tr.rMultiple;

            const h = new Date(tr.closedAt).getHours();
            const bucket =
                h < 4 ? '00:00–04:00' :
                h < 8 ? '04:00–08:00' :
                h < 12 ? '08:00–12:00' :
                h < 16 ? '12:00–16:00' :
                h < 20 ? '16:00–20:00' : '20:00–24:00';
            hourBuckets[bucket] += tr.pnlUsd;
        });

        const bucketEntries = Object.entries(hourBuckets);
        const bestSlot = bucketEntries.reduce((a, b) => (b[1] > a[1] ? b : a), bucketEntries[0])[0];
        const worstSlot = bucketEntries.reduce((a, b) => (b[1] < a[1] ? b : a), bucketEntries[0])[0];

        const lateCount = list.filter(t => t.lateEntry).length;
        const earlyCount = list.filter(t => t.earlyProfitClose).length;
        const stopOkCount = list.filter(t => t.stopRespected).length;

        return {
            netPnl: +cum.toFixed(2),
            winRate: Math.round((wins / list.length) * 100),
            avgR: +(totalR / list.length).toFixed(2),
            pf: grossLoss > 0 ? +(grossWin / grossLoss).toFixed(2) : +(grossWin > 0 ? 3.5 : 0).toFixed(2),
            maxDd: +maxDd.toFixed(2),
            lateCount,
            earlyCount,
            stopRespectPct: Math.round((stopOkCount / list.length) * 100),
            equityPoints,
            bestSlot,
            worstSlot,
        };
    }, [filteredTrades]);

    // Monthly Calendar aggregation
    const calendarDays = useMemo(() => {
        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const dailyPnl: Record<number, { pnl: number; count: number }> = {};

        activeDataset.forEach(tr => {
            const d = new Date(tr.closedAt);
            const dayNum = d.getDate();
            if (!dailyPnl[dayNum]) dailyPnl[dayNum] = { pnl: 0, count: 0 };
            dailyPnl[dayNum].pnl += tr.pnlUsd;
            dailyPnl[dayNum].count += 1;
        });

        return Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            return { day, data: dailyPnl[day] || null };
        });
    }, [activeDataset]);

    const handleSubmitManual = (e: React.FormEvent) => {
        e.preventDefault();
        const en = parseFloat(entryPrice);
        const ex = parseFloat(exitPrice);
        const sz = parseFloat(sizeUsd);
        const fe = Math.max(0, parseFloat(feesUsd) || 0);
        if (!symbol.trim() || !Number.isFinite(en) || en <= 0 || !Number.isFinite(ex) || ex <= 0 || !Number.isFinite(sz) || sz <= 0) {
            triggerHaptic('error');
            return;
        }
        const rawPnl = side === 'LONG' ? ((ex - en) / en) * sz : ((en - ex) / en) * sz;
        const netPnl = +(rawPnl - fe).toFixed(2);
        const assumedRiskUsd = Math.max(5, sz * 0.02);
        const rMult = +(netPnl / assumedRiskUsd).toFixed(2);
        const nowIso = new Date().toISOString();

        addJournalTrade({
            source: 'MANUAL',
            symbol: symbol.trim().toUpperCase(),
            side,
            timeframe,
            strategyGroup,
            fillTime: nowIso,
            closedAt: nowIso,
            entryPrice: en,
            exitPrice: ex,
            sizeUsd: sz,
            feesUsd: fe,
            pnlUsd: netPnl,
            rMultiple: rMult,
            lateEntry,
            earlyProfitClose,
            stopRespected,
            notes: 'Logged manually in StorkCrypto Journal',
        });

        triggerHaptic('success');
        showToast(copy.savedToast);
        setShowAddForm(false);
    };

    // Equity Curve SVG Path
    const equityPath = useMemo(() => {
        const pts = stats.equityPoints;
        const w = 320;
        const h = 76;
        const minV = Math.min(0, ...pts);
        const maxV = Math.max(10, ...pts);
        const span = Math.max(1, maxV - minV);
        const coords = pts.map((val, idx) => {
            const x = pts.length === 1 ? w : (idx / (pts.length - 1)) * w;
            const y = h - 8 - ((val - minV) / span) * (h - 16);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        });
        return `M ${coords.join(' L ')}`;
    }, [stats.equityPoints]);

    return (
        <div className="space-y-4">
            {/* Header & Log Trade Button */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                    <h2 className="font-orbitron font-black text-sm text-white">{copy.title}</h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">{copy.subtitle}</p>
                </div>
                <button
                    type="button"
                    onClick={() => { triggerHaptic('selection'); setShowAddForm(v => !v); }}
                    className="min-h-[44px] px-4 rounded-xl bg-brand-cyan text-black font-orbitron font-black text-xs shrink-0 transition-colors hover:bg-white"
                >
                    {showAddForm ? copy.closeForm : copy.addTrade}
                </button>
            </div>

            {isDemoPreview && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200">
                    DEMO · {copy.demoBanner}
                </div>
            )}

            {/* Manual Trade Entry Form */}
            {showAddForm && (
                <form
                    onSubmit={handleSubmitManual}
                    className="bg-[#0a1122] border border-brand-cyan/35 rounded-3xl p-4 space-y-3"
                >
                    <div className="grid grid-cols-2 gap-2.5">
                        <label className="block">
                            <span className="text-[10px] font-mono text-slate-400">{copy.symbol}</span>
                            <input
                                type="text"
                                value={symbol}
                                onChange={e => setSymbol(e.target.value)}
                                className="mt-1 w-full min-h-[42px] px-3 rounded-xl bg-black/60 border border-white/15 text-xs font-mono font-bold text-white uppercase"
                                required
                            />
                        </label>
                        <div>
                            <span className="text-[10px] font-mono text-slate-400">{copy.side}</span>
                            <div className="grid grid-cols-2 gap-1.5 mt-1">
                                {(['LONG', 'SHORT'] as const).map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setSide(s)}
                                        className={`min-h-[42px] rounded-xl text-xs font-mono font-black border ${
                                            side === s
                                                ? s === 'LONG'
                                                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                                                    : 'bg-rose-500/25 border-rose-400 text-rose-300'
                                                : 'bg-black/50 border-white/10 text-slate-400'
                                        }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="block">
                            <span className="text-[10px] font-mono text-slate-400">{copy.entry}</span>
                            <input type="number" step="any" value={entryPrice} onChange={e => setEntryPrice(e.target.value)} className="mt-1 w-full min-h-[42px] px-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white tabular-nums" required />
                        </label>
                        <label className="block">
                            <span className="text-[10px] font-mono text-slate-400">{copy.exit}</span>
                            <input type="number" step="any" value={exitPrice} onChange={e => setExitPrice(e.target.value)} className="mt-1 w-full min-h-[42px] px-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white tabular-nums" required />
                        </label>
                        <label className="block">
                            <span className="text-[10px] font-mono text-slate-400">{copy.size}</span>
                            <input type="number" step="any" value={sizeUsd} onChange={e => setSizeUsd(e.target.value)} className="mt-1 w-full min-h-[42px] px-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white tabular-nums" required />
                        </label>
                        <label className="block">
                            <span className="text-[10px] font-mono text-slate-400">{copy.fees}</span>
                            <input type="number" step="any" value={feesUsd} onChange={e => setFeesUsd(e.target.value)} className="mt-1 w-full min-h-[42px] px-2.5 rounded-xl bg-black/60 border border-white/15 text-xs font-mono text-white tabular-nums" />
                        </label>
                    </div>

                    {/* Strategy + TF */}
                    <div className="flex flex-wrap gap-1.5">
                        {(['STORK_SIGNAL', 'MAIN_STRATEGY', 'OTHER'] as const).map(grp => (
                            <button
                                key={grp}
                                type="button"
                                onClick={() => setStrategyGroup(grp)}
                                className={`min-h-[36px] px-3 rounded-lg text-[10px] font-mono font-bold border ${
                                    strategyGroup === grp
                                        ? 'bg-brand-purple text-white border-brand-purple'
                                        : 'bg-black/40 text-slate-400 border-white/10'
                                }`}
                            >
                                {grp === 'STORK_SIGNAL' ? copy.stratStork : grp === 'MAIN_STRATEGY' ? copy.stratMain : copy.stratOther}
                            </button>
                        ))}
                        {(['15m', '1h', '4h'] as TimeframeKey[]).map(tf => (
                            <button
                                key={tf}
                                type="button"
                                onClick={() => setTimeframe(tf)}
                                className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold border ${
                                    timeframe === tf ? 'bg-brand-cyan text-black border-brand-cyan' : 'bg-black/40 text-slate-400 border-white/10'
                                }`}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>

                    {/* Discipline Checkboxes */}
                    <div className="flex flex-wrap gap-3 text-xs text-slate-300 pt-1">
                        <label className="flex items-center gap-2 min-h-[36px] cursor-pointer">
                            <input type="checkbox" checked={lateEntry} onChange={e => setLateEntry(e.target.checked)} className="accent-amber-400 w-4 h-4" />
                            <span>{copy.flagLate}</span>
                        </label>
                        <label className="flex items-center gap-2 min-h-[36px] cursor-pointer">
                            <input type="checkbox" checked={earlyProfitClose} onChange={e => setEarlyProfitClose(e.target.checked)} className="accent-amber-400 w-4 h-4" />
                            <span>{copy.flagEarly}</span>
                        </label>
                        <label className="flex items-center gap-2 min-h-[36px] cursor-pointer">
                            <input type="checkbox" checked={stopRespected} onChange={e => setStopRespected(e.target.checked)} className="accent-emerald-400 w-4 h-4" />
                            <span>{copy.flagStopOk}</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        className="w-full min-h-[46px] rounded-xl bg-emerald-400 hover:bg-emerald-300 text-black font-orbitron font-black text-xs"
                    >
                        {copy.saveTrade}
                    </button>
                </form>
            )}

            {/* Period & Strategy Filters */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
                    {(
                        [
                            { id: '30', label: copy.period30 },
                            { id: '90', label: copy.period90 },
                            { id: '365', label: copy.periodYear },
                            { id: 'ALL', label: copy.periodAll },
                        ] as const
                    ).map(p => (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => { triggerHaptic('selection'); setPeriod(p.id); }}
                            className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold ${
                                period === p.id ? 'bg-brand-cyan text-black' : 'text-slate-400 hover:text-white'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>

                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                    {(
                        [
                            { id: 'ALL', label: copy.stratAll },
                            { id: 'STORK_SIGNAL', label: copy.stratStork },
                            { id: 'MAIN_STRATEGY', label: copy.stratMain },
                            { id: 'OTHER', label: copy.stratOther },
                        ] as const
                    ).map(st => (
                        <button
                            key={st.id}
                            type="button"
                            onClick={() => { triggerHaptic('selection'); setStrategyFilter(st.id); }}
                            className={`min-h-[36px] px-2.5 rounded-lg text-[10px] font-mono font-bold border whitespace-nowrap ${
                                strategyFilter === st.id
                                    ? 'bg-brand-purple text-white border-brand-purple'
                                    : 'bg-black/40 text-slate-400 border-white/10'
                            }`}
                        >
                            {st.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 6 KPI Summary Cards */}
            <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.netResult}</p>
                    <p className={`text-sm font-black mt-0.5 ${stats.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {stats.netPnl >= 0 ? '+' : ''}${stats.netPnl.toFixed(2)}
                    </p>
                </div>
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.winners}</p>
                    <p className="text-sm font-black text-white mt-0.5">{stats.winRate}%</p>
                </div>
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.avgR}</p>
                    <p className={`text-sm font-black mt-0.5 ${stats.avgR >= 0 ? 'text-brand-cyan' : 'text-rose-400'}`}>
                        {stats.avgR >= 0 ? '+' : ''}{stats.avgR}R
                    </p>
                </div>
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.profitFactor}</p>
                    <p className="text-sm font-black text-white mt-0.5">{stats.pf}</p>
                </div>
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.maxDd}</p>
                    <p className="text-sm font-black text-rose-400 mt-0.5">-${stats.maxDd.toFixed(2)}</p>
                </div>
                <div className="bg-[#0a1122]/85 border border-white/10 rounded-2xl p-3">
                    <p className="text-[9px] text-slate-400">{copy.tradesCount}</p>
                    <p className="text-sm font-black text-white mt-0.5">{filteredTrades.length}</p>
                </div>
            </div>

            {/* Equity Curve */}
            <div className="bg-[#0a1122]/85 border border-white/10 rounded-3xl p-4 space-y-2">
                <p className="text-xs font-orbitron font-bold text-white">{copy.equityCurve}</p>
                <svg viewBox="0 0 320 76" className="w-full h-20 block" role="img" aria-label={copy.equityCurve}>
                    <line x1="0" y1="68" x2="320" y2="68" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <path
                        d={equityPath}
                        fill="none"
                        stroke={stats.netPnl >= 0 ? '#00FF9D' : '#FF0055'}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </div>

            {/* Monthly PnL Calendar Grid */}
            <div className="bg-[#0a1122]/85 border border-white/10 rounded-3xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-orbitron font-bold text-white">{copy.calendarTitle}</p>
                    {selectedDay !== null && (
                        <button
                            type="button"
                            onClick={() => setSelectedDay(null)}
                            className="text-[10px] font-mono text-brand-cyan hover:underline min-h-[32px] px-2"
                        >
                            {copy.clearDay}
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-7 gap-1 font-mono tabular-nums">
                    {calendarDays.map(({ day, data }) => {
                        const isSelected = selectedDay === day;
                        const hasProfit = data && data.pnl > 0;
                        const hasLoss = data && data.pnl < 0;
                        return (
                            <button
                                key={day}
                                type="button"
                                onClick={() => {
                                    triggerHaptic('selection');
                                    setSelectedDay(isSelected ? null : day);
                                }}
                                className={`min-h-[44px] rounded-xl p-1 flex flex-col items-center justify-center border text-center transition-all ${
                                    isSelected
                                        ? 'border-brand-cyan ring-1 ring-brand-cyan'
                                        : hasProfit
                                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                        : hasLoss
                                        ? 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                                        : 'bg-black/35 border-white/5 text-slate-500'
                                }`}
                            >
                                <span className="text-[9px] font-bold">{day}</span>
                                {data && (
                                    <span className="text-[8px] font-black leading-tight mt-0.5 truncate max-w-full">
                                        {data.pnl >= 0 ? '+' : ''}{Math.round(data.pnl)}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Execution Discipline Diagnostics */}
            <div className="bg-[#0a1122]/85 border border-white/10 rounded-3xl p-4 space-y-2.5">
                <p className="text-xs font-orbitron font-bold text-white">{copy.disciplineTitle}</p>
                <div className="space-y-2 text-xs font-mono tabular-nums">
                    <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                        <span className="text-slate-300">{copy.lateEntries}</span>
                        <span className={stats.lateCount > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                            {stats.lateCount}×
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                        <span className="text-slate-300">{copy.earlyCloses}</span>
                        <span className={stats.earlyCount > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>
                            {stats.earlyCount}×
                        </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                        <span className="text-slate-300">{copy.stopDiscipline}</span>
                        <span className={stats.stopRespectPct >= 85 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {stats.stopRespectPct}%
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5">
                            <p className="text-[9px] text-emerald-300">{copy.bestWindow}</p>
                            <p className="text-xs font-black text-white mt-0.5">{stats.bestSlot}</p>
                        </div>
                        <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-2.5">
                            <p className="text-[9px] text-rose-300">{copy.worstWindow}</p>
                            <p className="text-xs font-black text-white mt-0.5">{stats.worstSlot}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trade List */}
            <div className="space-y-2">
                <p className="text-xs font-orbitron font-bold text-slate-300 px-1">
                    {copy.recentTrades} ({filteredTrades.length})
                </p>
                {filteredTrades.map(tr => (
                    <div
                        key={tr.id}
                        className="bg-black/45 border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-2 font-mono text-xs tabular-nums"
                    >
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-orbitron font-black text-white">{tr.symbol}</span>
                                <span className={tr.side === 'LONG' ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                    {tr.side}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                    · {tr.timeframe} · {tr.source === 'MANUAL' ? copy.manualTag : copy.syncedTag}
                                </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                                ${tr.entryPrice} → ${tr.exitPrice} · Fee ${tr.feesUsd.toFixed(2)}
                                {tr.lateEntry ? ' · Late' : ''}
                                {tr.earlyProfitClose ? ' · Early Exit' : ''}
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <div className="text-right">
                                <p className={`font-black ${tr.pnlUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {tr.pnlUsd >= 0 ? '+' : ''}${tr.pnlUsd.toFixed(2)}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                    {tr.rMultiple >= 0 ? '+' : ''}{tr.rMultiple}R
                                </p>
                            </div>
                            {!isDemoPreview && (
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptic('light'); deleteJournalTrade(tr.id); }}
                                    aria-label={copy.delete}
                                    className="min-w-[36px] min-h-[36px] rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs"
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TradingJournalPanel;
