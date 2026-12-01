import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store';
import { triggerHaptic } from '../utils/haptics';
import { ActivityIcon, ZapIcon, SparklesIcon } from './icons';
import { closeAllHelpModals } from './HelpIndicator';
import { useScrollLock } from '../utils/useScrollLock';

export const OnboardingTour: React.FC = () => {
    const {
        settings,
        updateSettings,
        addXp,
        showToast,
        activeTab,
        isAIChatOpen,
        showReferral,
        showCalendar,
        isSubscriptionOpen,
        showAdInquiry,
        showAirdrop,
        showSentinel,
        showLeaderboard,
        showWhaleRadar,
        showStrategyBuilder,
        showSentimentPulse,
        showLiquidationHeatmap,
        showTaxCalculator,
        showCompetitorMatrix,
    } = useStore();
    const [step, setStep] = useState(0);

    const rawLang = settings?.language || 'uk';
    const lang = (rawLang as string) === 'ua' ? 'uk' : rawLang;

    const hasCompetingOverlay = Boolean(
        isAIChatOpen ||
        (activeTab && activeTab !== 'home') ||
        showReferral ||
        showCalendar ||
        isSubscriptionOpen ||
        showAdInquiry ||
        showAirdrop ||
        showSentinel ||
        showLeaderboard ||
        showWhaleRadar ||
        showStrategyBuilder ||
        showSentimentPulse ||
        showLiquidationHeatmap ||
        showTaxCalculator ||
        showCompetitorMatrix
    );

    const isVisible = Boolean(settings?.isAuthenticated && !settings?.onboardingComplete && !hasCompetingOverlay);

    useScrollLock(isVisible);

    const finishTour = () => {
        triggerHaptic('success');
        addXp(50);
        const toastMsg = lang === 'uk'
            ? '🎉 Вітаємо на борту! +50 XP нараховано'
            : lang === 'ru'
            ? '🎉 Добро пожаловать! +50 XP начислено'
            : lang === 'pl'
            ? '🎉 Witamy na pokładzie! +50 XP przyznane'
            : '🎉 Welcome aboard! +50 XP unlocked';
        showToast(toastMsg);
        updateSettings({ onboardingComplete: true });
        try {
            localStorage.setItem('stork_onboarding_completed_v1', 'true');
        } catch (_) {}
    };

    useEffect(() => {
        if (isVisible) {
            closeAllHelpModals();
        }
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isVisible) {
                finishTour();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isVisible, lang]);

    if (!isVisible) return null;

    const tourSteps = lang === 'uk' ? [
        {
            title: "AI Ринкова Аналітика 🧠",
            icon: <ActivityIcon className="w-8 h-8 text-brand-green" />,
            desc: "Аналітика ринку 24/7 для навчання та практики демо-стратегій. Без гарантованого результату та без брокерського виконання."
        },
        {
            title: "Whale Radar & Теплові Карти 🐋",
            icon: <ZapIcon className="w-8 h-8 text-brand-cyan" />,
            desc: "Відстеження великих транзакцій китів, теплові карти ліквідацій та індекс настроїв ринку Fear & Greed."
        },
        {
            title: "Крипто-Академія та Квести 🎓",
            icon: <SparklesIcon className="w-8 h-8 text-purple-400" />,
            desc: "13 практичних уроків, 15с тактичні дріли та щоденні квести. Отримайте свої перші +50 XP прямо зараз!"
        }
    ] : lang === 'ru' ? [
        {
            title: "AI Рыночная Аналитика 🧠",
            icon: <ActivityIcon className="w-8 h-8 text-brand-green" />,
            desc: "Аналитика рынка 24/7 для обучения и практики демо-стратегий. Без гарантированного результата и без брокерского исполнения."
        },
        {
            title: "Whale Radar и Аналитика 🐋",
            icon: <ZapIcon className="w-8 h-8 text-brand-cyan" />,
            desc: "Отслеживание крупных транзакций китов, карты ликвидаций и индекс настроений Fear & Greed."
        },
        {
            title: "Крипто-Академия и Квесты 🎓",
            icon: <SparklesIcon className="w-8 h-8 text-purple-400" />,
            desc: "13 практических уроков, 15с тактические дриллы и ежедневные квесты. Получите свои первые +50 XP прямо сейчас!"
        }
    ] : lang === 'pl' ? [
        {
            title: "Analityka Rynkowa AI 🧠",
            icon: <ActivityIcon className="w-8 h-8 text-brand-green" />,
            desc: "Analityka rynku 24/7 do edukacji i treningu strategii demo. Bez gwarancji wyników i bez realizacji maklerskiej."
        },
        {
            title: "Whale Radar i Analityka 🐋",
            icon: <ZapIcon className="w-8 h-8 text-brand-cyan" />,
            desc: "Śledzenie dużych transakcji wielorybów, map likwidacji i indeksu Fear & Greed."
        },
        {
            title: "Krypto-Akademia i Misje 🎓",
            icon: <SparklesIcon className="w-8 h-8 text-purple-400" />,
            desc: "13 praktycznych lekcji, szybkie quizy i codzienne misje. Odbierz swoje pierwsze +50 XP teraz!"
        }
    ] : [
        {
            title: "AI Market Analytics 🧠",
            icon: <ActivityIcon className="w-8 h-8 text-brand-green" />,
            desc: "24/7 market analytics for education and demo strategy practice. No guaranteed results. No brokerage execution."
        },
        {
            title: "Whale Radar & Heatmaps 🐋",
            icon: <ZapIcon className="w-8 h-8 text-brand-cyan" />,
            desc: "Track institutional whale flows, liquidation heatmaps, and live Fear & Greed sentiment index."
        },
        {
            title: "Academy & Quests 🎓",
            icon: <SparklesIcon className="w-8 h-8 text-purple-400" />,
            desc: "13 tactical lessons, 15s speed drills, and daily mission rewards. Claim your first +50 XP right now!"
        }
    ];

    const currentStep = tourSteps[step];

    const handleNext = () => {
        triggerHaptic('light');
        if (step < tourSteps.length - 1) {
            setStep(step + 1);
        } else {
            finishTour();
        }
    };

    const skipLabel = lang === 'uk' ? 'Пропустити' : lang === 'ru' ? 'Пропустить' : lang === 'pl' ? 'Pomiń' : 'Skip';
    const startLabel = lang === 'uk' ? 'Почати (+50 XP) 🎉' : lang === 'ru' ? 'Начать (+50 XP) 🎉' : lang === 'pl' ? 'Start (+50 XP) 🎉' : 'Start (+50 XP) 🎉';
    const nextLabel = lang === 'uk' ? 'Далі →' : lang === 'ru' ? 'Далее →' : lang === 'pl' ? 'Dalej →' : 'Next →';

    return (
        <AnimatePresence>
            <div 
                role="dialog"
                aria-modal="true"
                aria-labelledby="onboarding-tour-title"
                data-modal-layer
                className="fixed inset-0 z-modal flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md"
                onClick={finishTour}
            >
                <motion.div 
                    data-modal-panel
                    onClick={(e) => e.stopPropagation()}
                    initial={{ y: 50, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 50, opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                    className="w-full max-w-sm bg-[#050b14] border border-brand-cyan/40 rounded-t-[2.5rem] sm:rounded-3xl p-6 shadow-[0_0_40px_rgba(0,240,255,0.25)] relative text-center overflow-hidden"
                >
                    {/* Mobile Sheet Drag Handle */}
                    <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

                    {/* Top Progress Dots */}
                    <div className="flex items-center justify-center gap-1.5 mb-6">
                        {tourSteps.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? 'w-6 bg-brand-cyan' : 'w-1.5 bg-white/20'}`}
                            />
                        ))}
                    </div>

                    {/* Step Icon */}
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 shadow-inner">
                        {currentStep.icon}
                    </div>

                    {/* Step Content */}
                    <h3 id="onboarding-tour-title" className="font-orbitron font-bold text-base text-white uppercase tracking-wider mb-2">
                        {currentStep.title}
                    </h3>
                    <p className="text-xs font-mono text-slate-300 leading-relaxed mb-6">
                        {currentStep.desc}
                    </p>

                    {/* Action Controls */}
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={finishTour}
                            className="min-h-[44px] px-4 py-3 rounded-xl text-xs font-mono text-slate-400 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/20"
                        >
                            {skipLabel}
                        </button>

                        <button
                            type="button"
                            onClick={handleNext}
                            className="min-h-[44px] flex-1 py-3 px-4 rounded-xl bg-brand-cyan text-black font-orbitron font-extrabold text-xs uppercase tracking-wider hover:bg-white transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] active:scale-95 focus:outline-none focus:ring-2 focus:ring-brand-cyan"
                        >
                            {step === tourSteps.length - 1 ? startLabel : nextLabel}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

