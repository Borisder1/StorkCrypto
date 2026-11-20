import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { ShieldIcon, ChevronRightIcon, ActivityIcon, FileTextIcon, LinkIcon, BarChartIcon, BotIcon, ZapIcon, GlobeIcon, MoonIcon, StorkIcon, VolumeIcon, VolumeXIcon, BrainIcon, UserIcon } from '../icons';
import { useStore } from '../../store';
import { getTranslation } from '../../utils/translations';
import { soundscapes } from '../../utils/audio';
import { walletService } from '../../services/walletService';
import { strategyMemoryService } from '../../services/strategyMemoryService';
import WalletConnectModal from '../WalletConnectModal';
import TransactionHistoryModal from '../TransactionHistoryModal';
import AdminDashboard from '../AdminDashboard'; 
import SubscriptionModal from '../SubscriptionModal'; 
import AdInquiryModal from '../AdInquiryModal'; 
import AvatarSelectionModal from '../AvatarSelectionModal';
import { triggerHaptic } from '../../utils/haptics';
import { TacticalBackground } from '../TacticalBackground';
import UpgradeBanner from '../UpgradeBanner';
import { HelpIndicator, closeAllHelpModals } from '../HelpIndicator';
import { resolveTelegramAvatarUrl, resolveTelegramDisplayName, getTelegramUser } from '../../utils/telegram';

import TwoFactorModal from '../TwoFactorModal';
import QuestWidget from '../QuestWidget';
import { usePWAInstall } from '../../hooks/usePWAInstall';

const StatItem: React.FC<{ label: string; value: string; sub: string; color: string }> = ({ label, value, sub, color }) => (
    <div className="bg-brand-card/40 backdrop-blur-xl shadow-inner border border-white/5 rounded-3xl p-4 flex flex-col items-center justify-center text-center h-28 group hover:border-white/20 transition-all">
        <p className={`text-2xl font-black font-orbitron ${color}`}>{value}</p>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-2">{label}</p>
        <p className="text-[8px] text-slate-600 font-mono mt-1">{sub}</p>
    </div>
);

const ProfileScreen: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const { settings, updateSettings, userStats, updateUserStats, assets, exportData, wallet, disconnectWallet, logout, showAdInquiry, setShowAdInquiry, showToast, checkTrialStatus, hasProAccess, redeemXpForPro, setShowLeaderboard, isSubscriptionOpen, setSubscriptionOpen } = useStore();
    const [avatarUrl, setAvatarUrl] = useState<string | null>(() => resolveTelegramAvatarUrl(userStats.avatarUrl, userStats.username));
    const [avatarImgError, setAvatarImgError] = useState(false);
    
    // Modals state
    const [showWalletModal, setShowWalletModal] = useState(false);
    const [showTxHistory, setShowTxHistory] = useState(false);
    const [showAdminPanel, setShowAdminPanel] = useState(false); 
    const [showSubscription, setShowSubscription] = useState(false);
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [showTwoFactor, setShowTwoFactor] = useState(false);
    const [showLegalModal, setShowLegalModal] = useState<'terms' | 'privacy' | null>(null);
    const [confirmXpRedeem, setConfirmXpRedeem] = useState(false);
    const [strategyStats, setStrategyStats] = useState<Record<string, { wins: number, total: number }>>({});
    const { canInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();

    useEffect(() => {
        if (!showLegalModal) return;
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowLegalModal(null);
        };
        window.addEventListener('keydown', onEsc);
        return () => window.removeEventListener('keydown', onEsc);
    }, [showLegalModal]);

    // Invariant: Close wallet chooser & all secondary overlays when subscription or help modal opens
    useEffect(() => {
        const handleCloseLocal = () => {
            setShowWalletModal(false);
            setShowTxHistory(false);
            setShowAdminPanel(false);
            setShowSubscription(false);
            setShowAvatarModal(false);
            setShowTwoFactor(false);
            setShowLegalModal(null);
        };
        window.addEventListener('stork_close_local_modals', handleCloseLocal);
        return () => window.removeEventListener('stork_close_local_modals', handleCloseLocal);
    }, []);

    useEffect(() => {
        if (isSubscriptionOpen || showSubscription) {
            closeAllHelpModals();
            setShowWalletModal(false);
            setShowTxHistory(false);
            setShowAdminPanel(false);
            setShowAvatarModal(false);
            setShowTwoFactor(false);
            setShowLegalModal(null);
        }
    }, [isSubscriptionOpen, showSubscription]);
    
    const t = (key: string) => getTranslation(settings.language, key);
    const deviceId = userStats.id;

    // Strict Server-verified Admin check (P1-1 / P1-2 Audit Compliance)
    const isAdmin = useMemo(() => {
        return !!(userStats.serverVerifiedAdmin && userStats.role === 'ADMIN');
    }, [userStats.serverVerifiedAdmin, userStats.role]);

    // Ensure trial status is current
    useEffect(() => {
        checkTrialStatus();
        strategyMemoryService.getStrategyStats().then(setStrategyStats).catch(console.error);
    }, []);

    // NEW: Handle saving the selected avatar
    const handleAvatarUpdate = (newAvatarUrl: string) => {
        setAvatarImgError(false);
        setAvatarUrl(newAvatarUrl);
        updateUserStats({ avatarUrl: newAvatarUrl });
        localStorage.setItem('stork_user_avatar', newAvatarUrl);
        showToast(t('profile.identity_updated'));
    };

    const tgIdentity = resolveTelegramDisplayName(userStats, t('profile.operator'));
    const effectiveAvatar = !avatarImgError ? (avatarUrl || resolveTelegramAvatarUrl(userStats.avatarUrl, userStats.username)) : null;

    const handleSyncFromTelegram = () => {
        triggerHaptic('selection');
        const tgUser = getTelegramUser();
        const tgPhoto = resolveTelegramAvatarUrl(tgUser?.photo_url || null, tgUser?.username || userStats.username);
        if (tgPhoto) {
            setAvatarImgError(false);
            setAvatarUrl(tgPhoto);
            updateUserStats({
                avatarUrl: tgPhoto,
                ...(tgUser?.first_name ? { firstName: tgUser.first_name } : {}),
                ...(tgUser?.username ? { username: tgUser.username } : {}),
            });
            localStorage.setItem('stork_user_avatar', tgPhoto);
            showToast(t('profile.identity_updated'));
        } else {
            setShowAvatarModal(true);
        }
    };

    const nextLevelXp = userStats.level * 500;
    const progressPercent = Math.min(100, (userStats.xp / nextLevelXp) * 100);

    const handleCopyAddress = () => {
        if (wallet.address) {
            navigator.clipboard.writeText(wallet.address);
            triggerHaptic('success');
            showToast(t('profile.address_copied'));
        }
    };

    const handleXpRedeem = () => {
        const cost = settings.xpToProRate || 500;
        if (userStats.xp < cost) {
            triggerHaptic('error');
            showToast(t('profile.insufficient_xp'));
            return;
        }
        if (!confirmXpRedeem) {
            triggerHaptic('selection');
            setConfirmXpRedeem(true);
            setTimeout(() => setConfirmXpRedeem(false), 5000);
            return;
        }
        setConfirmXpRedeem(false);
        triggerHaptic('success');
        redeemXpForPro(1);
    };

    // Calculate Trial/Sub visual data
    const subData = useMemo(() => {
        const isPaid = userStats.subscriptionTier !== 'FREE';
        const end = new Date(userStats.trialEndsAt).getTime();
        const now = Date.now();
        const diff = Math.max(0, end - now);
        const isTrial = !isPaid && userStats.trialActive && diff > 0;
        const tierName = isPaid ? userStats.subscriptionTier : isTrial ? 'TRIAL_PRO' : 'FREE';
        
        let timeLeftString = '';
        let progress = 0;

        if (isPaid) {
            const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
            timeLeftString = t('profile.paid_status').replace('{time}', `${userStats.subscriptionTier} · ${daysLeft}d`);
            progress = Math.min(100, Math.max(10, (diff / (30 * 24 * 60 * 60 * 1000)) * 100));
        } else if (isTrial) {
            const maxTrialMs = 3 * 24 * 60 * 60 * 1000; // 3 days max trial period
            const cappedDiff = Math.min(diff, maxTrialMs);
            progress = Math.max(0, Math.min(100, (cappedDiff / maxTrialMs) * 100));
            
            const d = Math.floor(cappedDiff / (1000 * 60 * 60 * 24));
            const h = Math.floor((cappedDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            timeLeftString = `${t('profile.trial_status')} · ${t('profile.remaining').replace('{days}', String(d)).replace('{hours}', String(h))}`;
        } else {
            timeLeftString = t('profile.restricted_access');
            progress = 0;
        }

        return { tierName, timeLeftString, progress, isPaid, isTrial };
    }, [userStats, t]);

    return (
        <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-modal bg-brand-bg flex flex-col overflow-hidden transition-colors duration-500 h-[100dvh] w-full"
        >
            <TacticalBackground />
            
            <div className="safe-area-pt bg-brand-card/90 backdrop-blur-2xl border-b border-white/10 px-6 py-5 flex items-center justify-between shrink-0 relative z-elevated">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => { triggerHaptic('light'); onClose?.(); }}
                        aria-label={t('common.back')}
                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 active:scale-90 transition-all shadow-lg"
                    >
                        <ChevronRightIcon className="w-6 h-6 rotate-180" />
                    </button>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <h1 className="font-orbitron text-base sm:text-lg font-black text-white tracking-widest uppercase italic">{t('profile.title')}</h1>
                            <HelpIndicator id="profile_center" />
                        </div>
                        <p className="text-[8px] text-brand-cyan font-mono animate-pulse uppercase">{t('home.level')}_{userStats.level}_{t('profile.pilot')}</p>
                    </div>
                </div>
                {isAdmin && (
                    <button 
                        onClick={() => { triggerHaptic('heavy'); setShowAdminPanel(true); }} 
                        className="px-3 py-1.5 rounded-xl bg-red-500/20 border border-red-500/50 flex items-center gap-1.5 text-red-400 font-black text-[10px] uppercase font-orbitron hover:bg-red-500 hover:text-white transition-all shadow-lg animate-pulse"
                    >
                        <ShieldIcon className="w-4 h-4" />
                        <span>ADMIN</span>
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pt-8 pb-32 relative z-10">
                
                {/* --- PUMPED UP HERO SECTION --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="relative mb-8"
                >
                    {/* Holographic Card Background */}
                    <div className="absolute inset-0 bg-brand-card/60 backdrop-blur-xl border border-white/10 rounded-[3rem] shadow-2xl overflow-hidden">
                        <div className="absolute top-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-cyan/30 to-transparent"></div>
                        <div className="absolute bottom-0 w-full h-[1px] bg-gradient-to-r from-transparent via-brand-purple/30 to-transparent"></div>
                    </div>

                    <div className="relative z-10 p-6 flex flex-col items-center">
                        {/* Avatar + Telegram Sync */}
                        <div className="relative mb-3 group cursor-pointer active:scale-95 transition-transform" onClick={() => setShowAvatarModal(true)}>
                            <div className={`absolute -inset-3 blur-xl opacity-40 rounded-full transition-colors ${subData.isPaid ? 'bg-brand-purple' : subData.isTrial ? 'bg-brand-green' : 'bg-brand-cyan'}`}></div>
                            <div className={`w-28 h-28 rounded-full bg-brand-bg border-4 flex items-center justify-center overflow-hidden shadow-2xl relative z-10 ${subData.isPaid ? 'border-brand-purple' : subData.isTrial ? 'border-brand-green' : 'border-brand-cyan/60'}`}>
                                {effectiveAvatar ? (
                                    <img
                                        src={effectiveAvatar}
                                        alt={tgIdentity.displayName}
                                        onError={() => setAvatarImgError(true)}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-brand-cyan">
                                        <UserIcon className="w-10 h-10 mb-0.5 text-brand-cyan" />
                                        <span className="text-xs font-black font-orbitron">
                                            {(tgIdentity.displayName || 'OP').slice(0, 2).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full border-4 border-[#020617] flex items-center justify-center z-20 bg-brand-card text-white hover:bg-brand-cyan hover:text-black transition-colors">
                                <div className="text-[14px] font-bold">+</div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                            <button
                                type="button"
                                onClick={handleSyncFromTelegram}
                                className="px-2.5 py-1 rounded-lg bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/30 text-[9px] font-mono font-bold text-brand-cyan uppercase tracking-wider transition-all"
                            >
                                ✈️ Telegram Avatar
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAvatarModal(true)}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-mono font-bold text-slate-300 uppercase tracking-wider transition-all"
                            >
                                {t('avatar.title')}
                            </button>
                        </div>

                        {/* NAME DISPLAY */}
                        <h2 className="text-2xl font-black text-white font-orbitron uppercase tracking-tighter mb-1 flex items-center gap-2">
                            {tgIdentity.displayName} {userStats.subscriptionTier !== 'FREE' && <span className="text-xs bg-brand-purple px-1.5 rounded text-white">PRO</span>}
                        </h2>
                        
                        <div className="flex items-center gap-2 mb-6">
                            <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase">
                                ID: {tgIdentity.handle || deviceId.slice(0, 8) + '...'}
                            </p>
                            {/* CLOUD SYNC INDICATOR */}
                            <div className="flex items-center gap-1 bg-green-900/20 px-1.5 py-0.5 rounded border border-green-500/20">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_#22c55e]"></div>
                                <span className="text-[7px] font-black text-green-500 uppercase">{t('profile.cloud_sync')}</span>
                            </div>
                        </div>
                        
                        {/* XP Bar */}
                        <div className="w-full max-w-[200px] mb-4">
                            <div className="flex justify-between text-[8px] text-slate-500 font-black uppercase mb-1.5 tracking-[0.2em]">
                                <span>{t('profile.xp')}</span>
                                <span className="text-white">{userStats.xp} / {nextLevelXp}</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5 p-[1px]">
                                <div className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple shadow-[0_0_15px_#00d9ff] rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
                            </div>
                        </div>

                        {/* XP REDEMPTION (Black Market) */}
                        <button 
                            type="button"
                            onClick={handleXpRedeem}
                            className={`rounded-xl px-4 py-2 flex items-center gap-3 transition-colors shadow-lg active:scale-95 border ${confirmXpRedeem ? 'bg-brand-purple/25 border-brand-purple text-white' : 'bg-black/40 border-brand-purple/30 hover:bg-brand-purple/10'}`}
                        >
                            <ZapIcon className="w-4 h-4 text-brand-purple" />
                            <div className="text-left">
                                <span className="block text-[8px] font-black text-slate-400 uppercase tracking-wide">
                                    {confirmXpRedeem ? t('profile.exchange_xp_confirm').replace('{cost}', (settings.xpToProRate || 500).toString()) : t('profile.black_market')}
                                </span>
                                <span className="block text-[9px] font-mono text-white">
                                    {t('profile.xp_rate').replace('{rate}', (settings.xpToProRate || 500).toString())}
                                </span>
                            </div>
                        </button>
                    </div>
                </motion.div>

                {/* --- UPGRADE BANNER (Logic inside handles visibility) --- */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                >
                    <UpgradeBanner />
                </motion.div>

                {/* --- LEADERBOARD BUTTON --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 }}
                    className="mb-8"
                >
                    <button 
                        onClick={() => { triggerHaptic('selection'); setShowLeaderboard(true); }}
                        className="w-full bg-brand-card/60 backdrop-blur-xl border border-brand-purple/30 rounded-[2.5rem] p-5 shadow-[0_0_20px_rgba(139,92,246,0.1)] flex items-center justify-between hover:border-brand-purple hover:bg-brand-purple/10 transition-all active:scale-95"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-brand-purple/20 border border-brand-purple/30 flex items-center justify-center">
                                <ShieldIcon className="w-6 h-6 text-brand-purple" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-sm font-black text-white font-orbitron uppercase tracking-widest">{t('profile.leaderboard_title')}</h3>
                                <p className="text-[10px] text-brand-purple font-mono uppercase mt-1">{t('profile.leaderboard_sub')}</p>
                            </div>
                        </div>
                        <ChevronRightIcon className="w-5 h-5 text-slate-500" />
                    </button>
                </motion.div>

                {/* --- PROMINENT MOBILE ADMIN CONTROL CARD --- */}
                {isAdmin && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.28 }}
                        className="mb-8"
                    >
                        <div className="w-full bg-red-950/30 backdrop-blur-xl border border-red-500/50 rounded-[2.5rem] p-5 shadow-[0_0_25px_rgba(239,68,68,0.2)] flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4 w-full sm:w-auto">
                                <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center shrink-0">
                                    <ShieldIcon className="w-6 h-6 text-red-400" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-sm font-black text-white font-orbitron uppercase tracking-widest flex items-center gap-2">
                                        ПАНЕЛЬ АДМІНІСТРАТОРА
                                        <span className="text-[8px] bg-red-500 text-black px-2 py-0.5 rounded font-mono font-bold uppercase">ADMIN</span>
                                    </h3>
                                    <p className="text-[10px] text-red-300/80 font-mono uppercase mt-1">Управління підписками, юзерами та розсилкою</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => { triggerHaptic('heavy'); setShowAdminPanel(true); }}
                                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-red-500 hover:bg-red-400 text-black font-black font-orbitron text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                            >
                                <ShieldIcon className="w-4 h-4" />
                                ВІДКРИТИ ПАНЕЛЬ
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* --- SUBSCRIPTION STATUS DETAIL (Always Visible in Profile) --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                    className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6 mb-8 shadow-inner relative overflow-hidden"
                >
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-orbitron flex items-center gap-2">
                            <ZapIcon className={`w-4 h-4 ${subData.isTrial ? 'text-brand-green' : subData.isPaid ? 'text-brand-purple' : 'text-slate-600'}`} /> 
                            {t('profile.neural_link')}
                        </h3>
                        <span className={`text-[9px] font-black px-2 py-1 rounded border ${subData.isTrial ? 'bg-green-500/10 border-green-500/30 text-green-400' : subData.isPaid ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
                            {subData.isPaid ? t('profile.unlimited') : subData.isTrial ? t('profile.trial_mode') : t('profile.basic')}
                        </span>
                    </div>
                    
                    <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-white font-bold text-xs font-mono tracking-tight">{subData.timeLeftString}</span>
                            <span className="text-[8px] text-slate-500 font-black">{subData.progress.toFixed(0)}%</span>
                        </div>
                        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div 
                                className={`h-full transition-all duration-1000 ${subData.isTrial ? 'bg-brand-green' : subData.isPaid ? 'bg-brand-purple' : 'bg-slate-600'}`} 
                                style={{ width: `${subData.progress}%` }}
                            ></div>
                        </div>
                    </div>
                    
                    {/* Allow managing plan even if paid */}
                    <button onClick={() => setShowSubscription(true)} className="mt-4 w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black uppercase text-slate-400 hover:text-white transition-all">{t('profile.manage_plan')}</button>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 }}
                    className="grid grid-cols-2 gap-4 mb-8"
                >
                    <StatItem label={t('profile.generated')} value={userStats.signalsGenerated.toString()} sub={t('profile.signals_v8')} color="text-brand-cyan" />
                    <StatItem label={t('profile.holdings')} value={assets.length.toString()} sub={t('profile.assets_tracked')} color="text-brand-purple" />
                </motion.div>

                {/* --- AI STRATEGY MEMORY (Self-Learning) --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.5 }}
                    className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6 mb-8 shadow-inner relative overflow-hidden"
                >
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-orbitron flex items-center gap-2 mb-6">
                        <BrainIcon className="w-4 h-4 text-brand-cyan" /> {t('profile.feedback_loop')}
                    </h3>
                    
                    {Object.keys(strategyStats).length === 0 ? (
                        <div className="py-6 text-center border border-dashed border-white/10 rounded-2xl opacity-50">
                            <p className="text-[10px] font-mono text-slate-400 uppercase">{t('profile.awaiting_signals')}</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {Object.entries(strategyStats).map(([key, data]) => {
                                const winRate = (data.wins / data.total) * 100;
                                const [asset, strategy] = key.split('_');
                                return (
                                    <div key={key} className="bg-black/40 border border-white/5 rounded-xl p-3 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-bold text-white font-orbitron">{asset}</p>
                                            <p className="text-[8px] text-slate-500 font-mono uppercase">{strategy}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-sm font-black font-mono ${winRate >= 50 ? 'text-brand-green' : 'text-brand-danger'}`}>
                                                {winRate.toFixed(1)}%
                                            </p>
                                            <p className="text-[8px] text-slate-500 font-mono uppercase">
                                                {data.wins}W / {data.total - data.wins}L
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </motion.div>

                {/* --- DAILY MISSIONS --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.55 }}
                    className="mb-8"
                >
                    <QuestWidget />
                </motion.div>

                {/* --- SECURITY SECTION --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.6 }}
                    className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6 mb-8 shadow-inner relative overflow-hidden"
                >
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-orbitron flex items-center gap-2 mb-6">
                        <ShieldIcon className="w-4 h-4 text-brand-purple" /> {t('profile.security')}
                    </h3>
                    <button 
                        onClick={() => setShowTwoFactor(true)}
                        className="w-full py-4 bg-black/40 border border-white/10 rounded-xl flex items-center justify-between px-4 hover:bg-white/5 transition-all group"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${settings.twoFactorEnabled ? 'bg-brand-green/10 border-brand-green/30 text-brand-green' : 'bg-slate-800/50 border-slate-700 text-slate-500'}`}>
                                <ShieldIcon className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-bold text-white group-hover:text-brand-cyan transition-colors">{t('profile.2fa')}</p>
                                <p className={`text-[9px] font-mono uppercase mt-0.5 ${settings.twoFactorEnabled ? 'text-brand-green' : 'text-slate-500'}`}>
                                    {settings.twoFactorEnabled ? t('profile.active_secured') : t('profile.disabled_recommended')}
                                </p>
                            </div>
                        </div>
                        <div className={`px-2 py-1 rounded text-[8px] font-black uppercase border ${settings.twoFactorEnabled ? 'bg-brand-green/10 border-brand-green/30 text-brand-green' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                            {settings.twoFactorEnabled ? t('profile.on') : t('profile.off')}
                        </div>
                    </button>
                </motion.div>

                {/* --- SETTINGS RESTORED --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.7 }}
                    className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6 mb-8 shadow-inner relative overflow-hidden"
                >
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-orbitron flex items-center gap-2 mb-6">
                        <ShieldIcon className="w-4 h-4 text-brand-purple" /> {t('profile.preferences')}
                    </h3>
                    
                    <div className="space-y-6">
                        {/* Sound Toggle */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.sound')}</p>
                            <button 
                                onClick={() => {
                                    const newState = !settings.soundEnabled;
                                    updateSettings({ soundEnabled: newState });
                                    soundscapes.setEnabled(newState);
                                    triggerHaptic('selection');
                                }}
                                className={`w-full py-4 bg-black/40 border border-white/10 rounded-xl flex items-center justify-between px-4 hover:bg-white/5 transition-all group`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${settings.soundEnabled ? 'bg-brand-cyan/10 border-brand-cyan/30 text-brand-cyan' : 'bg-slate-800/50 border-slate-700 text-slate-500'}`}>
                                        {settings.soundEnabled ? <VolumeIcon className="w-5 h-5" /> : <VolumeXIcon className="w-5 h-5" />}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs font-bold text-white group-hover:text-brand-cyan transition-colors">{t('profile.sound')}</p>
                                        <p className={`text-[9px] font-mono uppercase mt-0.5 ${settings.soundEnabled ? 'text-brand-cyan' : 'text-slate-500'}`}>
                                            {settings.soundEnabled ? t('profile.active') : t('profile.muted')}
                                        </p>
                                    </div>
                                </div>
                                <div className={`px-2 py-1 rounded text-[8px] font-black uppercase border ${settings.soundEnabled ? 'bg-brand-cyan/10 border-brand-cyan/30 text-brand-cyan' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                                    {settings.soundEnabled ? t('profile.on') : t('profile.off')}
                                </div>
                            </button>
                        </div>

                        {/* Security & Notifications */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.connectivity')}</p>
                            <div className="flex flex-col gap-2 bg-black/40 p-2 rounded-xl border border-white/5">
                                <button 
                                    onClick={() => {
                                        if ('Notification' in window) {
                                            Notification.requestPermission().then(permission => {
                                                if (permission === 'granted') {
                                                    useStore.getState().showToast(t('profile.push_enabled'));
                                                }
                                            });
                                        } else {
                                            useStore.getState().showToast(t('profile.push_unsupported'));
                                        }
                                        triggerHaptic('selection');
                                    }} 
                                    className={`w-full py-3 rounded-lg text-[10px] font-black uppercase transition-all bg-white/5 text-slate-400 hover:text-white hover:bg-white/10`}
                                >
                                    {t('profile.push_notify')}
                                </button>
                                <button 
                                    onClick={() => {
                                        triggerHaptic('selection');
                                        setShowWalletModal(true);
                                    }} 
                                    className={`w-full py-3 rounded-lg text-[10px] font-black uppercase transition-all bg-[#F3BA2F]/10 text-[#F3BA2F] hover:bg-[#F3BA2F]/20 border border-[#F3BA2F]/20`}
                                >
                                    {t('profile.connect_binance')}
                                </button>
                                <button 
                                    onClick={() => {
                                        triggerHaptic('selection');
                                        useStore.getState().showToast(t('profile.connecting_uniswap'));
                                        setTimeout(() => useStore.getState().showToast(t('profile.uniswap_connected')), 1500);
                                    }} 
                                    className={`w-full py-3 rounded-lg text-[10px] font-black uppercase transition-all bg-[#FF007A]/10 text-[#FF007A] hover:bg-[#FF007A]/20 border border-[#FF007A]/20`}
                                >
                                    {t('profile.connect_uniswap')}
                                </button>
                            </div>
                        </div>

                        {/* Theme Mode (Density / Outdoor Sunlight) */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.visual_density')}</p>
                            <div className="grid grid-cols-2 gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/10">
                                <button type="button" aria-pressed={settings.themeMode === 'midnight'} onClick={() => { updateSettings({ themeMode: 'midnight' }); triggerHaptic('selection'); }} className={`min-h-[38px] py-2 px-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.themeMode === 'midnight' ? 'bg-brand-cyan text-black shadow-md' : 'text-slate-400 hover:text-white'}`}>{t('profile.midnight')}</button>
                                <button type="button" aria-pressed={settings.themeMode === 'twilight'} onClick={() => { updateSettings({ themeMode: 'twilight' }); triggerHaptic('selection'); }} className={`min-h-[38px] py-2 px-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.themeMode === 'twilight' ? 'bg-brand-cyan text-black shadow-md' : 'text-slate-400 hover:text-white'}`}>{t('profile.twilight')}</button>
                                <button type="button" aria-pressed={settings.themeMode === 'concrete'} onClick={() => { updateSettings({ themeMode: 'concrete' }); triggerHaptic('selection'); }} className={`min-h-[38px] py-2 px-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.themeMode === 'concrete' ? 'bg-brand-cyan text-black shadow-md' : 'text-slate-400 hover:text-white'}`}>{t('profile.graphite')}</button>
                                <button type="button" aria-pressed={settings.themeMode === 'daylight'} onClick={() => { updateSettings({ themeMode: 'daylight' }); triggerHaptic('selection'); }} className={`min-h-[38px] py-2 px-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.themeMode === 'daylight' ? 'bg-amber-400 text-black font-bold shadow-md' : 'text-slate-400 hover:text-white'}`}>{t('profile.daylight')}</button>
                            </div>
                        </div>

                        {/* Theme Color */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.theme')}</p>
                            <div className="flex gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/10">
                                {['cyan', 'purple', 'green'].map(theme => (
                                    <button 
                                        key={theme} 
                                        type="button"
                                        aria-pressed={settings.theme === theme}
                                        onClick={() => { updateSettings({ theme: theme as any }); triggerHaptic('selection'); }}
                                        className={`flex-1 min-h-[38px] py-2 rounded-lg text-[10px] font-black font-orbitron transition-all uppercase ${settings.theme === theme ? (theme === 'cyan' ? 'bg-brand-cyan text-black shadow-md' : theme === 'purple' ? 'bg-brand-purple text-white shadow-md' : 'bg-brand-green text-black shadow-md') : 'text-slate-400 hover:text-white'}`}
                                    >
                                        {theme}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Language */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.language')}</p>
                            <div className="grid grid-cols-4 gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/10">
                                {['uk', 'en', 'pl', 'ru'].map(lang => {
                                    const normalizedActive = (settings.language as string) === 'ua' ? 'uk' : settings.language;
                                    const label = lang === 'uk' ? 'UA' : lang.toUpperCase();
                                    return (
                                        <button 
                                            key={lang} 
                                            type="button"
                                            aria-pressed={normalizedActive === lang}
                                            onClick={() => { 
                                                updateSettings({ language: lang as any }); 
                                                triggerHaptic('selection'); 
                                                try {
                                                    const acadLang = lang === 'ru' ? 'ru' : lang === 'uk' ? 'uk' : 'en';
                                                    localStorage.setItem('stork_academy_lang', acadLang);
                                                    window.dispatchEvent(new Event('stork_academy_lang_changed'));
                                                } catch {}
                                            }}
                                            className={`min-h-[38px] py-2 rounded-lg text-[10px] font-black font-orbitron transition-all uppercase ${normalizedActive === lang ? 'bg-brand-purple text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                        >
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* PWA Install & Offline Readiness */}
                        <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-2">
                            <p className="text-[9px] text-slate-400 font-bold uppercase font-orbitron tracking-wider">{t('profile.pwa_title')}</p>
                            {isInstalled ? (
                                <p className="text-[11px] font-mono text-brand-green">✓ {t('profile.pwa_installed')}</p>
                            ) : canInstall ? (
                                <button
                                    type="button"
                                    onClick={() => { triggerHaptic('medium'); promptInstall(); }}
                                    className="w-full py-2.5 rounded-xl bg-brand-cyan text-black font-orbitron font-black text-[10px] uppercase tracking-wider hover:bg-white transition-colors"
                                >
                                    📲 {t('profile.pwa_install_btn')}
                                </button>
                            ) : isIOS ? (
                                <p className="text-[10px] font-mono text-slate-300">{t('profile.pwa_ios_hint')}</p>
                            ) : (
                                <p className="text-[10px] font-mono text-slate-400">● {t('profile.pwa_ready')}</p>
                            )}
                        </div>

                        {/* Risk */}
                        <div>
                            <p className="text-[9px] text-slate-500 font-bold uppercase mb-2 ml-1">{t('profile.risk')}</p>
                            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
                                <button onClick={() => { updateSettings({ riskLevel: 'CONSERVATIVE' }); triggerHaptic('selection'); }} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.riskLevel === 'CONSERVATIVE' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : 'text-slate-500'}`}>{t('profile.conservative')}</button>
                                <button onClick={() => { updateSettings({ riskLevel: 'AGGRESSIVE' }); triggerHaptic('selection'); }} className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${settings.riskLevel === 'AGGRESSIVE' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'text-slate-500'}`}>{t('profile.aggressive')}</button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.8 }}
                    className="bg-brand-card/40 border border-white/5 rounded-[2.5rem] p-6 mb-8 shadow-inner relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><ActivityIcon className="w-20 h-20 text-brand-cyan" /></div>
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] font-orbitron flex items-center gap-2">
                            <LinkIcon className="w-4 h-4 text-brand-cyan" /> {t('profile.web3')}
                        </h3>
                        {wallet.isConnected && (
                            <button onClick={() => setShowTxHistory(true)} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black text-brand-cyan uppercase">{t('profile.history')}</button>
                        )}
                    </div>
                    
                    <div className="space-y-4">
                        <div className={`p-5 rounded-3xl border transition-all ${wallet.isConnected ? 'bg-brand-cyan/5 border-brand-cyan/30' : 'bg-black/40 border-dashed border-white/10'}`}>
                             <div className="flex items-center justify-between mb-4">
                                 <div className="flex items-center gap-4">
                                     <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${wallet.isConnected ? 'bg-brand-cyan/10 border-brand-cyan/40 text-brand-cyan' : 'bg-white/5 border-white/5 text-slate-700'}`}>
                                         {wallet.isConnected ? <ZapIcon className="w-6 h-6 animate-pulse" /> : <ShieldIcon className="w-6 h-6" />}
                                     </div>
                                     <div>
                                         <p className="text-white font-black text-xs uppercase tracking-widest">{wallet.isConnected ? (wallet.walletType || t('profile.connected_wallet')) : t('profile.no_wallet')}</p>
                                         <p className={`text-[9px] font-mono uppercase mt-0.5 ${wallet.isConnected ? 'text-brand-green' : 'text-slate-600'}`}>
                                            {wallet.isConnected ? `Status: ${t('profile.connected')} (${wallet.chain})` : `Status: ${t('profile.restricted')}`}
                                         </p>
                                     </div>
                                 </div>
                                 <button 
                                    onClick={() => wallet.isConnected ? disconnectWallet() : setShowWalletModal(true)} 
                                    className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase border transition-all ${wallet.isConnected ? 'border-red-500/30 text-red-500 hover:bg-red-500/10' : 'bg-brand-cyan text-black border-brand-cyan shadow-lg active:scale-95'}`}
                                 >
                                     {wallet.isConnected ? t('profile.disconnect') : t('profile.initialize')}
                                 </button>
                             </div>

                             {wallet.isConnected && wallet.address && (
                                <div className="bg-black/60 rounded-2xl p-4 border border-white/5 flex items-center justify-between cursor-copy active:bg-white/5 transition-colors" onClick={handleCopyAddress}>
                                    <div>
                                        <p className="text-[8px] text-slate-600 uppercase font-black mb-1">{t('profile.contract_address')}</p>
                                        <p className="text-xs font-mono text-brand-cyan font-bold tracking-tight">{walletService.formatAddress(wallet.address)}</p>
                                    </div>
                                    <FileTextIcon className="w-4 h-4 text-slate-600" />
                                </div>
                             )}
                        </div>
                    </div>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.9 }}
                    className="grid grid-cols-1 gap-3"
                >
                    <button onClick={exportData} className="w-full py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase text-white hover:bg-white/10 transition-all flex items-center justify-center gap-3 tracking-[0.2em] group shadow-xl">
                        <FileTextIcon className="w-4 h-4 text-slate-500 group-hover:text-white" /> {t('profile.backup')}
                    </button>
                    <button onClick={logout} className="w-full py-5 border border-dashed border-red-500/30 rounded-2xl text-[10px] font-black uppercase text-red-500/70 hover:text-red-500 hover:bg-red-500/5 transition-all tracking-[0.2em] mt-2 shadow-inner">
                        {t('profile.logout')}
                    </button>
                </motion.div>

                {/* --- LEGAL, RISK DISCLAIMER & SUPPORT SECTION --- */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 1.0 }}
                    className="mt-8 bg-black/40 border border-white/5 rounded-3xl p-6 text-center"
                >
                    <div className="w-12 h-12 rounded-full bg-brand-cyan/10 border border-brand-cyan/30 flex items-center justify-center mx-auto mb-4">
                        <StorkIcon className="w-6 h-6 text-brand-cyan" />
                    </div>
                    <h3 className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] font-orbitron mb-3">
                        {t('profile.about')} & Legal
                    </h3>

                    {/* Official Risk Disclaimer Box */}
                    <div className="text-left mb-4 p-4 rounded-2xl bg-black/60 border border-amber-500/20 text-slate-300 font-mono text-[10px] leading-relaxed">
                        <div className="flex items-center gap-1.5 text-amber-400 font-bold uppercase mb-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                            <span>{t('profile.disclaimer_title')}</span>
                        </div>
                        <p className="text-slate-400 mb-2">
                            {t('disclaimer.text')}
                        </p>
                        <p className="text-[9px] text-slate-500">
                            SPONSORED
                        </p>
                    </div>

                    {/* Support & Legal Links */}
                    <div className="space-y-3 text-xs font-mono text-slate-300">
                        <p className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-slate-500">{t('profile.support_label')}</span> 
                            <a href="https://t.me/storkcrypto" target="_blank" rel="noopener noreferrer" className="font-bold text-brand-cyan hover:underline flex items-center gap-1">
                                <span>@storkcrypto</span>
                                <span className="text-[9px] bg-brand-cyan/10 text-brand-cyan px-1.5 py-0.5 rounded">24/7 Support</span>
                            </a>
                        </p>
                        <p className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-slate-500">{t('profile.email')}</span> 
                            <a href="mailto:contact@storkcrypto.io" className="font-bold text-slate-300 hover:text-white hover:underline">contact@storkcrypto.io</a>
                        </p>
                        <p className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-slate-500">{t('profile.terms_label')}</span> 
                            <button type="button" className="font-bold text-brand-purple cursor-pointer hover:underline" onClick={() => { closeAllHelpModals(); setShowLegalModal('terms'); }}>{t('profile.terms_label')}</button>
                        </p>
                        <p className="flex justify-between items-center pb-2">
                            <span className="text-slate-500">{t('profile.privacy_label')}</span> 
                            <button type="button" className="font-bold text-brand-purple cursor-pointer hover:underline" onClick={() => { closeAllHelpModals(); setShowLegalModal('privacy'); }}>{t('profile.privacy_label')}</button>
                        </p>
                    </div>
                </motion.div>
            </div>

            {showWalletModal && <WalletConnectModal onClose={() => setShowWalletModal(false)} />}
            {showTxHistory && <TransactionHistoryModal onClose={() => setShowTxHistory(false)} />}
            {showAdminPanel && <AdminDashboard onClose={() => setShowAdminPanel(false)} />}
            {showSubscription && <SubscriptionModal onClose={() => setShowSubscription(false)} />}
            {showAdInquiry && <AdInquiryModal onClose={() => setShowAdInquiry(false)} />}
            {showAvatarModal && <AvatarSelectionModal onClose={() => setShowAvatarModal(false)} onSelect={handleAvatarUpdate} />}
            {showTwoFactor && <TwoFactorModal onClose={() => setShowTwoFactor(false)} />}

            {/* Legal Terms & Privacy Modal */}
            {showLegalModal && (
                <div 
                    role="dialog"
                    aria-modal="true"
                    aria-label={showLegalModal === 'terms' ? t('profile.terms_label') : t('profile.privacy_label')}
                    className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
                >
                    <div className="w-full max-w-md bg-[#050b14] border border-white/20 rounded-3xl p-6 shadow-2xl relative max-h-[85vh] flex flex-col">
                        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                            <h3 className="font-orbitron font-bold text-sm text-white uppercase tracking-wider">
                                {showLegalModal === 'terms' ? t('profile.terms_label') : t('profile.privacy_label')}
                            </h3>
                            <button
                                onClick={() => setShowLegalModal(null)}
                                aria-label={t('common.close')}
                                className="w-8 h-8 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="overflow-y-auto custom-scrollbar flex-1 text-xs text-slate-300 font-mono leading-relaxed space-y-3 pr-1">
                            {showLegalModal === 'terms' ? (
                                <p>{t('profile.legal_terms_body')}</p>
                            ) : (
                                <p>{t('profile.legal_privacy_body')}</p>
                            )}
                        </div>
                        <button
                            onClick={() => setShowLegalModal(null)}
                            className="mt-4 w-full py-3 bg-brand-cyan text-black font-orbitron font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white transition-colors"
                        >
                            {t('legal.understood')}
                        </button>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default ProfileScreen;
