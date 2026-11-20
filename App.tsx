
import React, { useEffect, useState } from 'react';
import AuthScreen from './components/AuthScreen';
import BottomNav from './components/BottomNav';
import HomeScreen from './components/screens/HomeScreen';
import MarketTicker from './components/MarketTicker';
import LevelUpOverlay from './components/LevelUpOverlay';
import OfflineIndicator from './components/OfflineIndicator';
import ModalManager from './components/ModalManager'; 
import MaintenanceScreen from './components/MaintenanceScreen';
import SimulationManager from './components/SimulationManager';
import WalletListener from './components/WalletListener'; 
import { LoadingScreen } from './components/LoadingScreen';
import { HomeIcon, NewspaperIcon, ActivityIcon, RadarIcon, PieChartIcon, BookIcon, BotIcon, GridIcon } from './components/icons';
import { useStore } from './store';
import { getTranslation } from './utils/translations';
import { triggerHaptic } from './utils/haptics';
import { soundscapes } from './utils/audio';
import { OnboardingTour } from './components/OnboardingTour';
import { initTelegramApp, getTelegramUser } from './utils/telegram';

const THEME_BG_MODES = {
    midnight: '#020617', // Deepest Black/Blue
    twilight: '#0f172a',
    concrete: '#18181b',
    solar: '#1e293b',
    daylight: '#f8fafc' // Outdoor High-Contrast Day Mode
};

const App: React.FC = () => {
    // ⚡ Canonical 6.5s 3D Vertical sequence from Manifesto
    const [isLoading, setIsLoading] = useState(true);

    const handleSkip = React.useCallback(() => {
        setIsLoading(false);
    }, []);

    const { 
        settings = {} as any, 
        activeTab = 'home', 
        navigateTo, 
        isAIChatOpen = false, 
        setIsAIChatOpen, 
        maintenanceMode = false, 
        syncUserData,
        updateSettings,
        redeemReferral,
        showReferral,
        setShowReferral,
        showCalendar,
        setShowCalendar,
        isSubscriptionOpen,
        setSubscriptionOpen,
        showAdInquiry,
        setShowAdInquiry,
        showAirdrop,
        setShowAirdrop,
        showSentinel,
        setShowSentinel,
        showLeaderboard,
        setShowLeaderboard,
        showWhaleRadar,
        setShowWhaleRadar,
        showStrategyBuilder,
        setShowStrategyBuilder,
        showSentimentPulse,
        setShowSentimentPulse,
        showLiquidationHeatmap,
        setShowLiquidationHeatmap,
        showTaxCalculator,
        setShowTaxCalculator,
        showCompetitorMatrix,
        setShowCompetitorMatrix
    } = useStore();
    
    const t = (key: string) => getTranslation(settings?.language || 'en', key);

    const hasSecondaryModal = Boolean(
        showReferral || showCalendar || isSubscriptionOpen || showAdInquiry ||
        showAirdrop || showSentinel || showLeaderboard || showWhaleRadar ||
        showStrategyBuilder || showSentimentPulse || showLiquidationHeatmap ||
        showTaxCalculator || showCompetitorMatrix
    );

    const isBackAvailable = Boolean(isAIChatOpen || hasSecondaryModal || (activeTab && activeTab !== 'home'));

    const navItems = [
        { id: 'home', label: t('nav.home'), icon: <HomeIcon /> },
        { id: 'signals', label: t('nav.signals'), icon: <ActivityIcon /> }, 
        { id: 'news', label: t('nav.news'), icon: <NewspaperIcon /> }, 
        { id: 'portfolio', label: t('nav.assets'), icon: <PieChartIcon /> }, 
        { id: 'more', label: t('nav.more'), icon: <GridIcon /> },
    ];

    useEffect(() => {
        soundscapes.setEnabled(settings?.soundEnabled ?? true);
    }, [settings?.soundEnabled]);

    // Unified Telegram WebApp BackButton Handler with Clean Event Cleanup & Hierarchical Dismiss
    useEffect(() => {
        // Safe check for Telegram WebApp
        // @ts-ignore
        const tg = typeof window !== 'undefined' && window.Telegram?.WebApp;
        if (!tg || !tg.BackButton) return;

        if (isBackAvailable) {
            tg.BackButton.show();
        } else {
            tg.BackButton.hide();
        }

        const handleBackClick = () => {
            triggerHaptic('light');
            // Layer 1 (Topmost): AI Chat
            if (isAIChatOpen) {
                setIsAIChatOpen(false);
                return;
            }
            // Layer 2: Secondary Overlays
            if (showReferral) { setShowReferral(false); return; }
            if (showCalendar) { setShowCalendar(false); return; }
            if (isSubscriptionOpen) { setSubscriptionOpen(false); return; }
            if (showAdInquiry) { setShowAdInquiry(false); return; }
            if (showAirdrop) { setShowAirdrop(false); return; }
            if (showSentinel) { setShowSentinel(false); return; }
            if (showLeaderboard) { setShowLeaderboard(false); return; }
            if (showWhaleRadar) { setShowWhaleRadar(false); return; }
            if (showStrategyBuilder) { setShowStrategyBuilder(false); return; }
            if (showSentimentPulse) { setShowSentimentPulse(false); return; }
            if (showLiquidationHeatmap) { setShowLiquidationHeatmap(false); return; }
            if (showTaxCalculator) { setShowTaxCalculator(false); return; }
            if (showCompetitorMatrix) { setShowCompetitorMatrix(false); return; }
            // Layer 3: Main Navigation Screens
            if (activeTab !== 'home') {
                navigateTo('home');
                return;
            }
            // Layer 4: Close app if already at root
            tg.close();
        };

        tg.BackButton.onClick(handleBackClick);
        return () => {
            tg.BackButton.offClick(handleBackClick);
        };
    }, [
        isBackAvailable,
        isAIChatOpen,
        hasSecondaryModal,
        activeTab,
        navigateTo,
        setIsAIChatOpen,
        showReferral,
        setShowReferral,
        showCalendar,
        setShowCalendar,
        isSubscriptionOpen,
        setSubscriptionOpen,
        showAdInquiry,
        setShowAdInquiry,
        showAirdrop,
        setShowAirdrop,
        showSentinel,
        setShowSentinel,
        showLeaderboard,
        setShowLeaderboard,
        showWhaleRadar,
        setShowWhaleRadar,
        showStrategyBuilder,
        setShowStrategyBuilder,
        showSentimentPulse,
        setShowSentimentPulse,
        showLiquidationHeatmap,
        setShowLiquidationHeatmap,
        showTaxCalculator,
        setShowTaxCalculator,
        showCompetitorMatrix,
        setShowCompetitorMatrix
    ]);

    // Synchronize theme attribute, accent color, and language on html/body and system colors
    useEffect(() => {
        const currentTheme = settings?.themeMode || 'midnight';
        const currentAccent = settings?.theme || 'cyan';
        const currentLang = (settings?.language as string) === 'ua' ? 'uk' : (settings?.language || 'en');
        const isDaylight = currentTheme === 'daylight';
        const bgColor = THEME_BG_MODES[currentTheme as keyof typeof THEME_BG_MODES] || '#020617';

        if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('data-theme', currentTheme);
            document.body.setAttribute('data-theme', currentTheme);
            document.documentElement.setAttribute('data-accent', currentAccent);
            document.body.setAttribute('data-accent', currentAccent);
            document.documentElement.setAttribute('lang', currentLang);

            if (isDaylight) {
                document.documentElement.classList.add('daylight');
                document.documentElement.classList.remove('dark');
                document.body.classList.add('daylight');
                document.body.classList.remove('dark');
            } else {
                document.documentElement.classList.remove('daylight');
                document.documentElement.classList.add('dark');
                document.body.classList.remove('daylight');
                document.body.classList.add('dark');
            }

            const metaTheme = document.querySelector('meta[name="theme-color"]');
            if (metaTheme) {
                metaTheme.setAttribute('content', bgColor);
            }
        }

        // @ts-ignore
        const tg = typeof window !== 'undefined' && window.Telegram?.WebApp;
        if (tg) {
            try {
                tg.setHeaderColor(bgColor);
                tg.setBackgroundColor(bgColor);
            } catch (e) {}
        }
    }, [settings?.themeMode, settings?.theme, settings?.language]);

    useEffect(() => {
        // @ts-ignore
        const tg = typeof window !== 'undefined' && window.Telegram?.WebApp;
        if (tg) {
            tg.ready();
            const tgUser = tg.initDataUnsafe?.user;
            
            if (tgUser) {
                syncUserData({
                    ...tgUser,
                    telegram_chat_id: tgUser.id.toString()
                });
            } else {
                syncUserData();
            }

            const startParam = tg.initDataUnsafe?.start_param;
            if (startParam) redeemReferral(startParam);

            try {
                initTelegramApp();
            } catch (e) {}
        } else {
            syncUserData();
        }
    }, [syncUserData, updateSettings, redeemReferral]);

    // ⚡ STANDALONE LEGAL ROUTING (/terms and /privacy for TON Connect and Telegram compliance)
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    const isStandaloneLegal = pathname === '/terms' || pathname === '/privacy';
    if (isStandaloneLegal) {
        const isTerms = pathname === '/terms';
        return (
            <div className="min-h-screen w-screen bg-[#020617] text-white p-6 overflow-y-auto font-mono">
                <div className="max-w-2xl mx-auto space-y-6 py-8">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">🦅</span>
                            <span className="font-orbitron font-black text-lg text-brand-cyan tracking-wider">STORKCRYPTO</span>
                        </div>
                        <a 
                            href="/" 
                            className="px-4 py-2 bg-brand-cyan text-black font-orbitron font-bold text-xs uppercase rounded-xl hover:bg-white transition-colors"
                        >
                            ← {t('sub.back_btn')}
                        </a>
                    </div>
                    <h1 className="text-xl font-bold font-orbitron uppercase text-white tracking-wide">
                        {isTerms ? 'Умови використання (Terms of Service)' : 'Політика конфіденційності (Privacy Policy)'}
                    </h1>
                    <div className="space-y-4 text-xs text-slate-300 leading-relaxed bg-[#050b14] p-6 rounded-2xl border border-white/10 shadow-2xl">
                        {isTerms ? (
                            <>
                                <p className="font-bold text-white text-sm">1. Загальні положення</p>
                                <p>StorkCrypto надає виключно інформаційно-аналітичний інтерфейс для моніторингу відкритих блокчейн-даних. Сервіс не є брокером, фінансовим радником чи депозитарієм.</p>
                                <p className="font-bold text-white text-sm">2. Ризики та відсутність гарантій</p>
                                <p>Усі сигнали, теплові карти та розрахунки надаються за принципом «як є» (AS IS). Користувач несе одноосібну відповідальність за свої торгові та фінансові рішення.</p>
                                <p className="font-bold text-white text-sm">3. Відповідальність та ліміти</p>
                                <p>StorkCrypto не несе відповідальності за збитки внаслідок волатильності ринку, затримок постачальників котирувань або збоїв мереж блокчейну.</p>
                                <p className="font-bold text-white text-sm">4. Політика цифрових підписок (Telegram Stars & TON)</p>
                                <p>Підписки на цифрові аналітичні функції регулюються правилами Telegram Bot Developer Terms та виконуються через офіційні платежі Telegram Stars (XTR) або прямі перекази TON Connect. Зворотний зв'язок та підтримка здійснюються через офіційний канал @storkcrypto.</p>
                            </>
                        ) : (
                            <>
                                <p className="font-bold text-white text-sm">1. Збір та обробка даних</p>
                                <p>StorkCrypto не зберігає особисті паролі, seed-фрази чи приватні ключі гаманців. Для аналітики використовуються лише публічні адреси та анонімні ідентифікатори сесій Telegram.</p>
                                <p className="font-bold text-white text-sm">2. Локальне збереження (Storage)</p>
                                <p>Налаштування інтерфейсу та мови зберігаються локально на пристрої користувача. Будь-які чутливі кеші автоматично очищуються при виході з облікового запису.</p>
                                <p className="font-bold text-white text-sm">3. Зв'язок із підтримкою</p>
                                <p>Запити щодо видалення або експорту даних приймаються за адресою contact@storkcrypto.io або через офіційного бота підтримки @storkcrypto.</p>
                            </>
                        )}
                    </div>
                    <div className="text-center text-[11px] text-slate-500 pt-4 font-mono">
                        © 2026 StorkCrypto. Всі права захищено.
                    </div>
                </div>
            </div>
        );
    }

    // ⚡ RENDER LOADING SCREEN (High Priority - 6.5s)
    if (isLoading) return <LoadingScreen onSkip={handleSkip} />;

    if (maintenanceMode && settings?.isAuthenticated) return <MaintenanceScreen />; 

    const isDaylight = settings?.themeMode === 'daylight';

    return (
        <div data-theme={settings.themeMode} data-accent={settings.theme || 'cyan'} className={`h-[100dvh] w-screen bg-brand-bg ${isDaylight ? 'text-slate-900' : 'text-white'} overflow-hidden flex flex-col font-sans relative`}>
            {/* Accessibility Skip Link */}
            <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-toast focus:px-4 focus:py-2 focus:bg-brand-cyan focus:text-black focus:font-bold focus:rounded-xl focus:shadow-lg">
                {t('nav.home')}
            </a>
            
            <OfflineIndicator />
            <SimulationManager />
            <WalletListener /> 
            <OnboardingTour /> 
            
            {!settings?.isAuthenticated ? (
                <AuthScreen />
            ) : (
                <div className="h-full flex flex-col relative">
                    <MarketTicker />
                    <LevelUpOverlay />
                    
                    <main id="main-content" className="flex-grow overflow-y-auto overflow-x-hidden relative pt-10 pb-24 no-scrollbar">
                        <HomeScreen onNavigate={navigateTo} />
                    </main>

                    <ModalManager />

                    <button 
                        onClick={() => { triggerHaptic('medium'); setIsAIChatOpen(!isAIChatOpen); }} 
                        aria-label="Open AI Assistant"
                        className={`fixed bottom-20 right-4 z-sticky w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300 border border-brand-cyan/50 shadow-[0_0_15px_rgba(0,217,255,0.3)] ${isAIChatOpen ? 'scale-0' : 'bg-brand-cyan text-black'}`}
                        style={{ backgroundColor: isAIChatOpen ? 'transparent' : 'var(--primary-color)' }}
                    >
                        <BotIcon className="w-5 h-5" />
                    </button>

                    <BottomNav items={navItems} activeTab={activeTab} onTabChange={navigateTo} />
                </div>
            )}
        </div>
    );
};

export default App;
