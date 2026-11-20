
import { StateCreator } from 'zustand';
import { StoreState, AppSlice, SubscriptionRequest, WhaleTransaction } from '../../types';
import { getDeviceId, supabase } from '../../services/supabaseClient';

const isInitialOnboardingDone = (): boolean => {
    try {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('stork_onboarding_completed_v1') === 'true';
        }
    } catch {}
    return false;
};

const notifyOverlayCoordinator = (source: string) => {
    try {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('stork_close_help_modals', { detail: { source } }));
        }
    } catch {}
};

export const createAppSlice: StateCreator<StoreState, [], [], AppSlice> = (set, get) => ({
    // Unified Modal State: exactly ONE activeModal at any time
    activeModal: null,
    openModal: (modal) => {
        notifyOverlayCoordinator('openModal');
        // Automatically closes any previous modal and opens the new one atomically
        set({
            activeModal: modal,
            // Sync legacy boolean flags for backward compatibility
            isAIChatOpen: modal?.kind === 'chat',
            showCalendar: modal?.kind === 'calendar',
            showReferral: modal?.kind === 'referral',
            showAirdrop: modal?.kind === 'airdrop',
            showLeaderboard: modal?.kind === 'leaderboard',
            showSentinel: modal?.kind === 'sentinel',
            showWhaleRadar: modal?.kind === 'radar',
            showStrategyBuilder: modal?.kind === 'strategy',
            showSentimentPulse: modal?.kind === 'sentiment',
            showLiquidationHeatmap: modal?.kind === 'heatmap',
            showTaxCalculator: modal?.kind === 'tax',
            showCompetitorMatrix: modal?.kind === 'competitor',
            isSubscriptionOpen: modal?.kind === 'subscription',
        });
    },
    closeModal: () => {
        notifyOverlayCoordinator('closeModal');
        set({
            activeModal: null,
            isAIChatOpen: false,
            showCalendar: false,
            showReferral: false,
            showAirdrop: false,
            showLeaderboard: false,
            showSentinel: false,
            showWhaleRadar: false,
            showStrategyBuilder: false,
            showSentimentPulse: false,
            showLiquidationHeatmap: false,
            showTaxCalculator: false,
            showCompetitorMatrix: false,
            isSubscriptionOpen: false,
        });
    },

    settings: {
        language: 'en', theme: 'cyan', themeMode: 'twilight', riskLevel: 'CONSERVATIVE',
        interfaceMode: 'PRO',
        isAuthenticated: true, 
        soundEnabled: true, 
        adsEnabled: true, dataSaver: false,
        onboardingComplete: isInitialOnboardingDone(), marketOverride: 'NORMAL', 
        adminTreasuryWallet: '',
        xpToProRate: 500, 
        pendingSubRequests: [],
        subscriptionPlans: [
            { id: 'PRO', name: 'PRO', price: 9.99, features: ['Unlimited Signals', 'No Ads'] },
            { id: 'WHALE', name: 'WHALE', price: 49.99, features: ['On-Chain Intel', 'Personal Advisor'] }
        ],
        twoFactorEnabled: false,
        dashboardConfig: {
            showMarketSummary: true,
            showConnectivity: true,
            showMarketPulse: true,
            showInsights: true,
            showWhaleTracker: true,
            showQuests: true
        }
    },
    updateSettings: (newSettings) => set(state => {
        if (newSettings.onboardingComplete === true) {
            try {
                if (typeof window !== 'undefined') {
                    localStorage.setItem('stork_onboarding_completed_v1', 'true');
                }
            } catch {}
        }
        return { settings: { ...state.settings, ...newSettings } };
    }),
    activeTab: 'home',
    navigateTo: (tab) => {
        notifyOverlayCoordinator('navigateTo');
        set({ activeTab: tab });
    },
    selectedAcademyCategory: null,
    openAcademy: (category) => {
        notifyOverlayCoordinator('openAcademy');
        set({
            selectedAcademyCategory: category || null,
            activeTab: 'media'
        });
    },
    setSelectedAcademyCategory: (category) => set({ selectedAcademyCategory: category }),
    isAIChatOpen: false,
    setIsAIChatOpen: (isOpen) => {
        if (isOpen) get().openModal({ kind: 'chat' });
        else if (get().activeModal?.kind === 'chat') get().closeModal();
        else set({ isAIChatOpen: false });
    },
    showCalendar: false,
    setShowCalendar: (show) => {
        if (show) get().openModal({ kind: 'calendar' });
        else if (get().activeModal?.kind === 'calendar') get().closeModal();
        else set({ showCalendar: false });
    },
    showReferral: false,
    setShowReferral: (show) => {
        if (show) get().openModal({ kind: 'referral' });
        else if (get().activeModal?.kind === 'referral') get().closeModal();
        else set({ showReferral: false });
    },
    showAirdrop: false,
    setShowAirdrop: (show) => {
        if (show) get().openModal({ kind: 'airdrop' });
        else if (get().activeModal?.kind === 'airdrop') get().closeModal();
        else set({ showAirdrop: false });
    },
    showLeaderboard: false,
    setShowLeaderboard: (show) => {
        if (show) get().openModal({ kind: 'leaderboard' });
        else if (get().activeModal?.kind === 'leaderboard') get().closeModal();
        else set({ showLeaderboard: false });
    },
    
    claimMining: async () => {
        const state = get();
        const userId = state.userStats.id;
        const now = Date.now();
        const lastClaim = new Date(state.userStats.mining.lastClaimTime).getTime();
        
        // Prevent concurrent calls within 1.5 seconds
        if (now - lastClaim < 1500) return;

        const diffSeconds = Math.min((now - lastClaim) / 1000, state.userStats.mining.storageCapacity * 3600);
        const estimatedEarned = diffSeconds * state.userStats.mining.miningRate;

        if (estimatedEarned < 0.01) return;

        const newBalance = state.userStats.storkBalance + estimatedEarned;
        const newTime = new Date(now).toISOString();

        set(s => ({
            userStats: {
                ...s.userStats,
                storkBalance: newBalance,
                mining: { ...s.userStats.mining, lastClaimTime: newTime }
            }
        }));

        if (userId && userId !== 'INIT' && !userId.startsWith('GUEST')) {
            try {
                await supabase.from('profiles').update({ 
                    stork_balance: newBalance,
                    last_claim_time: newTime
                }).eq('id', userId);
            } catch (e) {
                console.error("Failed to sync mining claim to DB");
            }
        }
    },

    completeAirdropTask: async (taskId) => {
        let taskReward = 0;
        set(s => {
            const task = s.userStats.tasks.find(t => t.id === taskId);
            if (!task || task.isCompleted) return s;
            taskReward = task.reward;
            return {
                userStats: {
                    ...s.userStats,
                    storkBalance: s.userStats.storkBalance + task.reward,
                    tasks: s.userStats.tasks.map(t => t.id === taskId ? { ...t, isCompleted: true } : t)
                }
            };
        });

        if (taskReward > 0) {
            const userId = get().userStats.id;
            if (userId && userId !== 'INIT' && !userId.startsWith('GUEST')) {
                try {
                    await supabase.rpc('claim_task_reward', { user_id_input: userId, task_id_input: taskId, reward_amount: taskReward });
                } catch (e) {
                    console.error("Failed to sync task reward to DB", e);
                }
            }
        }
    },

    partnerTasks: [],
    addPartnerTask: (task) => set(state => ({ partnerTasks: [...state.partnerTasks, task] })),
    removePartnerTask: (id) => set(state => ({ partnerTasks: state.partnerTasks.filter(t => t.id !== id) })),
    activeBanners: [{ id: 'd1', title: 'Bybit Bonus', subtitle: 'Join Now', link: 'https://bybit.com', colorFrom: '#F7A600', colorTo: '#000000', active: true }],
    addBanner: (banner) => set(state => ({ activeBanners: [...state.activeBanners, banner] })),
    removeBanner: (id) => set(state => ({ activeBanners: state.activeBanners.filter(b => b.id !== id) })),

    showSentinel: false,
    setShowSentinel: (show) => {
        if (show) get().openModal({ kind: 'sentinel' });
        else if (get().activeModal?.kind === 'sentinel') get().closeModal();
        else set({ showSentinel: false });
    },
    showWhaleRadar: false,
    setShowWhaleRadar: (show) => {
        if (show) get().openModal({ kind: 'radar' });
        else if (get().activeModal?.kind === 'radar') get().closeModal();
        else set({ showWhaleRadar: false });
    },
    showStrategyBuilder: false,
    setShowStrategyBuilder: (show) => {
        if (show) get().openModal({ kind: 'strategy' });
        else if (get().activeModal?.kind === 'strategy') get().closeModal();
        else set({ showStrategyBuilder: false });
    },
    showSentimentPulse: false,
    setShowSentimentPulse: (show) => {
        if (show) get().openModal({ kind: 'sentiment' });
        else if (get().activeModal?.kind === 'sentiment') get().closeModal();
        else set({ showSentimentPulse: false });
    },
    showLiquidationHeatmap: false,
    setShowLiquidationHeatmap: (show) => {
        if (show) get().openModal({ kind: 'heatmap' });
        else if (get().activeModal?.kind === 'heatmap') get().closeModal();
        else set({ showLiquidationHeatmap: false });
    },
    showTaxCalculator: false,
    setShowTaxCalculator: (show) => {
        if (show) get().openModal({ kind: 'tax' });
        else if (get().activeModal?.kind === 'tax') get().closeModal();
        else set({ showTaxCalculator: false });
    },
    showCompetitorMatrix: false,
    setShowCompetitorMatrix: (show) => {
        if (show) get().openModal({ kind: 'competitor' });
        else if (get().activeModal?.kind === 'competitor') get().closeModal();
        else set({ showCompetitorMatrix: false });
    },
    updateSentinelConfig: async (config) => {
        set(state => ({
            userStats: { ...state.userStats, sentinel: { ...state.userStats.sentinel, ...config } }
        }));
        
        // Sync Sentinel to DB for Backend access
        const state = get();
        if (state.userStats.id !== 'INIT' && !state.userStats.id.startsWith('GUEST')) {
            await supabase.from('profiles').update({ 
                sentinel_config: state.userStats.sentinel 
            }).eq('id', state.userStats.id);
        }
    },

    toast: { visible: false, message: '' },
    showToast: (message) => {
        set({ toast: { visible: true, message } });
        setTimeout(() => set({ toast: { visible: false, message: '' } }), 3000);
    },
    isSubscriptionOpen: false,
    setSubscriptionOpen: (open) => {
        if (open) get().openModal({ kind: 'subscription' });
        else if (get().activeModal?.kind === 'subscription') get().closeModal();
        else set({ isSubscriptionOpen: false });
    },

    network: { latency: 42, status: 'OPTIMAL', lastSync: new Date().toISOString() },
    updateNetwork: (latency) => set(state => ({ network: { latency, status: 'OPTIMAL', lastSync: new Date().toISOString() } })),
    maintenanceMode: false,
    toggleMaintenance: (val) => set({ maintenanceMode: val }),

    userStats: { 
        id: 'INIT', username: 'GUEST', firstName: 'OPERATOR', 
        storkBalance: 0, signalsGenerated: 0, subscriptionTier: 'FREE', 
        trialActive: true, 
        trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), 
        xp: 0, level: 1, referralCount: 0, demoBalance: 10000,
        shadowHistory: [], role: 'USER',
        mining: { isActive: true, miningRate: 0.01, lastClaimTime: new Date().toISOString(), storageCapacity: 8 },
        tasks: [
            { id: 't1', title: 'Connect Wallet', reward: 500, icon: 'WALLET', isCompleted: false },
            { id: 't2', title: 'Join Channel', reward: 1000, icon: 'TELEGRAM', isCompleted: false, link: 'https://t.me/StorkCrypto' }
        ],
        sentinel: { 
            active: false, whaleThreshold: 500000, trackWhales: true, trackVolatility: true, trackSentiment: false, 
            notifyExpiringPack: true, notifyBreakingNews: true, // NEW DEFAULTS
            quietHoursStart: '23:00', quietHoursEnd: '07:00' 
        },
        telegramStars: 500
    },
    
    checkTrialStatus: () => set(state => {
        const isPaid = state.userStats.subscriptionTier !== 'FREE';
        const isValid = new Date() < new Date(state.userStats.trialEndsAt);
        return {
            userStats: {
                ...state.userStats,
                trialActive: isPaid ? false : isValid
            }
        };
    }),
    hasProAccess: () => {
        const u = get().userStats;
        if (u.subscriptionTier !== 'FREE') return true;
        return u.trialActive && new Date() < new Date(u.trialEndsAt);
    },
    
    whaleHistory: [],
    addWhaleTransaction: (tx) => set(state => ({ whaleHistory: [tx, ...state.whaleHistory].slice(0, 50) })),
    getWhaleStats: () => {
        const history = get().whaleHistory;
        if (!history || history.length === 0) {
            return { buyVolume1h: 0, sellVolume1h: 0, netFlow1h: 0, sentimentBias: 'NEUTRAL' as const };
        }
        let buy = 0;
        let sell = 0;
        history.forEach(tx => {
            if (tx.type === 'WHALE_ACCUMULATION') {
                buy += tx.valueUsd || 0;
            } else if (tx.type === 'EXCHANGE_INFLOW') {
                sell += tx.valueUsd || 0;
            }
        });
        const netFlow = buy - sell;
        const bias = netFlow > 100000 ? 'BULLISH' : (netFlow < -100000 ? 'BEARISH' : 'NEUTRAL');
        return { buyVolume1h: buy, sellVolume1h: sell, netFlow1h: netFlow, sentimentBias: bias as any };
    },

    grantXp: (amount, reason) => {
        const state = get();
        const newXp = state.userStats.xp + amount;
        set(s => ({ userStats: { ...s.userStats, xp: newXp, level: Math.floor(newXp / 500) + 1 } }));
        if (state.userStats.id !== 'INIT' && !state.userStats.id.startsWith('GUEST')) {
            supabase.from('profiles').update({ xp: newXp }).eq('id', state.userStats.id).then();
        }
    },
    addXp: (amount) => {
        get().grantXp(amount, 'ACADEMY_QUIZ');
    },

    upgradeUserTier: (tier, days = 30) => {
        const expiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
        set(s => ({
            userStats: {
                ...s.userStats,
                subscriptionTier: tier as any,
                trialActive: false,
                trialEndsAt: expiry
            }
        }));
        const state = get();
        if (state.userStats.id && !state.userStats.id.startsWith('GUEST')) {
            supabase.from('profiles').update({
                subscription_tier: tier,
                trial_ends_at: expiry
            }).eq('id', state.userStats.id).then();
        }
    },
    redeemXpForPro: (days) => {
        const state = get();
        const safeDays = Math.max(1, Math.min(7, Math.floor(days || 1)));
        const rate = state.settings.xpToProRate || 500;
        const cost = safeDays * rate;
        if (state.userStats.xp < cost) {
            state.showToast(`Need ${cost} XP`);
            return;
        }
        const baseTime = Math.max(Date.now(), new Date(state.userStats.trialEndsAt || Date.now()).getTime());
        const newExpiry = new Date(baseTime + safeDays * 24 * 60 * 60 * 1000).toISOString();
        set(s => ({
            userStats: {
                ...s.userStats,
                xp: s.userStats.xp - cost,
                trialActive: s.userStats.subscriptionTier === 'FREE',
                trialEndsAt: newExpiry,
            }
        }));
        state.showToast(`Trial +${safeDays}d unlocked`);
    },
    getRankName: () => 'DATA_SENTINEL',
    levelUpState: { visible: false, level: 1, rewards: [] },
    closeLevelUp: () => set(state => ({ levelUpState: { ...state.levelUpState, visible: false } })),
    notifications: [],
    customNews: [],
    injectNews: (news) => set(state => ({ customNews: [news, ...state.customNews] })),
    chatHistory: [],
    addChatMessage: (msg) => set(state => ({ chatHistory: [...state.chatHistory, msg] })),
    clearChat: () => set({ chatHistory: [] }),
    strategies: [],
    saveStrategy: (s) => {
        set(state => ({ strategies: [...state.strategies, s] }));
        get().updateQuestProgress('TRADE', 1);
    },
    deleteStrategy: (id) => set(state => ({ strategies: state.strategies.filter(s => s.id !== id) })),
    alerts: [],
    addAlert: (a) => set(state => ({ alerts: [...state.alerts, a] })),
    removeAlert: (id) => set(state => ({ alerts: state.alerts.filter(a => a.id !== id) })),
    quests: [
        { id: 'q1', type: 'TRADE', title: 'First Trade', description: 'Run a simulation using paper trading.', rewardXp: 100, progress: 0, target: 1, isClaimed: false },
        { id: 'q2', type: 'SCAN', title: 'Market Scanner', description: 'Scan the market using the Neural terminal.', rewardXp: 50, progress: 0, target: 5, isClaimed: false },
        { id: 'q3', type: 'SOCIAL', title: 'Invite Friends', description: 'Invite a friend to use the application.', rewardXp: 200, progress: 0, target: 1, isClaimed: false },
        { id: 'q4', type: 'ACADEMY', title: 'Tactical Academy', description: 'Pass an Academy drill or knowledge quiz.', rewardXp: 150, progress: 0, target: 1, isClaimed: false }
    ],
    claimQuestReward: (id) => {
        let rewardToGrant = 0;
        let questTitle = '';
        set(s => {
            const quest = s.quests.find(q => q.id === id);
            if (!quest || quest.progress < quest.target || quest.isClaimed) {
                return s;
            }
            rewardToGrant = quest.rewardXp;
            questTitle = quest.title;
            return {
                quests: s.quests.map(q => q.id === id ? { ...q, isClaimed: true } : q)
            };
        });

        if (rewardToGrant > 0) {
            get().grantXp(rewardToGrant, `Quest Completed: ${questTitle}`);
            if (get().showToast) get().showToast(`Quest Completed: ${questTitle}`);
        }
    },
    updateQuestProgress: (type, amount) => {
        set(s => ({
            quests: s.quests.map(q => {
                if (q.type === type && !q.isClaimed) {
                    const newProgress = Math.min(q.target, q.progress + amount);
                    if (newProgress >= q.target && q.progress < q.target) {
                        if (get().showToast) setTimeout(() => get().showToast(`Quest Ready: ${q.title}`), 500);
                    }
                    return { ...q, progress: newProgress };
                }
                return q;
            })
        }));
    },
    copiedTraders: [],
    copyTrader: (trader, config) => {
        const state = get();
        if (config.collateral <= 0 || config.collateral > state.userStats.demoBalance) {
            state.showToast('Insufficient Paper USD balance');
            return;
        }
        set(s => {
            const exists = s.copiedTraders.some(t => t.id === trader.id);
            const nextList = exists
                ? s.copiedTraders.map(t => (t.id === trader.id ? { ...trader, activeVault: config } : t))
                : [{ ...trader, activeVault: config }, ...s.copiedTraders];
            return {
                copiedTraders: nextList,
                userStats: {
                    ...s.userStats,
                    demoBalance: Math.max(0, s.userStats.demoBalance - config.collateral),
                },
            };
        });
        state.updateQuestProgress('TRADE', 1);
        state.showToast(`Mirroring ${trader.name}`);
    },
    stopCopying: (id) => {
        set(s => {
            const target = s.copiedTraders.find(t => t.id === id);
            const refund = target?.activeVault ? Math.max(0, target.activeVault.collateral + target.activeVault.currentPnL) : 0;
            return {
                copiedTraders: s.copiedTraders.filter(t => t.id !== id),
                userStats: {
                    ...s.userStats,
                    demoBalance: s.userStats.demoBalance + refund,
                },
            };
        });
        get().showToast('Copy vault closed');
    },
    updateCopiedTraderPnL: (id, change, isProfit) => {
        set(s => ({
            copiedTraders: s.copiedTraders.map(t => {
                if (t.id !== id || !t.activeVault) return t;
                const delta = isProfit ? Math.abs(change) : -Math.abs(change);
                return {
                    ...t,
                    activeVault: {
                        ...t.activeVault,
                        currentPnL: t.activeVault.currentPnL + delta,
                    },
                };
            }),
        }));
    },
    socialFeed: [],
    following: [],
    followUser: (id) => set(s => ({
        following: s.following.includes(id) ? s.following : [...s.following, id],
    })),
    unfollowUser: (id) => set(s => ({
        following: s.following.filter(f => f !== id),
    })),
    isPublicProfile: true,
    togglePublicProfile: () => set(s => ({ isPublicProfile: !s.isPublicProfile })),
    watchlist: ['BTC', 'ETH'],
    focusedAcademyId: null,
    adRequests: [],
    submitAdRequest: (req) => set(s => ({
        adRequests: [{ id: `ad_${Date.now()}`, status: 'PENDING', createdAt: new Date().toISOString(), ...req }, ...s.adRequests],
    })),
    updateAdRequestStatus: (id, status) => set(s => ({
        adRequests: s.adRequests.map(r => (r.id === id ? { ...r, status } : r)),
    })),
    fetchAdRequests: () => {},
    updateSubscriptionPrice: (tier, price) => set(s => ({
        settings: {
            ...s.settings,
            subscriptionPlans: s.settings.subscriptionPlans.map(p =>
                p.id === tier ? { ...p, price: Number(price) || p.price } : p
            ),
        },
    })),
    updateUserStats: (stats) => set(state => ({ userStats: { ...state.userStats, ...stats } })),
    requestSubscriptionAction: (userId, planId, method, txHash) => {
        const req: SubscriptionRequest = {
            id: `sub_${Date.now()}`,
            userId,
            planId,
            method,
            status: 'PENDING',
            timestamp: new Date().toISOString(),
            txHash,
        };
        set(s => ({
            settings: {
                ...s.settings,
                pendingSubRequests: [req, ...(s.settings.pendingSubRequests || [])].slice(0, 20),
            },
        }));
    },
    processSubscriptionRequest: (requestId, approve) => set(s => ({
        settings: {
            ...s.settings,
            pendingSubRequests: s.settings.pendingSubRequests.map(r =>
                r.id === requestId ? { ...r, status: approve ? 'APPROVED' : 'REJECTED' } : r
            ),
        },
    })),
    telegramBotConnected: false,
    connectTelegramBot: () => set({ telegramBotConnected: true }),

    syncUserData: async (tgUser) => {
        let id = getDeviceId();
        if (tgUser?.id) id = `tg_${tgUser.id}`;

        // Auto-detect 4 languages if current language is still 'en' (default)
        const currentLang = get().settings.language;
        if (currentLang === 'en') {
            let detectedLang: 'en' | 'uk' | 'pl' | 'ru' = 'en';

            const tgLang = (tgUser?.language_code || (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.language_code || '').toLowerCase();
            const navLang = typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';
            const rawLang = tgLang || navLang;

            if (rawLang.startsWith('uk') || rawLang.startsWith('ua')) {
                detectedLang = 'uk';
            } else if (rawLang.startsWith('ru') || rawLang.startsWith('be') || rawLang.startsWith('kk')) {
                detectedLang = 'ru';
            } else if (rawLang.startsWith('pl')) {
                detectedLang = 'pl';
            }

            if (detectedLang !== 'en') {
                set(state => ({ settings: { ...state.settings, language: detectedLang } }));
            }
        }
        
        const tgAvatarFallback =
            tgUser?.photo_url ||
            (tgUser?.username ? `https://t.me/i/userpic/320/${String(tgUser.username).replace(/^@/, '')}.jpg` : undefined);

        try {
            const { data: profile } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();

            if (profile) {
                set(state => ({ 
                    userStats: { 
                        ...state.userStats, 
                        id: profile.id,
                        firstName: tgUser?.first_name || profile.first_name || state.userStats.firstName,
                        username: tgUser?.username || profile.username || state.userStats.username,
                        avatarUrl: tgAvatarFallback || localStorage.getItem('stork_user_avatar') || state.userStats.avatarUrl || undefined,
                        xp: Number(profile.xp) || 0,
                        storkBalance: Number(profile.stork_balance) || 0,
                        subscriptionTier: (profile.subscription_tier as any) || 'FREE',
                        sentinel: profile.sentinel_config || state.userStats.sentinel
                    } 
                }));
            } else {
                const { error: insErr } = await supabase.from('profiles').insert({ id });
                
                if (!insErr) {
                    await supabase.from('profiles').update({ 
                        first_name: tgUser?.first_name || 'OPERATOR',
                        username: tgUser?.username || '',
                        telegram_chat_id: tgUser?.telegram_chat_id || null, 
                        trial_ends_at: get().userStats.trialEndsAt,
                        subscription_tier: get().userStats.subscriptionTier,
                        last_active: new Date().toISOString()
                    }).eq('id', id);
                }
                set(state => ({ 
                    userStats: { 
                        ...state.userStats, 
                        id,
                        firstName: tgUser?.first_name || 'OPERATOR',
                        username: tgUser?.username || '',
                        avatarUrl: tgAvatarFallback || localStorage.getItem('stork_user_avatar') || undefined,
                    } 
                }));
            }
        } catch (e) {
            console.warn("DB_UPLINK_OFFLINE");
            set(state => ({ 
                userStats: { 
                    ...state.userStats, 
                    id,
                    firstName: tgUser?.first_name || state.userStats.firstName,
                    username: tgUser?.username || state.userStats.username,
                    avatarUrl: tgAvatarFallback || localStorage.getItem('stork_user_avatar') || state.userStats.avatarUrl
                } 
            }));
        } finally {
            set(state => ({ userStats: { ...state.userStats, id } }));
        }
    },
    
    redeemReferral: async (referrerId) => {
        const cleanRef = (referrerId || '').trim();
        if (!cleanRef || cleanRef === get().userStats.id) return;
        const alreadyRedeemed = typeof window !== 'undefined' && localStorage.getItem('stork_referral_redeemed');
        if (alreadyRedeemed) {
            get().showToast('Referral already claimed');
            return;
        }
        if (typeof window !== 'undefined') {
            try { localStorage.setItem('stork_referral_redeemed', cleanRef); } catch {}
        }
        set(s => ({
            userStats: {
                ...s.userStats,
                referralCount: s.userStats.referralCount + 1,
                storkBalance: s.userStats.storkBalance + 250,
            },
        }));
        get().updateQuestProgress('SOCIAL', 1);
        get().grantXp(200, 'Referral Activated');
        get().showToast('+250 STORK · Referral Activated');
    },
    exportData: () => {
        if (typeof window === 'undefined') return;
        const s = get();
        const payload = {
            version: 'stork-v10',
            exportedAt: new Date().toISOString(),
            settings: {
                language: s.settings.language,
                theme: s.settings.theme,
                themeMode: s.settings.themeMode,
                riskLevel: s.settings.riskLevel,
                soundEnabled: s.settings.soundEnabled,
                dashboardConfig: s.settings.dashboardConfig,
            },
            assets: s.assets,
            positions: s.positions,
            alerts: s.alerts,
            strategies: s.strategies,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `storkcrypto-backup-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        s.showToast('Backup exported');
    },
    importData: (rawJson) => {
        try {
            const parsed = JSON.parse(rawJson);
            if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
            set(s => ({
                settings: parsed.settings
                    ? {
                        ...s.settings,
                        ...parsed.settings,
                        language: (parsed.settings.language === 'ua' ? 'uk' : parsed.settings.language) || s.settings.language,
                    }
                    : s.settings,
                assets: Array.isArray(parsed.assets) ? parsed.assets : s.assets,
                positions: Array.isArray(parsed.positions) ? parsed.positions : s.positions,
                alerts: Array.isArray(parsed.alerts) ? parsed.alerts : s.alerts,
                strategies: Array.isArray(parsed.strategies) ? parsed.strategies : s.strategies,
                userStats: { ...s.userStats, role: 'USER' },
            }));
            get().showToast('Backup restored');
        } catch {
            get().showToast('Invalid backup file');
        }
    },
    showAdInquiry: false,
    setShowAdInquiry: (show) => set({ showAdInquiry: show }),
    fetchPendingSubscriptions: async () => {},
    adminBroadcast: null,
    sendBroadcast: (message, type) => { set({ adminBroadcast: { message, type, id: Date.now().toString() } }); },
    marketRegime: 'BULL_TREND',
    updateMarketRegime: (regime) => set({ marketRegime: regime }),
    buyMiningBoost: () => {
        const state = get();
        const currentStars = state.userStats.telegramStars ?? 500;
        const cost = 250;
        if (currentStars < cost) {
            get().showToast('Insufficient Paper Stars');
            return;
        }
        const newStars = currentStars - cost;
        const newRate = state.userStats.mining.miningRate + 0.01;
        set(s => ({
            userStats: {
                ...s.userStats,
                telegramStars: newStars,
                mining: {
                    ...s.userStats.mining,
                    miningRate: newRate
                }
            }
        }));
        get().showToast('Boost active: +0.01 STORK/s');
        get().grantXp(150, 'Mining Booster Upgraded');
    },
    buyStars: (starsAmount) => {
        const state = get();
        const usdCost = starsAmount * 0.02;
        const currentDemoBalance = state.userStats.demoBalance;
        if (currentDemoBalance < usdCost) {
            get().showToast('Insufficient Paper USD balance');
            return;
        }
        const currentStars = state.userStats.telegramStars ?? 500;
        set(s => ({
            userStats: {
                ...s.userStats,
                demoBalance: currentDemoBalance - usdCost,
                telegramStars: currentStars + starsAmount
            }
        }));
        get().showToast(`+${starsAmount} Paper Stars (Demo)`);
        get().grantXp(50, 'Paper Stars Purchased');
    }
});
