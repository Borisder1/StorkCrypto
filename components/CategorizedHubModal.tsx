import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { triggerHaptic } from '../utils/haptics';
import { getTranslation } from '../utils/translations';
import { resolveTelegramAvatarUrl, resolveTelegramDisplayName } from '../utils/telegram';
import { 
    RadarIcon, ActivityIcon, PieChartIcon, NewspaperIcon, BotIcon,
    ShieldIcon, ZapIcon, GlobeIcon, WalletIcon, BellIcon, UsersIcon, SparklesIcon,
    TerminalIcon, SearchIcon, AwardIcon, BookIcon, UserIcon
} from './icons';

interface CategorizedHubModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CategorizedHubModal: React.FC<CategorizedHubModalProps> = ({ isOpen, onClose }) => {
    const { 
        settings,
        userStats,
        navigateTo, 
        openAcademy,
        setShowAirdrop, 
        setShowCalendar, 
        setShowSentinel, 
        setShowWhaleRadar, 
        setShowStrategyBuilder, 
        setShowSentimentPulse, 
        setShowLiquidationHeatmap, 
        setShowTaxCalculator, 
        setShowCompetitorMatrix,
        setSubscriptionOpen,
        setShowReferral,
        setShowLeaderboard,
        setIsAIChatOpen
    } = useStore();

    const t = (key: string) => getTranslation(settings?.language || 'en', key);
    const [searchQuery, setSearchQuery] = useState('');
    const [avatarErr, setAvatarErr] = useState(false);

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!isOpen) return null;

    const handleAction = (action: () => void) => {
        triggerHaptic('light');
        action();
        onClose();
    };

    const resolvedAvatar = !avatarErr ? resolveTelegramAvatarUrl(userStats?.avatarUrl, userStats?.username) : null;
    const tgIdentity = resolveTelegramDisplayName(userStats || {}, t('nav.profile'));

    const langCode = (settings?.language as string) === 'ua' ? 'uk' : (settings?.language || 'uk');
    const isUk = langCode === 'uk';
    const isRu = langCode === 'ru';
    const isPl = langCode === 'pl';

    const categories = [
        {
            title: t('hub.cat_ai'),
            items: [
                { name: t('hub.tool_signals'), icon: <ActivityIcon className="text-brand-cyan" />, desc: isUk ? 'TP1-TP3 · Реєстр R · Скрінер SMC · Candle Replay' : isRu ? 'TP1-TP3 · Реестр R · Скринер SMC · Candle Replay' : isPl ? 'TP1-TP3 · Rejestr R · Screener SMC · Replay' : 'TP1-TP3 · Honest Ledger · SMC Screener · Replay', action: () => handleAction(() => navigateTo('signals')) },
                { name: isUk ? 'Журнал Дисципліни' : isRu ? 'Журнал Дисциплины' : isPl ? 'Dziennik Dyscypliny' : 'Trading Discipline Journal', icon: <PieChartIcon className="text-emerald-400" />, desc: isUk ? 'Календар PnL · Equity Curve · Аналіз помилок' : isRu ? 'Календарь PnL · Equity Curve · Анализ ошибок' : isPl ? 'Kalendarz PnL · Krzywa kapitału · Błędy' : 'PnL Calendar · Equity Curve · Mistake Diagnostics', action: () => handleAction(() => navigateTo('portfolio')) },
                { name: t('hub.tool_whale'), icon: <RadarIcon className="text-purple-400" />, desc: t('hub.whale_radar_desc'), action: () => handleAction(() => setShowWhaleRadar(true)) },
                { name: t('hub.tool_heatmap'), icon: <ZapIcon className="text-amber-400" />, desc: t('hub.heatmap_desc'), action: () => handleAction(() => setShowLiquidationHeatmap(true)) },
                { name: t('hub.tool_sentiment'), icon: <SparklesIcon className="text-pink-400" />, desc: t('hub.sentiment_desc'), action: () => handleAction(() => setShowSentimentPulse(true)) },
                { name: t('hub.tool_matrix'), icon: <GlobeIcon className="text-blue-400" />, desc: t('hub.matrix_desc'), action: () => handleAction(() => setShowCompetitorMatrix(true)) },
                { name: t('hub.tool_analytics'), icon: <PieChartIcon className="text-brand-cyan" />, desc: t('analytics.title'), action: () => handleAction(() => navigateTo('analytics')) },
            ]
        },
        {
            title: t('hub.cat_scanners'),
            items: [
                { name: t('hub.tool_scanner'), icon: <RadarIcon className="text-brand-green" />, desc: t('hub.scanner_desc'), action: () => handleAction(() => navigateTo('scanner')) },
                { name: t('hub.tool_strategy'), icon: <TerminalIcon className="text-amber-300" />, desc: t('hub.strategy_desc'), action: () => handleAction(() => setShowStrategyBuilder(true)) },
                { name: t('hub.tool_tax'), icon: <PieChartIcon className="text-emerald-400" />, desc: t('hub.tax_desc'), action: () => handleAction(() => setShowTaxCalculator(true)) },
                { name: t('hub.tool_sentinel'), icon: <ShieldIcon className="text-red-400" />, desc: t('hub.sentinel_desc'), action: () => handleAction(() => setShowSentinel(true)) },
            ]
        },
        {
            title: t('hub.cat_news'),
            items: [
                { name: t('nav.media'), icon: <BookIcon className="text-brand-purple" />, desc: t('hub.academy_desc'), action: () => handleAction(() => openAcademy('ALL')) },
                { name: t('nav.news'), icon: <NewspaperIcon className="text-blue-400" />, desc: t('hub.news_desc'), action: () => handleAction(() => navigateTo('news')) },
                { name: t('hub.tool_calendar'), icon: <ZapIcon className="text-amber-400" />, desc: 'US CPI · FOMC · NFP · Core PCE · XAU · DXY · S&P 500', action: () => handleAction(() => setShowCalendar(true)) },
            ]
        },
        {
            title: t('hub.cat_rewards'),
            items: [
                { name: t('nav.profile'), icon: <UserIcon className="text-brand-cyan" />, desc: t('hub.profile_desc'), action: () => handleAction(() => navigateTo('profile')) },
                { name: t('hub.tool_airdrop'), icon: <AwardIcon className="text-amber-300" />, desc: t('hub.airdrop_desc'), action: () => handleAction(() => setShowAirdrop(true)) },
                { name: t('hub.tool_referral'), icon: <UsersIcon className="text-emerald-400" />, desc: t('hub.referral_desc'), action: () => handleAction(() => setShowReferral(true)) },
                { name: t('hub.tool_leaderboard'), icon: <SparklesIcon className="text-yellow-400" />, desc: t('hub.leaderboard_desc'), action: () => handleAction(() => setShowLeaderboard(true)) },
                { name: t('hub.tool_pro'), icon: <AwardIcon className="text-purple-400" />, desc: t('hub.pro_desc'), action: () => handleAction(() => setSubscriptionOpen(true)) },
            ]
        }
    ];

    const filteredCategories = categories.map(cat => ({
        ...cat,
        items: cat.items.filter(item => 
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            item.desc.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(cat => cat.items.length > 0);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-modal flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-0 sm:p-4">
                <motion.div 
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="hub-modal-title"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "100%", opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="w-full max-w-lg bg-[#050b14] border border-white/15 rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,240,255,0.2)]"
                >
                    {/* Header */}
                    <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 flex items-center justify-center">
                                <ZapIcon className="w-4 h-4 text-brand-cyan" />
                            </div>
                            <div>
                                <h2 id="hub-modal-title" className="font-orbitron font-bold text-sm text-white uppercase tracking-wider">
                                    {t('hub.title')}
                                </h2>
                                <p className="text-[9px] font-mono text-slate-400 uppercase">
                                    {t('hub.subtitle')}
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={onClose}
                            aria-label={`Закрити ${t('hub.title')}`}
                            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Top Quick Access: User Profile & Crypto Academy */}
                    <div className="px-3 pt-3 pb-2 bg-black/30 border-b border-white/10 grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => handleAction(() => navigateTo('profile'))}
                            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-gradient-to-r from-brand-cyan/15 to-white/5 hover:from-brand-cyan/25 border border-brand-cyan/35 text-left transition-all active:scale-95"
                        >
                            <div className="w-10 h-10 rounded-xl bg-black/60 border border-brand-cyan/40 overflow-hidden flex items-center justify-center shrink-0">
                                {resolvedAvatar ? (
                                    <img src={resolvedAvatar} alt={tgIdentity.displayName} onError={() => setAvatarErr(true)} className="w-full h-full object-cover" />
                                ) : (
                                    <UserIcon className="w-5 h-5 text-brand-cyan" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-orbitron font-black text-white truncate">{tgIdentity.displayName}</p>
                                <p className="text-[9px] font-mono text-brand-cyan truncate">{t('nav.profile')} · LVL {userStats?.level || 1}</p>
                            </div>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleAction(() => openAcademy('ALL'))}
                            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-gradient-to-r from-brand-purple/20 to-white/5 hover:from-brand-purple/30 border border-brand-purple/35 text-left transition-all active:scale-95"
                        >
                            <div className="w-10 h-10 rounded-xl bg-brand-purple/20 border border-brand-purple/40 flex items-center justify-center shrink-0 text-brand-purple">
                                <BookIcon className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-orbitron font-black text-white truncate">{t('nav.media')}</p>
                                <p className="text-[9px] font-mono text-brand-purple truncate">Bitcoin · 17 Patterns</p>
                            </div>
                        </button>
                    </div>

                    {/* Search Input */}
                    <div className="p-3 bg-black/20 border-b border-white/5">
                        <div className="relative">
                            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Пошук інструментів"
                                placeholder={t('hub.search_placeholder')}
                                className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/10 rounded-xl text-xs text-white placeholder:text-slate-500 focus:border-brand-cyan outline-none font-mono"
                            />
                        </div>
                    </div>

                    {/* Categorized List */}
                    <div className="p-4 overflow-y-auto custom-scrollbar space-y-6 flex-1">
                        {filteredCategories.map((cat, idx) => (
                            <div key={idx} className="space-y-2">
                                <h3 className="text-[10px] font-orbitron font-bold uppercase text-brand-cyan tracking-wider flex items-center gap-1.5">
                                    {cat.title}
                                </h3>
                                <div className="grid grid-cols-1 gap-2">
                                    {cat.items.map((item, itemIdx) => (
                                        <button
                                            key={itemIdx}
                                            onClick={item.action}
                                            aria-label={`Відкрити ${item.name}: ${item.desc}`}
                                            className="w-full p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-cyan/40 flex items-center gap-3 transition-all text-left active:scale-[0.98] group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                                {item.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-xs text-white group-hover:text-brand-cyan transition-colors truncate">
                                                    {item.name}
                                                </p>
                                                <p className="text-[10px] text-slate-400 font-mono truncate">
                                                    {item.desc}
                                                </p>
                                            </div>
                                            <span className="text-slate-500 text-xs font-mono group-hover:translate-x-0.5 transition-transform">→</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
