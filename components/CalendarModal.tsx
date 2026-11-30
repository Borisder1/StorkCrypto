
import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../store';
import { getTranslation } from '../utils/translations';
import { useScrollLock } from '../utils/useScrollLock';
import USMacroCalendarPanel from './USMacroCalendarPanel';
import { type Language } from '../types';

const CalendarModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const { settings } = useStore();
    const lang: Language = (settings.language as string) === 'ua' ? 'uk' : (settings.language || 'uk');
    const t = (key: string) => getTranslation(lang, key);
    useScrollLock(true);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-modal flex items-center justify-center p-3 sm:p-4 overflow-y-auto overscroll-contain"
        >
            <div className="fixed inset-0 bg-black/90 backdrop-blur-md animate-fade-in" onClick={onClose}></div>

            <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="calendar-modal-title"
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="relative z-elevated w-full max-w-lg bg-brand-bg border border-brand-border rounded-[2rem] overflow-hidden shadow-[0_0_60px_rgba(0,240,255,0.15)] flex flex-col max-h-[90vh] sm:max-h-[85vh] my-auto"
            >
                <div className="p-5 border-b border-brand-border bg-brand-card flex justify-between items-center shrink-0">
                    <div>
                        <h2 id="calendar-modal-title" className="font-orbitron font-bold text-base sm:text-lg text-white">
                            {t('cal.title')}
                        </h2>
                        <p className="text-[10px] font-mono text-slate-400">
                            US CPI · FOMC · NFP · Core PCE · XAU · DXY · S&amp;P 500
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Закрити економічний календар"
                        className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
                    <USMacroCalendarPanel language={lang} compact={false} />
                </div>
            </motion.div>
        </motion.div>
    );
};

export default CalendarModal;
