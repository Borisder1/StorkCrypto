
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { PickaxeIcon, TimerIcon, GiftIcon, ShieldIcon, TelegramIcon, LinkIcon, ChevronRightIcon, ActivityIcon } from './icons';
import { triggerHaptic } from '../utils/haptics';
import { getTranslation } from '../utils/translations';
import { HelpIndicator } from './HelpIndicator';
import { useScrollLock } from '../utils/useScrollLock';

interface AirdropModalProps {
    onClose: () => void;
}

const HashLog: React.FC = () => {
    const [hashes, setHashes] = useState<string[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            const hash = '0x' + Math.random().toString(16).substr(2, 8) + '...';
            setHashes(prev => [hash, ...prev].slice(0, 5));
        }, 300);
        return () => clearInterval(interval);
    }, []);

    return (
        <div aria-hidden="true" className="font-mono text-[8px] text-green-500/60 leading-tight h-16 overflow-hidden flex flex-col-reverse select-none">
            {hashes.map((h, i) => (
                <div key={i} className="opacity-70">&gt; MINING_BLOCK: {h} [OK]</div>
            ))}
        </div>
    );
};

const AirdropModal: React.FC<AirdropModalProps> = ({ onClose }) => {
    const { userStats, claimMining, completeAirdropTask, settings, showToast, setShowReferral, buyMiningBoost, buyStars } = useStore();
    const t = (key: string) => getTranslation(settings.language, key);
    
    useScrollLock(true);

    const [currentTime, setCurrentTime] = useState(Date.now());
    const [minedAmount, setMinedAmount] = useState(0);
    const [progressPercent, setProgressPercent] = useState(0);
    const [isClaiming, setIsClaiming] = useState(false);
    const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

    const isMountedRef = useRef(true);
    const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    const mining = userStats.mining;
    const tasks = userStats.tasks;

    useEffect(() => {
        isMountedRef.current = true;
        const interval = setInterval(() => {
            if (isMountedRef.current) {
                setCurrentTime(Date.now());
            }
        }, 1000);
        return () => {
            isMountedRef.current = false;
            clearInterval(interval);
            timeoutsRef.current.forEach(clearTimeout);
            timeoutsRef.current = [];
        };
    }, []);

    useEffect(() => {
        if (!mining) return;
        
        const lastClaim = new Date(mining.lastClaimTime).getTime();
        const diffSeconds = (currentTime - lastClaim) / 1000;
        const maxSeconds = mining.storageCapacity * 3600;
        
        const effectiveSeconds = Math.min(diffSeconds, maxSeconds);
        const earned = effectiveSeconds * mining.miningRate;
        
        setMinedAmount(earned);
        setProgressPercent((effectiveSeconds / maxSeconds) * 100);
    }, [currentTime, mining]);

    const handleClaim = () => {
        if (isClaiming) return;
        setIsClaiming(true);
        try {
            triggerHaptic('success');
            if (minedAmount < 0.1) {
                showToast(t('airdrop.accumulating'));
                return;
            }
            claimMining();
            showToast(`${t('airdrop.harvested')} ${minedAmount.toFixed(2)} $STORK`);
            setMinedAmount(0);
        } finally {
            const timer = setTimeout(() => {
                if (isMountedRef.current) setIsClaiming(false);
            }, 800);
            timeoutsRef.current.push(timer);
        }
    };

    const openSafeLink = (url: string) => {
        try {
            const tg = (window as any).Telegram?.WebApp;
            if (tg?.openLink) {
                tg.openLink(url);
            } else {
                const a = document.createElement('a');
                a.href = url;
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
        } catch (e) {
            console.error("Failed to open task link safely:", e);
        }
    };

    const handleTaskClick = (task: any) => {
        if (task.isCompleted || completingTaskId === task.id) return;
        setCompletingTaskId(task.id);
        triggerHaptic('medium');
        
        if (task.icon === 'INVITE') {
            setShowReferral(true);
            setCompletingTaskId(null);
            return;
        }

        if (task.link) {
            openSafeLink(task.link);
            const timer = setTimeout(() => {
                if (isMountedRef.current) {
                    completeAirdropTask(task.id);
                    setCompletingTaskId(null);
                }
            }, 5000); // 5 sec delay for verification simulation
            timeoutsRef.current.push(timer);
        } else {
            completeAirdropTask(task.id);
            setCompletingTaskId(null);
        }
    };

    const formatTimeLeft = () => {
        const lastClaim = new Date(mining.lastClaimTime).getTime();
        const elapsed = currentTime - lastClaim;
        const maxTime = mining.storageCapacity * 3600 * 1000;
        const remaining = maxTime - elapsed;
        
        if (remaining <= 0) return t('airdrop.storage_full');
        
        const h = Math.floor(remaining / (1000 * 60 * 60));
        const m = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        return `${h}h ${m}m ${t('airdrop.to_fill')}`;
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return (
        <motion.div 
            role="dialog"
            aria-modal="true"
            aria-labelledby="airdrop-modal-title"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-modal bg-brand-bg flex flex-col overflow-hidden h-[100dvh] w-full"
        >
            
            {/* Header */}
            <div className="safe-area-pt bg-brand-card/90 backdrop-blur-2xl border-b border-white/10 px-6 py-5 flex items-center justify-between shrink-0 relative z-elevated">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => { triggerHaptic('light'); onClose(); }}
                        aria-label="Закрити майнінг хаб"
                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 active:scale-90 transition-all shadow-lg"
                    >
                        <ChevronRightIcon className="w-6 h-6 rotate-180" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 id="airdrop-modal-title" className="font-orbitron text-lg font-black text-white tracking-widest uppercase">{t('airdrop.mining_hub')}</h1>
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400">DEMO</span>
                            <HelpIndicator id="airdrop_terminal" />
                        </div>
                        <p className="text-[8px] text-brand-cyan font-mono animate-pulse uppercase">{t('airdrop.neural_hash')}: {mining.miningRate.toFixed(2)} / SEC</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full sm:max-w-md mx-auto overflow-y-auto no-scrollbar p-6 space-y-8 relative z-0">
                
                {/* MINING MONITOR */}
                <div className="bg-brand-card/30 border border-brand-cyan/30 rounded-[2.5rem] p-8 text-center relative overflow-hidden shadow-[0_0_50px_rgba(0,217,255,0.1)]">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-cyan/50 to-transparent animate-[scanline_2s_linear_infinite]"></div>
                    
                    {/* Hash Visualizer */}
                    <div className="absolute top-4 right-4 text-right">
                        <ActivityIcon className="w-4 h-4 text-brand-cyan/50 animate-spin-slow ml-auto" />
                    </div>

                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mb-4">{t('airdrop.accumulated')}</p>
                    
                    <div className="flex flex-col items-center justify-center gap-1 mb-4 w-full overflow-hidden">
                        <span className="text-4xl sm:text-5xl font-black text-brand-cyan font-orbitron tabular-nums tracking-tighter drop-shadow-[0_0_15px_rgba(0,217,255,0.6)] break-all px-2 w-full text-center">
                            {minedAmount.toFixed(4)}
                        </span>
                        <span className="text-sm font-bold text-slate-300">$STORK</span>
                    </div>

                    <div className="mb-6 flex justify-center">
                        <div className="bg-black/40 px-3 py-1 rounded border border-white/5">
                             <HashLog />
                        </div>
                    </div>

                    <div className="relative h-2 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
                        <div 
                            className="h-full bg-gradient-to-r from-brand-cyan to-white shadow-[0_0_15px_#00d9ff] transition-all duration-1000 ease-linear"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    <p className="text-[9px] text-slate-500 font-mono uppercase text-right">{formatTimeLeft()}</p>

                    <button 
                        onClick={handleClaim}
                        disabled={minedAmount < 0.1 || isClaiming}
                        aria-label="Зібрати намайнені токени STORK"
                        className={`mt-6 w-full py-4 rounded-2xl font-black font-orbitron uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2 ${minedAmount >= 0.1 && !isClaiming ? 'bg-brand-cyan text-black hover:bg-white' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}
                    >
                        <PickaxeIcon className={`w-4 h-4 ${isClaiming ? 'animate-spin' : ''}`} /> {isClaiming ? 'HARVESTING...' : t('airdrop.harvest')}
                    </button>
                </div>

                {/* TOTAL BALANCE */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center">
                    <div>
                        <p className="text-[9px] text-slate-500 uppercase font-black">{t('airdrop.total_balance')}</p>
                        <p className="text-xl font-black text-white font-mono">{userStats.storkBalance.toFixed(2)} $STORK</p>
                    </div>
                    <GiftIcon className="w-8 h-8 text-brand-purple opacity-50" />
                </div>

                {/* TELEGRAM STARS & NEURAL CORE UPGRADES (PHASE 3) */}
                <div className="bg-brand-card/40 border border-brand-purple/30 rounded-[2rem] p-6 relative overflow-hidden shadow-[0_0_35px_rgba(139,92,246,0.15)]">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/5 blur-xl rounded-full pointer-events-none"></div>
                    
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <span className="text-[9px] font-black font-orbitron tracking-widest text-brand-purple uppercase">PHASE 3: ECONOMIC PROTOCOL</span>
                            <h3 className="text-white font-black text-base uppercase font-orbitron tracking-tight mt-1">TELEGRAM STARS HUB</h3>
                        </div>
                        <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 px-4 py-2 rounded-2xl">
                            <svg className="w-4 h-4 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.5)]" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                            </svg>
                            <span className="text-base font-black text-white font-orbitron">{userStats.telegramStars ?? 500}</span>
                        </div>
                    </div>

                    <p className="text-[10px] text-slate-300 font-sans leading-relaxed mb-6">
                        Використовуйте нативну валюту Telegram Stars для розширення потужностей майнінгу та розблокування високоточних сигналів Whale рівня (Sniper Mode).
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                        {/* Boost Buy Button */}
                        <div className="bg-black/40 border border-white/5 p-4 rounded-2xl flex flex-col justify-between hover:border-brand-purple/50 transition-all">
                            <div>
                                <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-orbitron">CORE ACCELERATION</h4>
                                <p className="text-[8px] text-slate-500 mt-1 font-mono">Швидкість: +0.01 STORK/sec</p>
                            </div>
                            <button 
                                onClick={() => {
                                    triggerHaptic('medium');
                                    buyMiningBoost();
                                }}
                                aria-label="Прискорити ядро майнінгу за 250 Stars"
                                className="mt-4 w-full py-2.5 bg-brand-purple text-white text-[9px] font-black uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_#8b5cf6] transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
                            >
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                250 STARS
                            </button>
                        </div>

                        {/* Top-up Stars Button */}
                        <div className="bg-black/40 border border-white/5 p-4 rounded-2xl flex flex-col justify-between hover:border-brand-cyan/50 transition-all">
                            <div>
                                <h4 className="text-[10px] font-black text-white uppercase tracking-wider font-orbitron">TOP-UP STARS</h4>
                                <p className="text-[8px] text-slate-500 mt-1 font-mono">Купити за паперові USD</p>
                            </div>
                            <button 
                                onClick={() => {
                                    triggerHaptic('medium');
                                    buyStars(500);
                                }}
                                aria-label="Купити 500 Telegram Stars за 10 доларів"
                                className="mt-4 w-full py-2.5 bg-brand-cyan text-black text-[9px] font-black uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_#00d9ff] transition-all flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
                            >
                                <span className="font-mono">$10</span> BUY 500 ⭐
                            </button>
                        </div>
                    </div>
                </div>

                {/* TASKS LIST */}
                <div>
                    <h3 className="text-white font-black text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                        <ShieldIcon className="w-4 h-4 text-brand-purple" /> {t('airdrop.protocol')}
                    </h3>
                    
                    <div className="space-y-3">
                        {tasks.map(task => {
                            const isPending = completingTaskId === task.id;
                            return (
                                <div 
                                    key={task.id}
                                    role="button"
                                    tabIndex={task.isCompleted ? -1 : 0}
                                    aria-label={`${task.title} — винагорода ${task.reward} STORK`}
                                    aria-disabled={task.isCompleted || isPending}
                                    onClick={() => handleTaskClick(task)}
                                    onKeyDown={(e) => {
                                        if (!task.isCompleted && !isPending && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault();
                                            handleTaskClick(task);
                                        }
                                    }}
                                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all select-none ${
                                        task.isCompleted 
                                            ? 'bg-brand-green/10 border-brand-green/30 opacity-60' 
                                            : isPending
                                                ? 'bg-brand-cyan/15 border-brand-cyan/50 scale-[0.99]'
                                                : 'bg-brand-card/40 border-white/5 hover:border-brand-purple/40 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan'
                                    }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${task.isCompleted ? 'border-brand-green bg-brand-green/20 text-brand-green' : 'border-white/10 bg-black/40 text-slate-400'}`}>
                                            {task.icon === 'TELEGRAM' && <TelegramIcon className="w-5 h-5" />}
                                            {task.icon === 'TWITTER' && <LinkIcon className="w-5 h-5" />}
                                            {task.icon === 'WALLET' && <ShieldIcon className="w-5 h-5" />}
                                            {task.icon === 'INVITE' && <GiftIcon className="w-5 h-5" />}
                                        </div>
                                        <div>
                                            <p className={`text-xs font-bold ${task.isCompleted ? 'text-brand-green line-through' : 'text-white'}`}>{task.title}</p>
                                            <p className="text-[9px] text-brand-purple font-mono font-bold">+{task.reward} $STORK</p>
                                        </div>
                                    </div>
                                    {isPending ? (
                                        <span className="flex items-center gap-1.5 text-[9px] font-black text-brand-cyan uppercase bg-brand-cyan/15 border border-brand-cyan/30 px-2 py-1 rounded animate-pulse">
                                            <ActivityIcon className="w-3 h-3 animate-spin" /> ВЕРИФІКАЦІЯ...
                                        </span>
                                    ) : task.isCompleted ? (
                                        <span className="text-[9px] font-black text-brand-green uppercase bg-brand-green/10 px-2 py-1 rounded">{t('airdrop.done')}</span>
                                    ) : (
                                        <ChevronRightIcon className="w-4 h-4 text-slate-600" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </motion.div>
    );
};

export default AirdropModal;
