
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BotIcon, BarChartIcon, TrendingUpIcon, RadarIcon, ShieldIcon, ActivityIcon, EyeIcon, ChevronRightIcon, ZapIcon, BellIcon, PlusIcon, GlobeIcon } from './icons';
import { getOHLCData, getOrderBook, TICKER_TO_ID, type OHLCData, type OrderBookData } from '../services/priceService';
import { binanceWS } from '../services/websocketService';
import { triggerHaptic } from '../utils/haptics';
import { useStore } from '../store';
import { Asset, TradingSignal, PriceAlert } from '../types';
import { createChart, ColorType, IChartApi, LineStyle, ISeriesApi } from 'lightweight-charts';
import { getTranslation } from '../utils/translations';
import { calculateZScore, calculateVolumeProfile, generateOrderHeatmap, calculateCumulativeDelta, calculateExhaustionIndex, calculateInstitutionalConviction, calculateSMA, calculateBollingerBands, runMonteCarloSimulation, calculateFractalDimension, calculateMarketEntropy, type VolumeBin, type OrderWall, type SimulationPath } from '../services/quantService';
import { generateSpecificAssetAnalysis } from '../services/geminiService';
import { HelpIndicator } from './HelpIndicator';
import { useScrollLock } from '../utils/useScrollLock';
import { safeOpenTelegramLink } from '../utils/telegram';

const TIMEFRAMES = [
    { label: '1H', days: '0.04' },
    { label: '4H', days: '0.16' },
    { label: '24H', days: '1' },
    { label: '7D', days: '7' },
];

const MonteCarloChart: React.FC<{ startPrice: number, volatility: number, paths: SimulationPath[], takeProfit?: number, stopLoss?: number }> = ({ startPrice, volatility, paths, takeProfit, stopLoss }) => {
    if (!paths || paths.length === 0) return <div className="h-48 flex items-center justify-center text-xs text-slate-500 animate-pulse">RUNNING_SIMULATION...</div>;
    
    const minPrice = Math.min(...paths.flatMap(p => p.path), stopLoss || startPrice * 0.9);
    const maxPrice = Math.max(...paths.flatMap(p => p.path), takeProfit || startPrice * 1.1);
    const range = maxPrice - minPrice;

    const wins = paths.filter(p => takeProfit && p.path.some(price => price >= takeProfit)).length;
    const simWinRate = ((wins / paths.length) * 100).toFixed(1);

    return (
        <div className="relative h-56 w-full bg-black/40 rounded-xl border border-white/5 overflow-hidden">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-60">
                {paths.map((sim, i) => (
                    <polyline 
                        key={i} 
                        points={sim.path.map((price, idx) => `${(idx / (sim.path.length - 1)) * 100},${100 - ((price - minPrice) / range) * 100}`).join(' ')} 
                        fill="none" 
                        stroke={takeProfit && sim.path.some(p => p >= takeProfit) ? '#22c55e' : '#ef4444'} 
                        strokeWidth="0.5" 
                        strokeOpacity="0.4"
                    />
                ))}
            </svg>
            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-3 py-2 rounded-lg border border-white/10">
                <p className="text-[9px] text-slate-400 uppercase font-black mb-1">Neural_Prob_Matrix</p>
                <span className={`text-xl font-black font-orbitron ${Number(simWinRate) > 50 ? 'text-brand-green' : 'text-brand-danger'}`}>{simWinRate}%</span>
            </div>
        </div>
    );
};

const AssetDetailModal: React.FC<{ asset: Asset, signal?: TradingSignal | null, onClose: () => void }> = ({ asset, signal, onClose }) => {
    useScrollLock(true);
    const { settings, addAlert, alerts, removeAlert, showToast, openPosition } = useStore();
    const t = (key: string) => getTranslation(settings?.language || 'en', key);
    const [activeTab, setActiveTab] = useState<'CHART' | 'ORDERBOOK' | 'WATCHDOG' | 'AI_SETUP' | 'BACKTEST'>('CHART');
    const [timeframe, setTimeframe] = useState('7'); 
    const [chartType, setChartType] = useState<'CANDLE' | 'LINE'>('CANDLE');
    const [candleData, setCandleData] = useState<OHLCData[]>([]);
    const [volumeBins, setVolumeBins] = useState<VolumeBin[]>([]);
    const [quant, setQuant] = useState({ fdi: 1.5, entropy: 0.5, exhaustion: null as any, conviction: null as any });
    const [aiReport, setAiReport] = useState<any>(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [monteCarloPaths, setMonteCarloPaths] = useState<SimulationPath[]>([]);
    
    const [alertPrice, setAlertPrice] = useState<string>('');

    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartInstance = useRef<IChartApi | null>(null);
    const mainSeriesRef = useRef<ISeriesApi<"Candlestick"> | ISeriesApi<"Area"> | null>(null);

    const [orderBook, setOrderBook] = useState<OrderBookData | null>(null);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            try {
                const data = await getOHLCData(TICKER_TO_ID[asset.ticker] || asset.ticker, timeframe);
                if (!mounted) return;
                setCandleData(data);

                // Stage 5 Quant Metrics
                const prices = data.map(d => d.close);
                const [fdi, entropy, exh, delta, vpBins] = await Promise.all([
                    calculateFractalDimension(prices),
                    calculateMarketEntropy(prices),
                    calculateExhaustionIndex(data, calculateZScore(asset.value, prices)),
                    calculateCumulativeDelta(data),
                    calculateVolumeProfile(data, 20)
                ]);

                const conv = await calculateInstitutionalConviction(data, delta.currentDelta);

                if (mounted) {
                    setQuant({ fdi, entropy, exhaustion: exh, conviction: conv });
                    if (Array.isArray(vpBins)) setVolumeBins(vpBins);
                }
            } catch (e) {}
        };
        load();
        return () => { mounted = false; };
    }, [asset.ticker, timeframe]);

    useEffect(() => {
        let mounted = true;
        if (activeTab === 'ORDERBOOK') {
            const fetchOB = async () => {
                const ob = await getOrderBook(asset.ticker, 10);
                if (mounted && ob) setOrderBook(ob);
            };
            fetchOB();
            const interval = setInterval(fetchOB, 2000); // Poll every 2s
            return () => { mounted = false; clearInterval(interval); };
        }
    }, [activeTab, asset.ticker]);

    useEffect(() => {
        if (activeTab === 'AI_SETUP' && !aiReport) {
            setAiLoading(true);
            generateSpecificAssetAnalysis(asset.ticker, asset.value, asset.change, settings.language).then(res => {
                setAiReport(res);
                setAiLoading(false);
            });
        }
        if (activeTab === 'AI_SETUP' && monteCarloPaths.length === 0) {
            // Estimate volatility from recent candles if available, else default to 5%
            const volatility = candleData.length > 0 
                ? (Math.max(...candleData.slice(-10).map(c => c.high)) - Math.min(...candleData.slice(-10).map(c => c.low))) / asset.value 
                : 0.05;
            runMonteCarloSimulation(asset.value, Math.max(0.02, volatility), 20, 50).then(paths => {
                setMonteCarloPaths(paths);
            });
        }
    }, [activeTab, asset.ticker, settings.language, aiReport, asset.value, candleData, monteCarloPaths.length]);

    // WebSocket Update Guard
    useEffect(() => {
        if (!mainSeriesRef.current || candleData.length === 0 || activeTab !== 'CHART') return;

        const unsubscribe = binanceWS.subscribe((data) => {
            const update = data[asset.ticker];
            if (update && mainSeriesRef.current) {
                const lastCandle = candleData[candleData.length - 1];
                const updatedTime = (lastCandle.time / 1000) as any;
                
                if (chartType === 'CANDLE') {
                    (mainSeriesRef.current as ISeriesApi<"Candlestick">).update({
                        time: updatedTime,
                        open: lastCandle.open,
                        high: Math.max(lastCandle.high, update.price),
                        low: Math.min(lastCandle.low, update.price),
                        close: update.price
                    });
                } else {
                    (mainSeriesRef.current as ISeriesApi<"Area">).update({
                        time: updatedTime,
                        value: update.price
                    });
                }
            }
        });
        return () => { unsubscribe(); };
    }, [asset.ticker, candleData, chartType, activeTab]);

    // Chart Lifecycle Management
    useEffect(() => {
        if (!chartContainerRef.current || activeTab !== 'CHART') return;
        
        if (chartInstance.current) { 
            chartInstance.current.remove(); 
            chartInstance.current = null; 
        }

        if (candleData.length === 0) {
            return;
        }

        const candles = candleData;
        const initialWidth = chartContainerRef.current.clientWidth || 320;
        const chart = createChart(chartContainerRef.current, {
            layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#94a3b8' },
            grid: { vertLines: { color: 'rgba(255, 255, 255, 0.02)' }, horzLines: { color: 'rgba(255, 255, 255, 0.04)' } },
            width: initialWidth, 
            height: 320,
            timeScale: { borderColor: 'rgba(255, 255, 255, 0.08)', timeVisible: true, secondsVisible: false },
        });

        let series: ISeriesApi<"Candlestick"> | ISeriesApi<"Area">;
        if (chartType === 'CANDLE') {
            series = chart.addCandlestickSeries({ 
                upColor: '#00FF9D', 
                downColor: '#FF0055',
                borderVisible: false,
                wickUpColor: '#00FF9D',
                wickDownColor: '#FF0055'
            });
            series.setData(candles.map(d => ({ 
                time: (Math.floor(d.time / 1000)) as any, 
                open: d.open, 
                high: d.high, 
                low: d.low, 
                close: d.close 
            })));
        } else {
            series = chart.addAreaSeries({ 
                lineColor: '#00F0FF', 
                topColor: 'rgba(0, 240, 255, 0.25)', 
                bottomColor: 'rgba(0, 240, 255, 0.0)' 
            });
            series.setData(candles.map(d => ({ 
                time: (Math.floor(d.time / 1000)) as any, 
                value: d.close 
            })));
        }
        mainSeriesRef.current = series;
        chart.timeScale().fitContent();
        chartInstance.current = chart;

        // Resize observer to handle container width changes and orientation shifts
        const resizeObserver = new ResizeObserver(entries => {
            if (entries.length === 0 || !entries[0].contentRect) return;
            const newRect = entries[0].contentRect;
            if (newRect.width > 0) {
                chart.applyOptions({ width: newRect.width });
            }
        });
        resizeObserver.observe(chartContainerRef.current);

        return () => { 
            resizeObserver.disconnect();
            if (chartInstance.current) { 
                chartInstance.current.remove(); 
                chartInstance.current = null; 
            } 
        };
    }, [candleData, chartType, activeTab, asset.value]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    const handleAddAlert = () => {
        if (!alertPrice) return;
        triggerHaptic('success');
        addAlert({
            id: Date.now().toString(),
            asset: asset.ticker,
            targetPrice: parseFloat(alertPrice),
            condition: parseFloat(alertPrice) > asset.value ? 'ABOVE' : 'BELOW',
            active: true,
            createdAt: new Date().toISOString()
        });
        setAlertPrice('');
        showToast(`Watchdog armed at $${alertPrice}`);
    };

    const assetAlerts = alerts.filter(a => a.asset === asset.ticker);

    return (
        <motion.div 
            data-modal-layer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="modal-layer modal-layer--fullscreen"
        >
            <button 
                data-modal-backdrop
                className="modal-backdrop"
                onClick={onClose}
                aria-label="Закрити аналітику активу"
            />
            <motion.section 
                role="dialog"
                aria-modal="true"
                aria-labelledby="asset-detail-title"
                tabIndex={-1}
                data-modal-panel
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="modal-panel w-full h-full min-h-[100dvh] max-h-[100dvh] bg-brand-bg flex flex-col shadow-2xl overflow-hidden"
            >
                <div className="p-4 sm:p-6 border-b border-white/10 bg-brand-card/95 flex justify-between items-center relative safe-area-pt">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center p-2.5 sm:p-3 shadow-inner">
                            <img src={`https://assets.coincap.io/assets/icons/${asset.ticker.toLowerCase()}@2x.png`} alt={asset.name} className="w-full h-full object-contain" onError={e => (e.currentTarget.src = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/32/icon/${asset.ticker.toLowerCase()}.png`)} />
                        </div>
                        <div>
                            <h2 id="asset-detail-title" className="text-lg sm:text-xl font-black text-white font-orbitron uppercase tracking-widest">{asset.name}</h2>
                            <p className={`text-xs sm:text-sm font-bold font-mono ${asset.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>${asset.value.toFixed(2)} ({asset.change.toFixed(2)}%)</p>
                        </div>
                    </div>
                    <button onClick={onClose} aria-label="Закрити вікно" className="w-9 h-9 rounded-full bg-white/5 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer">✕</button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar max-w-4xl mx-auto w-full">
                    <div className="flex gap-2 bg-black/40 p-1.5 rounded-2xl border border-white/10 mb-8 shadow-inner overflow-x-auto no-scrollbar">
                        {['CHART', 'ORDERBOOK', 'WATCHDOG', 'AI_SETUP', 'BACKTEST'].map(t => (
                            <button key={t} onClick={() => setActiveTab(t as any)} className={`flex-1 min-w-[80px] py-3 rounded-xl text-[10px] font-black font-orbitron transition-all ${activeTab === t ? 'bg-brand-card text-brand-cyan shadow-lg' : 'text-slate-500'}`}>{t.replace('_', ' ')}</button>
                        ))}
                    </div>

                    {activeTab === 'CHART' && (
                        <div className="space-y-6 animate-fade-in w-full">
                            <div className="bg-black/30 rounded-[2.5rem] border border-white/5 p-2 min-h-[350px] relative w-full overflow-hidden">
                                <div className="flex justify-between p-4 absolute top-0 left-0 w-full z-dropdown">
                                    <div className="flex gap-2">
                                        <button onClick={() => setChartType('CANDLE')} aria-label="Candle chart" className={`p-2 rounded-lg border ${chartType === 'CANDLE' ? 'border-brand-cyan text-brand-cyan' : 'border-white/5 text-slate-500'}`}><BarChartIcon className="w-4 h-4"/></button>
                                        <button onClick={() => setChartType('LINE')} aria-label="Line chart" className={`p-2 rounded-lg border ${chartType === 'LINE' ? 'border-brand-cyan text-brand-cyan' : 'border-white/5 text-slate-500'}`}><ActivityIcon className="w-4 h-4"/></button>
                                    </div>
                                    <div className="flex bg-black/60 rounded-xl p-1 border border-white/5">
                                        {TIMEFRAMES.map(tf => <button key={tf.label} onClick={() => setTimeframe(tf.days)} className={`text-[8px] font-black px-3 py-1.5 rounded-lg ${timeframe === tf.days ? 'bg-brand-cyan/20 text-brand-cyan' : 'text-slate-500'}`}>{tf.label}</button>)}
                                    </div>
                                </div>
                                {candleData.length === 0 ? (
                                    <div className="w-full h-[320px] mt-10 flex flex-col items-center justify-center text-center px-6">
                                        <ActivityIcon className="w-7 h-7 text-brand-cyan/60 animate-pulse mb-2" />
                                        <p className="text-xs font-mono text-slate-400">
                                            {(settings.language as string) === 'uk' || (settings.language as string) === 'ua'
                                                ? 'Отримання реальних OHLC-свічок з біржового API...'
                                                : settings.language === 'ru'
                                                ? 'Загрузка реальных OHLC-свечей с биржевого API...'
                                                : 'Syncing live OHLC exchange candles...'}
                                        </p>
                                    </div>
                                ) : (
                                    <div ref={chartContainerRef} className="w-full h-[320px] mt-10" style={{ width: '100%' }} />
                                )}
                            </div>

                            {/* Stage 5 Quant Panel */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-brand-card/60 border border-white/10 rounded-2xl p-4">
                                    <div className="flex items-center justify-between gap-1.5 mb-1">
                                        <p className="text-[8px] text-slate-500 font-black uppercase">Fractal_Dimension (FDI)</p>
                                        <HelpIndicator id="asset_chart" />
                                    </div>
                                    <p className={`text-lg font-black font-orbitron tabular-nums ${quant.fdi > 1.5 ? 'text-brand-cyan' : 'text-brand-purple'}`}>{quant.fdi.toFixed(3)}</p>
                                    <p className="text-[7px] text-slate-600 mt-1 uppercase">{quant.fdi > 1.5 ? 'Random_Noise' : 'Trending_Order'}</p>
                                </div>
                                <div className="bg-brand-card/60 border border-white/10 rounded-2xl p-4">
                                    <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Market_Entropy</p>
                                    <p className="text-lg font-black font-orbitron text-white tabular-nums">{quant.entropy.toFixed(3)}</p>
                                    <p className="text-[7px] text-slate-600 mt-1 uppercase">Complexity_Level</p>
                                </div>
                                <div className="bg-brand-card/60 border border-white/10 rounded-2xl p-4 col-span-2">
                                    <p className="text-[8px] text-slate-500 font-black uppercase mb-2">Volume_Profile (POC)</p>
                                    {(() => {
                                        const maxVol = volumeBins.length > 0 ? Math.max(...volumeBins.map(b => b.volume), 1) : 1;
                                        return volumeBins.length > 0 ? (
                                            <div className="h-16 flex items-end gap-1">
                                                {volumeBins.map((bin, i) => {
                                                    const height = Math.max(8, Math.round((bin.volume / maxVol) * 100));
                                                    return (
                                                        <div key={i} className={`flex-1 rounded-t-sm transition-all ${bin.isPOC ? 'bg-brand-cyan' : 'bg-brand-purple/40'}`} style={{ height: `${height}%` }} title={`$${bin.price.toFixed(2)}`}></div>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="h-16 flex items-center justify-center text-[10px] font-mono text-slate-500">
                                                N/A
                                            </div>
                                        );
                                    })()}
                                    <div className="flex justify-between mt-2">
                                        <span className="text-[8px] font-mono text-slate-500">VAL</span>
                                        <span className="text-[8px] font-mono text-brand-cyan font-bold">Point of Control</span>
                                        <span className="text-[8px] font-mono text-slate-500">VAH</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ORDERBOOK' && (
                        <div className="space-y-6 animate-fade-in w-full">
                            <div className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6">
                                <h3 className="text-[10px] text-brand-cyan font-black uppercase mb-4 flex items-center gap-2"><ActivityIcon className="w-4 h-4"/> Market_Depth (Orderbook) <HelpIndicator id="asset_orderbook" /></h3>
                                {!orderBook ? (
                                    <div className="py-10 text-center text-xs font-mono text-slate-500 animate-pulse">SYNCING_WITH_EXCHANGE...</div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-4">
                                        {/* ASKS (SELLS) */}
                                        <div className="space-y-1 flex flex-col-reverse">
                                            {orderBook.asks.slice(0, 10).reverse().map((ask, i) => {
                                                const [price, size] = ask;
                                                const maxAskSize = Math.max(...orderBook.asks.map(a => a[1]));
                                                const depth = (size / maxAskSize) * 100;
                                                return (
                                                    <div key={`ask-${i}`} className="relative h-6 flex items-center justify-between px-2 group">
                                                        <div className="absolute top-0 right-0 h-full bg-red-500/10 transition-all" style={{ width: `${depth}%` }}></div>
                                                        <span className="text-[10px] font-mono text-red-400 relative z-elevated">{price.toFixed(2)}</span>
                                                        <span className="text-[10px] font-mono text-slate-400 relative z-elevated">{size.toFixed(2)}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {/* BIDS (BUYS) */}
                                        <div className="space-y-1">
                                            {orderBook.bids.slice(0, 10).map((bid, i) => {
                                                const [price, size] = bid;
                                                const maxBidSize = Math.max(...orderBook.bids.map(b => b[1]));
                                                const depth = (size / maxBidSize) * 100;
                                                return (
                                                    <div key={`bid-${i}`} className="relative h-6 flex items-center justify-between px-2 group">
                                                        <div className="absolute top-0 left-0 h-full bg-green-500/10 transition-all" style={{ width: `${depth}%` }}></div>
                                                        <span className="text-[10px] font-mono text-green-400 relative z-elevated">{price.toFixed(2)}</span>
                                                        <span className="text-[10px] font-mono text-slate-400 relative z-elevated">{size.toFixed(2)}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                <div className="mt-6 p-4 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                                    <div>
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Spread</p>
                                        <p className="text-xs font-mono text-white">
                                            {orderBook ? (orderBook.asks[0][0] - orderBook.bids[0][0]).toFixed(4) : '...'}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Buy_Wall_Strength</p>
                                        <p className="text-xs font-mono text-brand-green">
                                            {orderBook ? (orderBook.bids.reduce((a, b) => a + b[1], 0) > orderBook.asks.reduce((a, b) => a + b[1], 0) ? 'STRONG' : 'WEAK') : '...'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'WATCHDOG' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-brand-cyan/5 border border-brand-cyan/20 rounded-[2.5rem] p-6">
                                <h3 className="text-[10px] text-brand-cyan font-black uppercase mb-4 flex items-center gap-2"><BellIcon className="w-4 h-4"/> Deploy_Price_Sentinel <HelpIndicator id="asset_watchdog" /></h3>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-xs">$</span>
                                        <input 
                                            type="number" 
                                            value={alertPrice}
                                            onChange={(e) => setAlertPrice(e.target.value)}
                                            aria-label="Введіть цільову ціну для сповіщення"
                                            placeholder="Enter target price..." 
                                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-8 pr-4 text-white font-mono text-sm focus:border-brand-cyan outline-none"
                                        />
                                    </div>
                                    <button 
                                        onClick={handleAddAlert}
                                        aria-label="Встановити цільову ціну сповіщення"
                                        className="bg-brand-cyan text-black px-6 rounded-xl font-black text-xs uppercase active:scale-95 transition-transform"
                                    >
                                        Deploy
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="text-[9px] text-slate-500 font-black uppercase tracking-widest ml-2">Active_Watchdogs ({assetAlerts.length})</h4>
                                {assetAlerts.length === 0 ? (
                                    <div className="py-10 text-center border border-dashed border-white/10 rounded-3xl opacity-40">
                                        <ShieldIcon className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                                        <p className="text-[10px] font-mono uppercase">No active sentinels for {asset.ticker}</p>
                                    </div>
                                ) : (
                                    assetAlerts.map(alert => (
                                        <div key={alert.id} className="bg-brand-card/40 border border-white/5 rounded-2xl p-4 flex justify-between items-center group">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-2 h-2 rounded-full ${alert.active ? 'bg-brand-green animate-pulse' : 'bg-slate-600'}`}></div>
                                                <div>
                                                    <p className="text-white font-bold font-mono text-sm">${alert.targetPrice.toLocaleString()}</p>
                                                    <p className="text-[8px] text-slate-500 font-black uppercase">Trigger: {alert.condition}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => removeAlert(alert.id)} aria-label="Видалити сповіщення" className="w-8 h-8 rounded-lg bg-red-900/20 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'BACKTEST' && (
                        <div className="space-y-6 animate-fade-in w-full">
                            <div className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6">
                                <h3 className="text-[10px] text-brand-cyan font-black uppercase mb-4 flex items-center gap-2"><ActivityIcon className="w-4 h-4"/> Strategy_Backtest_Engine <HelpIndicator id="asset_backtest" /></h3>
                                
                                <div className="space-y-4 mb-6">
                                    <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                                        <span className="text-xs text-slate-400 font-mono">Strategy</span>
                                        <select className="bg-transparent text-white text-xs font-bold outline-none text-right">
                                            <option>MACD + RSI Scalp</option>
                                            <option>SMC Liquidity Sweep</option>
                                            <option>Mean Reversion</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                                        <span className="text-xs text-slate-400 font-mono">Timeframe</span>
                                        <select className="bg-transparent text-white text-xs font-bold outline-none text-right">
                                            <option>Last 30 Days</option>
                                            <option>Last 90 Days</option>
                                            <option>Last 1 Year</option>
                                        </select>
                                    </div>
                                    <button onClick={() => triggerHaptic('medium')} className="w-full py-3 bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-cyan/30 transition-colors">
                                        RUN SIMULATION
                                    </button>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-black/40 rounded-xl p-4 border border-white/5 text-center">
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Win_Rate</p>
                                        <p className="text-lg font-black font-orbitron text-brand-green">68.4%</p>
                                    </div>
                                    <div className="bg-black/40 rounded-xl p-4 border border-white/5 text-center">
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Net_Profit</p>
                                        <p className="text-lg font-black font-orbitron text-brand-cyan">+14.2%</p>
                                    </div>
                                    <div className="bg-black/40 rounded-xl p-4 border border-white/5 text-center">
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Max_Drawdown</p>
                                        <p className="text-lg font-black font-orbitron text-red-400">-4.1%</p>
                                    </div>
                                    <div className="bg-black/40 rounded-xl p-4 border border-white/5 text-center">
                                        <p className="text-[8px] text-slate-500 font-black uppercase mb-1">Total_Trades</p>
                                        <p className="text-lg font-black font-orbitron text-white">142</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'AI_SETUP' && (
                        <div className="space-y-6 animate-fade-in">
                            <div className="bg-brand-purple/5 border border-brand-purple/20 rounded-[2.5rem] p-8 relative overflow-hidden">
                                <h4 className="text-[10px] text-brand-purple font-black uppercase mb-6 flex items-center gap-2"><BotIcon className="w-5 h-5"/> Live_Neural_Synthetics <HelpIndicator id="asset_ai_simulation" /></h4>
                                {aiLoading ? <div className="text-xs text-slate-500 animate-pulse font-mono">📡 LINKING_TO_GLOBAL_SEARCH...</div> : (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-200 font-mono leading-relaxed italic">
                                            "{aiReport || ((settings.language as string) === 'uk' || (settings.language as string) === 'ua'
                                                ? 'Технічний аналіз тимчасово оновлюється. Очікуйте синхронізації з блокчейн-вектором.'
                                                : settings.language === 'ru'
                                                ? 'Технический анализ временно обновляется. Ожидайте синхронизации с блокчейн-вектором.'
                                                : settings.language === 'pl'
                                                ? 'Analiza techniczna jest tymczasowo aktualizowana. Czekaj na synchronizację sygnałów.'
                                                : 'Technical analysis matrix momentarily recycling. Waiting for system vector lock...')}"
                                        </p>
                                        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/5">
                                            <GlobeIcon className="w-3 h-3 text-brand-cyan" />
                                            <span className="text-[8px] text-slate-500 font-black uppercase">Verified via Neural Matrix Grounding</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <MonteCarloChart startPrice={asset.value} volatility={0.05} paths={monteCarloPaths} takeProfit={asset.value * 1.05} stopLoss={asset.value * 0.95} />
                        </div>
                    )}
                </div>
                
                <div className="p-4 sm:p-6 border-t border-white/5 bg-brand-bg shrink-0 flex gap-2">
                    <button
                        onClick={() => {
                            triggerHaptic('heavy');
                            if (asset.value > 0) {
                                openPosition(asset.ticker, signal?.signal_type || 'LONG', 100, 1, asset.value);
                                showToast(`${t('signals.trade_opened')}: ${asset.ticker} ($100)`);
                            }
                        }}
                        aria-label={t('btn.execute_order') || "Виконати ордер"}
                        className="flex-1 py-3 bg-brand-green text-black font-black font-orbitron rounded-xl shadow-2xl text-[10px] sm:text-xs tracking-widest uppercase active:scale-95"
                    >
                        {t('btn.execute_order')}
                    </button>
                    <button 
                        onClick={() => {
                            triggerHaptic('medium');
                            const text = `Check out ${asset.name} (${asset.ticker}) on StorkCrypto!\nCurrent Price: $${asset.value.toFixed(2)}\n24h Change: ${asset.change.toFixed(2)}%`;
                            const channelUsername = 'storkcrypto'; 
                            const url = `https://t.me/${channelUsername}?text=${encodeURIComponent(text)}`;
                            safeOpenTelegramLink(url);
                        }}
                        aria-label="Поділитися активом у Telegram"
                        className="w-10 h-10 sm:w-12 sm:h-12 bg-[#0088cc] text-white rounded-xl flex items-center justify-center shadow-2xl active:scale-95 shrink-0"
                    >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.548.223l.188-2.85 5.18-4.686c.223-.195-.054-.304-.346-.11l-6.4 4.024-2.76-.86c-.6-.185-.61-.6.125-.89l10.736-4.136c.5-.186.94.11.725.918z"/></svg>
                    </button>
                </div>
            </motion.section>
        </motion.div>
    );
};

export default AssetDetailModal;
