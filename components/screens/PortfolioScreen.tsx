
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlusIcon, ActivityIcon, ShieldIcon, PieChartIcon, ChevronRightIcon, RadarIcon } from '../icons';
import { Asset, type Language } from '../../types';
import AddAssetModal from '../AddAssetModal';
import { useStore } from '../../store';
import NumberTicker from '../NumberTicker';
import { binanceWS } from '../../services/websocketService';
import { triggerHaptic } from '../../utils/haptics';
import { TacticalBackground } from '../TacticalBackground';
import { PortfolioTools } from '../PortfolioTools';
import { getTranslation } from '../../utils/translations';
import UpgradeBanner from '../UpgradeBanner';
import Skeleton from '../Skeleton';
import { PortfolioDistributionChart } from '../PortfolioDistributionChart';
import { HelpIndicator } from '../HelpIndicator';
import { getTonConnectUI } from '../../services/tonConnectService';
import { safeOpenTelegramLink } from '../../utils/telegram';
import { useIsConnectionRestored, useTonAddress, useTonWallet } from '@tonconnect/ui-react';
import TradingJournalPanel from '../TradingJournalPanel';

// OPTIMIZATION: Memoized component to prevent re-renders on parent state changes
const AssetEntry = React.memo(({ asset, totalPortfolioValue, t }: { asset: Asset, totalPortfolioValue: number, t: (key: string) => string }) => {
    const allocation = totalPortfolioValue > 0 ? (asset.value / totalPortfolioValue) * 100 : 0;
    
    return (
        <div className="relative overflow-hidden rounded-2xl bg-[#0f172a]/60 border border-white/5 mb-2 group hover:border-brand-cyan/30 transition-all active:scale-[0.99]">
            <div className="flex items-center justify-between p-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center p-1.5">
                        <img 
                            src={asset.icon?.startsWith('http') ? asset.icon : `https://assets.coincap.io/assets/icons/${asset.ticker.toLowerCase()}@2x.png`} 
                            alt={asset.ticker}
                            className="w-full h-full object-contain rounded-full" 
                            onError={(e) => { e.currentTarget.src = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/32/icon/${asset.ticker.toLowerCase()}.png`; }}
                        />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-white font-bold text-sm font-orbitron tracking-wide">{asset.ticker}</h3>
                            {allocation > 20 && <span className="text-[7px] font-black bg-white/10 text-slate-300 px-1 rounded">MAJOR</span>}
                        </div>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{asset.amount.toLocaleString()} {t('portfolio.units')}</p>
                    </div>
                </div>
                
                <div className="text-right">
                    <p className="text-white font-bold font-mono text-sm">${asset.value.toLocaleString(undefined, {maximumFractionDigits: 2})}</p>
                    <span className={`text-[9px] font-bold ${asset.change >= 0 ? 'text-brand-green' : 'text-brand-danger'}`}>
                        {asset.change > 0 ? '+' : ''}{Math.abs(asset.change).toFixed(2)}%
                    </span>
                </div>
            </div>
            
            {/* Allocation Line */}
            <div className="absolute bottom-0 left-0 h-[2px] bg-brand-cyan/50" style={{ width: `${allocation}%` }}></div>
        </div>
    );
});

const PortfolioScreen: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const { assets, positions = [], userStats, updateAssetPrice, wallet, addAsset, syncChainAssets, disconnectWallet, closePosition, settings, showToast } = useStore();
    const lang: Language = (settings.language as string) === 'ua' ? 'uk' : (settings.language || 'uk');
    const t = (key: string) => getTranslation(lang, key);
    const [balanceType, setBalanceType] = useState<'NEURAL' | 'MAINNET' | 'JOURNAL'>('NEURAL');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const journalTabLabel = lang === 'uk' ? 'ЖУРНАЛ' : lang === 'pl' ? 'DZIENNIK' : lang === 'ru' ? 'ЖУРНАЛ' : 'JOURNAL';

    const shortenTonAddress = (addr: string | null) => {
        if (!addr) return '';
        if (addr.length <= 12) return addr;
        return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
    };
    
    const isConnectionRestored = useIsConnectionRestored();
    const tonAddress = useTonAddress();
    const tonWallet = useTonWallet();
    const effectiveAddress = tonAddress || wallet.address;
    const isTonConnected = Boolean(effectiveAddress && (wallet.isConnected || tonWallet));

    useEffect(() => {
        if (tonAddress && !wallet.isConnected) {
            useStore.getState().connectWallet(tonAddress, tonWallet?.device?.appName || 'TON Wallet', 'TON');
        }
    }, [tonAddress, tonWallet, wallet.isConnected]);

    const isSyncing = wallet.isSyncing && balanceType === 'MAINNET';

    const [walletConnectState, setWalletConnectState] = useState<'disconnected' | 'opening chooser' | 'connecting' | 'connected' | 'cancelled' | 'failed' | 'disconnected again'>('disconnected');

    useEffect(() => {
        if (isTonConnected) {
            setWalletConnectState('connected');
        } else if (walletConnectState === 'connected') {
            setWalletConnectState('disconnected again');
        }
    }, [isTonConnected]);

    useEffect(() => {
        const unsubscribe = binanceWS.subscribe((data) => {
            const currentAssets = useStore.getState().assets || [];
            currentAssets.forEach(asset => {
                const liveData = data[asset.ticker];
                if (liveData) updateAssetPrice(asset.ticker, liveData.price, liveData.change);
            });
        });
        return () => { unsubscribe(); };
    }, [updateAssetPrice]);

    const totalValue = useMemo(() => {
        // If Mainnet, recalculate based on current prices * amounts in store
        if (balanceType === 'MAINNET') {
            if (!wallet.isConnected) return 0;
            return assets.reduce((sum, a) => sum + a.value, 0);
        }
        // Neural (Demo) Balance
        return assets.reduce((sum, a) => sum + a.value, 0);
    }, [assets, balanceType, wallet]);

    const handleRefresh = async () => {
        if (balanceType === 'MAINNET' && wallet.isConnected) {
            triggerHaptic('medium');
            setIsRefreshing(true);
            await syncChainAssets();
            setIsRefreshing(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-modal bg-brand-bg flex flex-col overflow-hidden h-[100dvh] w-full"
        >
            <TacticalBackground />
            
            <div className="safe-area-pt bg-brand-card/90 backdrop-blur-2xl border-b border-white/10 px-6 py-5 flex items-center justify-between shrink-0 relative z-elevated">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => { triggerHaptic('light'); onClose?.(); }}
                        aria-label={t('common.back') || 'Back'}
                        className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 active:scale-90 transition-all shadow-lg"
                    >
                        <ChevronRightIcon className="w-6 h-6 rotate-180" />
                    </button>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <h1 className="font-orbitron text-lg font-black text-white tracking-widest uppercase italic">{t('portfolio.title')}</h1>
                            <HelpIndicator id="portfolio_tracker" />
                        </div>
                        <p className="text-[8px] text-brand-cyan font-mono animate-pulse uppercase">{t('portfolio.secure_storage')}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    {balanceType === 'MAINNET' && (
                        <button 
                            onClick={handleRefresh} 
                            aria-label="Оновити баланс ончейн"
                            className={`w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-brand-cyan shadow-lg ${isRefreshing ? 'animate-spin' : ''}`}
                        >
                            <RadarIcon className="w-4 h-4" />
                        </button>
                    )}
                    <button 
                        onClick={() => { triggerHaptic('medium'); setIsAddModalOpen(true); }} 
                        aria-label={t('portfolio.add_asset') || 'Додати актив'}
                        className="w-8 h-8 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 flex items-center justify-center text-brand-cyan shadow-lg"
                    >
                        <PlusIcon className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 relative z-10 pt-6 pb-32">
                <UpgradeBanner />
                
                <div className="flex p-1 bg-black/40 rounded-xl border border-white/5 mb-6 shadow-inner mx-2" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={balanceType === 'NEURAL'}
                        onClick={() => { triggerHaptic('selection'); setBalanceType('NEURAL'); }}
                        className={`flex-1 py-2.5 min-h-[40px] rounded-lg text-[9px] font-black font-orbitron transition-all uppercase tracking-wider ${balanceType === 'NEURAL' ? 'bg-brand-cyan text-black shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        {t('portfolio.neural_demo')}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={balanceType === 'MAINNET'}
                        onClick={() => { triggerHaptic('selection'); setBalanceType('MAINNET'); }}
                        className={`flex-1 py-2.5 min-h-[40px] rounded-lg text-[9px] font-black font-orbitron transition-all uppercase tracking-wider ${balanceType === 'MAINNET' ? 'bg-brand-green text-black shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        {t('portfolio.mainnet_ton')}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={balanceType === 'JOURNAL'}
                        onClick={() => { triggerHaptic('selection'); setBalanceType('JOURNAL'); }}
                        className={`flex-1 py-2.5 min-h-[40px] rounded-lg text-[9px] font-black font-orbitron transition-all uppercase tracking-wider ${balanceType === 'JOURNAL' ? 'bg-brand-purple text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                    >
                        {journalTabLabel}
                    </button>
                </div>

                {balanceType === 'JOURNAL' ? (
                    <div className="px-2">
                        <TradingJournalPanel language={lang} />
                    </div>
                ) : (
                <>
                <div className="relative mb-8 text-center bg-gradient-to-b from-brand-card/60 to-black/60 border border-white/10 rounded-[2rem] p-8 shadow-2xl overflow-hidden group mx-2">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-cyan/5 blur-3xl rounded-full pointer-events-none"></div>
                    
                    <div className="flex flex-col items-center">
                        <PortfolioDistributionChart assets={assets} />
                        
                        <div className="mt-4">
                            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] font-orbitron mb-2 flex items-center justify-center gap-2">
                                <PieChartIcon className="w-3 h-3 text-brand-cyan" /> {t('portfolio.net_worth')}
                            </p>
                            <div className="text-white font-black text-4xl tracking-tighter font-orbitron drop-shadow-md">
                                {isSyncing ? (
                                    <Skeleton className="w-32 h-10 mx-auto rounded-lg" />
                                ) : (
                                    <NumberTicker value={totalValue} prefix="$" fractionDigits={2} />
                                )}
                            </div>
                        </div>
                    </div>
                    {balanceType === 'MAINNET' && (
                        <div className="mt-5 space-y-3">
                            {isTonConnected ? (
                                <div className="p-4 rounded-2xl bg-black/60 border border-brand-cyan/30 text-left space-y-3 font-mono text-xs shadow-[0_0_20px_rgba(0,240,255,0.08)]">
                                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                            <span className="text-emerald-400 font-bold font-orbitron text-[11px] uppercase tracking-wider">{t('portfolio.ton_connected')}</span>
                                        </div>
                                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5 font-mono">
                                            {tonWallet?.device?.appName || wallet.walletType || 'TON Wallet'}
                                        </span>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">{t('portfolio.ton_address')}</span>
                                            <code className="text-white font-bold font-mono text-xs tracking-wider">
                                                {shortenTonAddress(effectiveAddress)}
                                            </code>
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (effectiveAddress) {
                                                        navigator.clipboard?.writeText(effectiveAddress);
                                                        triggerHaptic('success');
                                                        showToast(t('common.copied'));
                                                    }
                                                }}
                                                aria-label="Copy address"
                                                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[10px] font-mono transition-all min-h-[36px]"
                                            >
                                                Copy
                                            </button>
                                            <a
                                                href={`https://tonscan.org/address/${encodeURIComponent(effectiveAddress || '')}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label="Open in explorer"
                                                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-brand-cyan border border-brand-cyan/20 text-[10px] font-mono transition-all min-h-[36px] flex items-center"
                                            >
                                                Explorer
                                            </a>
                                            <button
                                                type="button"
                                                onClick={async () => {
                                                    triggerHaptic('light');
                                                    try {
                                                        const tonConnectUI = getTonConnectUI();
                                                        if (tonConnectUI?.connected) {
                                                            await tonConnectUI.disconnect();
                                                        }
                                                    } catch {}
                                                    disconnectWallet();
                                                    setWalletConnectState('disconnected again');
                                                }}
                                                aria-label="Disconnect"
                                                className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[10px] font-mono transition-all min-h-[36px]"
                                            >
                                                {t('profile.disconnect')}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-slate-500">
                                        <span>{t('portfolio.ton_network_status')}</span>
                                        <span className="text-emerald-400 font-mono">TON Mainnet · Online</span>
                                    </div>
                                </div>
                            ) : !isConnectionRestored ? (
                                <div className="flex flex-col items-center justify-center gap-2 py-3">
                                    <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
                                        <span className="w-2 h-2 rounded-full bg-brand-cyan animate-ping" />
                                        <span>{t('portfolio.ton_restoring')}</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-black/40 border border-white/5">
                                    <span className="font-orbitron font-bold text-xs text-white uppercase tracking-wider">TON Wallet</span>
                                    <span className="text-[10px] text-slate-500 font-mono">{t('portfolio.ton_not_connected')}</span>
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            triggerHaptic('medium');
                                            setWalletConnectState('opening chooser');
                                            try {
                                                const tonConnectUI = getTonConnectUI();
                                                if (!tonConnectUI) {
                                                    setWalletConnectState('failed');
                                                    return;
                                                }
                                                setWalletConnectState('connecting');
                                                await tonConnectUI.openModal();
                                            } catch (e: any) {
                                                if (e?.message?.toLowerCase().includes('cancel') || e?.name === 'UserRejectsError') {
                                                    setWalletConnectState('cancelled');
                                                } else {
                                                    setWalletConnectState('failed');
                                                }
                                            }
                                        }}
                                        aria-label={t('portfolio.ton_connect_btn')}
                                        className="px-5 py-3 bg-brand-cyan/20 border border-brand-cyan/40 hover:bg-brand-cyan/30 text-brand-cyan rounded-xl text-xs font-orbitron font-bold transition-all shadow-[0_0_15px_rgba(0,240,255,0.15)] flex items-center gap-2 min-h-[44px]"
                                    >
                                        <ShieldIcon className="w-4 h-4 text-brand-cyan" />
                                        {walletConnectState === 'opening chooser' || walletConnectState === 'connecting'
                                            ? t('portfolio.ton_restoring')
                                            : t('portfolio.ton_connect_btn')}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Active Positions Section */}
                {balanceType === 'NEURAL' && positions.length > 0 && (
                    <div className="px-2 mb-8">
                        <h3 className="text-[10px] font-black text-brand-cyan uppercase tracking-widest mb-3 ml-1 flex items-center gap-2">
                            <ActivityIcon className="w-3 h-3" /> {t('portfolio.active_positions')}
                        </h3>
                        <div className="space-y-2">
                            {positions.map(pos => (
                                <div key={pos.id} className="bg-brand-card/40 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-black text-white font-orbitron">{pos.ticker}</span>
                                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded ${pos.side === 'LONG' ? 'bg-brand-green/20 text-brand-green' : 'bg-brand-danger/20 text-brand-danger'}`}>{pos.side} {pos.leverage}x</span>
                                        </div>
                                        <p className="text-[9px] text-slate-500 font-mono mt-1 tabular-nums">{t('portfolio.entry')} ${pos.entryPrice.toFixed(2)}</p>
                                    </div>
                                    <div className="text-right flex items-center gap-4">
                                        <div>
                                            <p className={`text-xs font-black font-mono tabular-nums ${pos.pnl >= 0 ? 'text-brand-green' : 'text-brand-danger'}`}>
                                                {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                                            </p>
                                            <p className="text-[8px] text-slate-500 font-mono tabular-nums">{t('portfolio.roi')} {pos.roi.toFixed(2)}%</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <button 
                                                onClick={() => {
                                                    triggerHaptic('medium');
                                                    const text = `Check out my ${pos.side} trade on ${pos.ticker} with ${pos.roi.toFixed(2)}% ROI on StorkCrypto! 🚀\nJoin the project: @storkcrypto`;
                                                    const url = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/storkcrypto')}&text=${encodeURIComponent(text)}`;
                                                    safeOpenTelegramLink(url);
                                                }}
                                                className="bg-[#0088cc]/20 text-[#0088cc] hover:bg-[#0088cc]/40 border border-[#0088cc]/30 text-[9px] font-black px-3 py-2 rounded-xl transition-all"
                                            >
                                                {t('portfolio.share')}
                                            </button>
                                            <button 
                                                onClick={() => { triggerHaptic('medium'); closePosition(pos.id, pos.currentPrice); }}
                                                className="bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-black px-3 py-2 rounded-xl transition-all"
                                            >
                                                {t('portfolio.close')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <PortfolioTools />

                {/* Closed Trades History Section */}
                <div className="px-2 mb-8">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1 flex items-center gap-2">
                        <ActivityIcon className="w-3 h-3 text-brand-purple" /> {t('portfolio.closed_trades')}
                    </h3>
                    {(userStats?.shadowHistory || []).length === 0 ? (
                        <div className="py-6 px-4 text-center rounded-2xl bg-white/[0.02] border border-white/5 text-[10px] font-mono text-slate-500">
                            {t('portfolio.no_closed_trades')}
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {(userStats?.shadowHistory || []).slice(0, 10).map((trade) => {
                                const displayTicker = trade.ticker || trade.asset;
                                const displaySide = trade.side || (trade.asset?.includes('SHORT') ? 'SHORT' : 'LONG');
                                const displayRoi = typeof trade.roi === 'number'
                                    ? trade.roi
                                    : (trade.entry > 0 ? ((trade.exit - trade.entry) / trade.entry) * 100 : 0);
                                return (
                                    <div key={trade.id} className="bg-black/40 border border-white/5 rounded-2xl p-3 flex items-center justify-between font-mono text-xs">
                                        <div>
                                            <span className="font-orbitron font-bold text-white mr-2">{displayTicker}</span>
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded ${displaySide === 'LONG' ? 'bg-brand-green/15 text-brand-green' : 'bg-brand-danger/15 text-brand-danger'}`}>
                                                {displaySide}
                                            </span>
                                        </div>
                                        <div className="text-right tabular-nums">
                                            <p className={`font-bold ${trade.pnl >= 0 ? 'text-brand-green' : 'text-brand-danger'}`}>
                                                {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                                            </p>
                                            <p className="text-[9px] text-slate-500">{displayRoi >= 0 ? '+' : ''}{displayRoi.toFixed(1)}%</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="px-2">
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">{t('portfolio.asset_allocation')}</h3>
                    <div className="space-y-1">
                        {isSyncing ? (
                            Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="h-16 rounded-2xl bg-white/5 animate-pulse border border-white/5"></div>
                            ))
                        ) : (assets || []).length === 0 ? (
                            <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl bg-white/5 opacity-80 flex flex-col items-center p-6">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-3">
                                    <PieChartIcon className="w-8 h-8 text-slate-500" />
                                </div>
                                <p className="text-[10px] font-black font-orbitron uppercase tracking-widest text-slate-400">{t('portfolio.vault_empty')}</p>
                                <p className="text-[9px] font-mono text-slate-500 mt-1 mb-4">{t('portfolio.add_assets_connect')}</p>
                                {balanceType === 'MAINNET' && !wallet.isConnected ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            triggerHaptic('medium');
                                            const tonConnectUI = getTonConnectUI();
                                            tonConnectUI?.openModal().catch(e => console.error(e));
                                        }}
                                        aria-label="Connect TON Wallet"
                                        className="px-5 py-2.5 bg-brand-cyan text-black font-orbitron font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-brand-cyan/20 flex items-center gap-2 min-h-[44px]"
                                    >
                                        <ShieldIcon className="w-4 h-4" />
                                        Connect TON Wallet
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            triggerHaptic('medium');
                                            setIsAddModalOpen(true);
                                        }}
                                        aria-label={t('portfolio.add_asset') || 'Додати актив'}
                                        className="px-5 py-2.5 bg-brand-cyan/20 border border-brand-cyan/40 text-brand-cyan font-orbitron font-black text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 min-h-[44px]"
                                    >
                                        <PlusIcon className="w-4 h-4" />
                                        {t('portfolio.add_asset')}
                                    </button>
                                )}
                            </div>
                        ) : (
                            (assets || []).map((asset) => <AssetEntry key={asset.ticker} asset={asset} totalPortfolioValue={totalValue} t={t} />)
                        )}
                    </div>
                </div>
                </>
                )}
            </div>

            {isAddModalOpen && <AddAssetModal onClose={() => setIsAddModalOpen(false)} onAdd={(t, n, a) => addAsset({ name: n, ticker: t, icon: t.toLowerCase(), amount: a, value: 0, change: 0 })} />}
        </motion.div>
    );
};

export default PortfolioScreen;
