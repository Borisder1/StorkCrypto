import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../../store';
import { getTranslation } from '../../utils/translations';
import { BookIcon, SearchIcon, ChevronRightIcon, ShieldIcon, CheckIcon, ZapIcon, PlayIcon, SparklesIcon } from '../icons';
import { triggerHaptic } from '../../utils/haptics';
import { AcademyTerm, AcademyCategory, AcademyLanguage } from '../../types';
import { ChartPattern } from '../ChartPatterns';
import QuizModal from '../QuizModal';
import UpgradeBanner from '../UpgradeBanner';
import { TacticalBackground } from '../TacticalBackground';
import { ACADEMY_DATABASE } from '../MediaContent';
import { HelpIndicator } from '../HelpIndicator';
import { VideoLessonModal } from '../VideoLessonModal';
import { ACADEMY_LESSONS_MAP, resolveLessonVariant } from '../AcademyLessonsData';

const STORAGE_KEY = 'stork_academy_completed_ids';

function resolveAcademyLanguage(): AcademyLanguage {
    if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('stork_academy_lang');
        if (saved === 'uk' || saved === 'ru' || saved === 'en') return saved;
        const tgLang = (window as any).Telegram?.WebApp?.initDataUnsafe?.user?.language_code;
        if (tgLang && typeof tgLang === 'string') {
            const low = tgLang.toLowerCase();
            if (low.startsWith('uk')) return 'uk';
            if (low.startsWith('ru')) return 'ru';
            return 'en';
        }
        if (typeof navigator !== 'undefined' && navigator.language) {
            const low = navigator.language.toLowerCase();
            if (low.startsWith('uk')) return 'uk';
            if (low.startsWith('ru')) return 'ru';
        }
    }
    return 'uk';
}

const QUIZZES: Record<string, Record<string, { question: string; options: string[]; answer: string }>> = {
    en: {
        blockchain_basics: { question: "Can a central bank reverse or delete confirmed blockchain transactions?", options: ["No, blockchain records are immutable", "Yes, with a court order"], answer: "No, blockchain records are immutable" },
        bitcoin_intro: { question: "What is the maximum hard cap of Bitcoin ever to exist?", options: ["21,000,000 BTC", "100,000,000 BTC"], answer: "21,000,000 BTC" },
        account_security_2fa: { question: "Which 2FA method is most secure against SIM swapping?", options: ["Hardware Key / Authenticator App", "SMS Text Message"], answer: "Hardware Key / Authenticator App" },
        p2p_trading_guide: { question: "When should you release crypto in a P2P trade?", options: ["Only after checking funds in bank app", "Immediately after buyer sends a screenshot"], answer: "Only after checking funds in bank app" },
        spot_vs_futures: { question: "Does spot trading have a liquidation risk without leverage?", options: ["No, you own the underlying asset", "Yes, upon 10% drop"], answer: "No, you own the underlying asset" },
        orders_guide: { question: "Which order type ensures you never buy above your target limit price?", options: ["Limit Order", "Market Order"], answer: "Limit Order" },
        pinbar_hammer: { question: "What does a long lower wick on a hammer indicate?", options: ["Aggressive buyer price rejection", "Seller domination"], answer: "Aggressive buyer price rejection" },
        wallets_storage: { question: "Where should you store your 12-24 word secret seed phrase?", options: ["Offline on paper or metal", "In notes / cloud screenshot"], answer: "Offline on paper or metal" },
        fomo_psychology: { question: "What should a trader do when an asset has already pumped 200%?", options: ["Wait for pullback / seek another setup", "Ape in with maximum leverage"], answer: "Wait for pullback / seek another setup" },
        rsi: { question: "Is RSI > 70 considered Overbought or Oversold?", options: ["Overbought", "Oversold"], answer: "Overbought" },
        macd: { question: "What does a Golden Cross suggest?", options: ["Bullish Entry", "Bearish Exit"], answer: "Bullish Entry" },
        orderblock: { question: "What does Order Block (OB) act as?", options: ["Strong Support/Resistance", "Irrelevant Price Point"], answer: "Strong Support/Resistance" },
        fvg: { question: "What does FVG represent in price action?", options: ["Price Imbalance / Gap", "Perfect Volume Balance"], answer: "Price Imbalance / Gap" },
        hns: { question: "Head & Shoulders is what type of pattern?", options: ["Reversal", "Continuation"], answer: "Reversal" },
        bullflag: { question: "Bull Flag signals potential movement in which direction?", options: ["Upward Continuation", "Downward Reversal"], answer: "Upward Continuation" },
        onepercentrule: { question: "How much capital should you risk per single trade?", options: ["1% - 2% of total capital", "25% - 50% of total capital"], answer: "1% - 2% of total capital" },
        smc: { question: "What do Smart Money Concepts primarily track?", options: ["Institutional order flow & liquidity", "Random price noise"], answer: "Institutional order flow & liquidity" },
        stablecoins_intro: { question: "What primarily backs fiat-pegged stablecoins like USDT?", options: ["US Treasuries & Cash Reserves", "Zero Collateral"], answer: "US Treasuries & Cash Reserves" },
        p2p_scam_prevention: { question: "When should you release crypto in P2P escrow?", options: ["Only when money cleared in bank balance", "When buyer claims payment was sent"], answer: "Only when money cleared in bank balance" },
        api_keys_security: { question: "Which permission MUST be disabled on exchange API keys?", options: ["Withdrawal Permissions", "Read Permissions"], answer: "Withdrawal Permissions" },
        risk_reward_calc: { question: "What is the recommended minimum Risk-to-Reward (R:R)?", options: ["1:2 or 1:3", "1:0.5"], answer: "1:2 or 1:3" }
    },
    ua: {
        blockchain_basics: { question: "Чи може окремий банк або уряд видалити транзакцію в блокчейні?", options: ["Ні, транзакції незворотні та захищені", "Так, за спеціальним запитом"], answer: "Ні, транзакції незворотні та захищені" },
        bitcoin_intro: { question: "Яка максимальна фіксована кількість монет Bitcoin існуватиме?", options: ["21,000,000 BTC", "100,000,000 BTC"], answer: "21,000,000 BTC" },
        account_security_2fa: { question: "Який метод 2FA найбільш захищений від перехоплення SIM-карти?", options: ["Апаратний ключ / Додаток-автентифікатор", "SMS повідомлення"], answer: "Апаратний ключ / Додаток-автентифікатор" },
        p2p_trading_guide: { question: "Коли слід натискати 'Підтвердити отримання' в P2P угоді?", options: ["Тільки після перевірки балансу в банківському додатку", "Одразу як покупець скинув чек у чат"], answer: "Тільки після перевірки балансу в банківському додатку" },
        spot_vs_futures: { question: "Чи існує ризик ліквідації депозиту на звичайному спотовому ринку?", options: ["Ні, ви володієте реальною монетою", "Так, при падінні ціни на 10%"], answer: "Ні, ви володієте реальною монетою" },
        orders_guide: { question: "Який тип ордера гарантує вхід за точно обраною вами ціною?", options: ["Limit-ордер", "Market-ордер"], answer: "Limit-ордер" },
        pinbar_hammer: { question: "Що означає довгий нижній ґніт (тінь) у свічці Молот (Пін-бар)?", options: ["Агресивне відхилення ціни покупцями", "Перевагу продавців"], answer: "Агресивне відхилення ціни покупцями" },
        wallets_storage: { question: "Де безпечно зберігати сід-фразу з 12-24 слів?", options: ["Офлайн на папері або металі", "У нотатках або фото на телефоні"], answer: "Офлайн на папері або металі" },
        fomo_psychology: { question: "Що робити, якщо актив уже виріс на +300% (FOMO)?", options: ["Чекати корекції або шукати іншу угоду", "Заходити на всю котлету на піку"], answer: "Чекати корекції або шукати іншу угоду" },
        rsi: { question: "Показник RSI > 70 означає Перекупленість чи Перепроданість?", options: ["Перекупленість", "Перепроданість"], answer: "Перекупленість" },
        macd: { question: "На що вказує 'Золотий хрест'?", options: ["Вхід у лонг", "Вихід з позиції"], answer: "Вхід у лонг" },
        orderblock: { question: "Чим виступає Ордер Блок (OB)?", options: ["Підтримкою/Опором", "Жодним чином не впливає"], answer: "Підтримкою/Опором" },
        fvg: { question: "Що таке Імбаланс (FVG)?", options: ["Неефективність ціни / Розрив", "Рівномірний розподіл купівель"], answer: "Неефективність ціни / Розрив" },
        hns: { question: "Який тип патерну 'Голова і Плечі'?", options: ["Патерн розвороту", "Патерн продовження тренду"], answer: "Патерн розвороту" },
        bullflag: { question: "Бичачий Прапор сигналізує про:", options: ["Продовження росту", "Розворот тренду вниз"], answer: "Продовження росту" },
        onepercentrule: { question: "Який максимальний відсоток депозиту радять ризикувати в одній угоді?", options: ["1% - 2% капіталу", "25% - 50% капіталу"], answer: "1% - 2% капіталу" },
        smc: { question: "Що в першу чергу відстежують концепції Smart Money (SMC)?", options: ["Інституційні пули ліквідності та ордери", "Випадкові коливання ціни"], answer: "Інституційні пули ліквідності та ордери" },
        stablecoins_intro: { question: "Чим підкріплений стейблкоїн USDT (Tether)?", options: ["Фіатними резервами та держоблігаціями США", "Тільки обіцянками без забезпечення"], answer: "Фіатними резервами та держоблігаціями США" },
        p2p_scam_prevention: { question: "Що робити, якщо покупець у P2P просить відпустити крипту без грошей на картці?", options: ["Нізащо не підтверджувати та відкрити апеляцію", "Підтвердити і повірити покупцю"], answer: "Нізащо не підтверджувати та відкрити апеляцію" },
        api_keys_security: { question: "Який дозвіл обов'язково вимикати при створенні біржових API ключів?", options: ["Withdrawal (Виведення коштів)", "Read-Only (Читання)"], answer: "Withdrawal (Виведення коштів)" },
        risk_reward_calc: { question: "Яке рекомендоване співвідношення Ризик/Прибуток (Risk/Reward)?", options: ["Мінімум 1:2 або 1:3", "1:0.5 (ризик більший за прибуток)"], answer: "Мінімум 1:2 або 1:3" }
    },
    pl: {
        blockchain_basics: { question: "Czy bank centralny może cofnąć potwierdzoną transakcję w blockchainie?", options: ["Nie, zapisy są niezmienne", "Tak, na wniosek sądu"], answer: "Nie, zapisy są niezmienne" },
        bitcoin_intro: { question: "Jaki jest ścisły maksymalny limit podaży Bitcoin?", options: ["21,000,000 BTC", "100,000,000 BTC"], answer: "21,000,000 BTC" },
        account_security_2fa: { question: "Która metoda 2FA jest najbezpieczniejsza przed atakiem SIM-swap?", options: ["Klucz sprzętowy / Aplikacja Authenticator", "Wiadomości SMS"], answer: "Klucz sprzętowy / Aplikacja Authenticator" },
        p2p_trading_guide: { question: "Kiedy należy zwolnić krypto w transakcji P2P?", options: ["Dopiero po sprawdzeniu salda w aplikacji banku", "Od razu po wiadomości od kupującego"], answer: "Dopiero po sprawdzeniu salda w aplikacji banku" },
        spot_vs_futures: { question: "Czy na rynku Spot bez dźwigni istnieje ryzyko likwidacji?", options: ["Nie, posiadasz rzeczywistą monetę", "Tak, przy spadku o 10%"], answer: "Nie, posiadasz rzeczywistą monetę" },
        orders_guide: { question: "Który typ zlecenia gwarantuje zakup po ustalonej przez Ciebie cenie?", options: ["Zlecenie Limit", "Zlecenie Market"], answer: "Zlecenie Limit" },
        pinbar_hammer: { question: "Co oznacza długi dolny knot świecy młota?", options: ["Agresywne odrzucenie ceny przez kupujących", "Dominację sprzedających"], answer: "Agresywne odrzucenie ceny przez kupujących" },
        wallets_storage: { question: "Gdzie bezpiecznie przechowywać frazę seed?", options: ["Offline na papierze lub tytanie", "W chmurze lub notatkach telefonu"], answer: "Offline na papierze lub tytanie" },
        fomo_psychology: { question: "Co powinien zrobić trader, gdy aktywo wzrosło już o 300% (FOMO)?", options: ["Poczekać na korektę lub szukać nowego setupu", "Kupować na samej górce z dźwignią"], answer: "Poczekać na korektę lub szukać nowego setupu" },
        rsi: { question: "Czy RSI > 70 oznacza Wykupienie czy Wyprzedanie?", options: ["Wykupienie", "Wyprzedanie"], answer: "Wykupienie" },
        macd: { question: "Co sugeruje Złoty Krzyż?", options: ["Wejście (Bullish)", "Wyjście (Bearish)"], answer: "Wejście (Bullish)" },
        orderblock: { question: "Czym jest Order Block (OB)?", options: ["Silnym wsparciem/oporem", "Nieistotnym punktem"], answer: "Silnym wsparciem/oporem" },
        fvg: { question: "Co FVG reprezentuje w akcji cenowej?", options: ["Nierównowagę cenową / Lukę", "Idealny bilans wolumenu"], answer: "Nierównowagę cenową / Lukę" },
        hns: { question: "Jakim typem formacji jest Głowa z Ramionami?", options: ["Odwrócenia", "Kontynuacji"], answer: "Odwrócenia" },
        bullflag: { question: "W jakim kierunku sugeruje ruch Flaga Byka?", options: ["Kontynuacja wzrostów", "Odwrócenie spadków"], answer: "Kontynuacja wzrostów" },
        onepercentrule: { question: "Ile kapitału należy maksymalnie ryzykować w jednej transakcji?", options: ["1% - 2% całego kapitału", "25% - 50% całego kapitału"], answer: "1% - 2% całego kapitału" },
        smc: { question: "Co głównie śledzą koncepcje Smart Money (SMC)?", options: ["Instytucjonalne pule płynności i zlecenia", "Przypadkowy szum rynkowy"], answer: "Instytucjonalne pule płynności i zlecenia" },
        stablecoins_intro: { question: "Czym zabezpieczony jest stablecoin USDT?", options: ["Rezerwami fiat i obligacjami USA", "Brak zabezpieczenia"], answer: "Rezerwami fiat i obligacjami USA" },
        p2p_scam_prevention: { question: "Kiedy zwolnić środki krypto w P2P?", options: ["Dopiero po wpływie pieniędzy na konto", "Na prośbę kupującego"], answer: "Dopiero po wpływie pieniędzy na konto" },
        api_keys_security: { question: "Jakie uprawnienie należy zawsze wyłączyć w kluczach API?", options: ["Wypłaty (Withdrawal)", "Odczyt (Read-Only)"], answer: "Wypłaty (Withdrawal)" },
        risk_reward_calc: { question: "Jaki jest zalecany minimalny stosunek Risk-to-Reward?", options: ["Minimum 1:2 lub 1:3", "1:0.5"], answer: "Minimum 1:2 lub 1:3" }
    },
    ru: {
        blockchain_basics: { question: "Может ли банк или государство удалить подтвержденную транзакцию в блокчейне?", options: ["Нет, записи в блокчейне неизменяемы и защищены", "Да, по специальному запросу"], answer: "Нет, записи в блокчейне неизменяемы и защищены" },
        bitcoin_intro: { question: "Каков максимальный фиксированный лимит эмиссии Bitcoin?", options: ["21,000,000 BTC", "100,000,000 BTC"], answer: "21,000,000 BTC" },
        account_security_2fa: { question: "Какой метод 2FA наиболее безопасен от перехвата SIM-карты?", options: ["Аппаратный ключ / Приложение-аутентификатор", "SMS сообщение"], answer: "Аппаратный ключ / Приложение-аутентификатор" },
        p2p_trading_guide: { question: "Когда следует нажимать 'Подтвердить получение' в P2P сделке?", options: ["Только после проверки баланса в банковском приложении", "Сразу как покупатель прислал скриншот чека"], answer: "Только после проверки баланса в банковском приложении" },
        spot_vs_futures: { question: "Существует ли риск ликвидации депозита на обычном спотовом рынке?", options: ["Нет, вы владеете реальным активом", "Да, при падении цены на 10%"], answer: "Нет, вы владеете реальным активом" },
        orders_guide: { question: "Какой тип ордера гарантирует покупку по строго выбранной вами цене?", options: ["Limit-ордер", "Market-ордер"], answer: "Limit-ордер" },
        pinbar_hammer: { question: "Что означает длинная нижняя тень у свечи Молот (Пин-бар)?", options: ["Агрессивный откуп цены покупателями", "Превосходство продавцов"], answer: "Агрессивный откуп цены покупателями" },
        wallets_storage: { question: "Где безопасно хранить сид-фразу из 12-24 слов?", options: ["Офлайн на бумаге или металле", "В заметках или фото на телефоне"], answer: "Офлайн на бумаге или металле" },
        fomo_psychology: { question: "Что делать трейдеру, если актив уже вырос на 300% (FOMO)?", options: ["Ждать коррекции или искать другой сетап", "Заходить на всю котлету на пике"], answer: "Ждать коррекции или искать другой сетап" },
        rsi: { question: "Показатель RSI > 70 указывает на Перекупленность или Перепроданность?", options: ["Перекупленность", "Перепроданность"], answer: "Перекупленность" },
        macd: { question: "На что указывает сигнал 'Золотой крест'?", options: ["Вход в лонг (Bullish)", "Выход из позиции (Bearish)"], answer: "Вход в лонг (Bullish)" },
        orderblock: { question: "Чем выступает Ордер Блок (Order Block)?", options: ["Сильной зоной поддержки/сопротивления", "Никак не влияет"], answer: "Сильной зоной поддержки/сопротивления" },
        fvg: { question: "Что представляет собой Имбаланс (FVG)?", options: ["Ценовую неэффективность / Разрыв ликвидности", "Идеальный баланс покупок"], answer: "Ценовую неэффективность / Разрыв ликвидности" },
        hns: { question: "Какой моделью является паттерн 'Голова и Плечи'?", options: ["Разворотным паттерном", "Паттерном продолжения тренда"], answer: "Разворотным паттерном" },
        bullflag: { question: "О чем сигнализирует Бычий Флаг?", options: ["О продолжении роста", "О развороте тренда вниз"], answer: "О продолжении роста" },
        onepercentrule: { question: "Каким процентом депозита рекомендуют рисковать в одной сделке?", options: ["1% - 2% капитала", "25% - 50% капитала"], answer: "1% - 2% капитала" },
        smc: { question: "Что в первую очередь отслеживают концепции Smart Money (SMC)?", options: ["Институциональные пулы ликвидности и ордера", "Случайные колебания цены"], answer: "Институциональные пулы ликвидности и ордера" },
        stablecoins_intro: { question: "Чем обеспечен стейблкоин USDT (Tether)?", options: ["Резервами фиата и казначейскими облигациями США", "Только обещаниями без залога"], answer: "Резервами фиата и казначейскими облигациями США" },
        p2p_scam_prevention: { question: "Что делать, если покупатель в P2P просит отпустить крипту без денег на карте?", options: ["Ни в коем случае не отпускать и открыть апелляцию", "Поверить и отпустить"], answer: "Ни в коем случае не отпускать и открыть апелляцию" },
        api_keys_security: { question: "Какое разрешение обязательно отключать при создании биржевых API ключей?", options: ["Withdrawal (Вывод средств)", "Read-Only (Чтение)"], answer: "Withdrawal (Вывод средств)" },
        risk_reward_calc: { question: "Каково рекомендуемое соотношение Риск/Прибыль (Risk/Reward)?", options: ["Минимум 1:2 или 1:3", "1:0.5"], answer: "Минимум 1:2 или 1:3" }
    }
};

const ACADEMY_I18N: Record<AcademyLanguage, Record<string, string>> = {
    uk: {
        title: 'Крипто Академія',
        badge_subtitle: 'Повна База Знань (29 модулів)',
        lang_label: 'МОВА НАВЧАННЯ',
        progress: 'Прогрес курсу',
        lessons_completed: 'уроків пройдено',
        xp_earned: 'XP Отримано',
        search_placeholder: 'Пошук: Bitcoin, Трейдинг, Молот, SMC, FVG, Стоп-Лосс...',
        all: 'Всі теми',
        basics: 'Основи',
        trading: 'Трейдинг',
        patterns: 'Патерни',
        security: 'Безпека',
        psychology: 'Психологія',
        mastered: 'ВИВЧЕНО',
        watch_video: 'Дивитися відео',
        start_quiz: 'Пройти тест (+50 XP)',
        video_in_app: 'Відео відтворюється всередині додатка без виходу в браузер',
        practical_example: 'ПРАКТИЧНИЙ ПРИКЛАД УГОДИ:',
        completed: 'Матеріал закріплено',
        practice_again: 'Повторити тест',
        empty_search: 'Уроків за цим фільтром не знайдено',
        close: 'Закрити',
        correct_toast: '✓ Вірно! Отримано +50 XP',
        quick_start: 'ШВИДКИЙ СТАРТ · ГОЛОВНІ ТЕМИ ТЕРМІНАЛА',
        qs_bitcoin: '₿ Що таке Bitcoin & Халвінг',
        qs_trading: '📊 Що таке Трейдинг (Long / Short)',
        qs_patterns: '🕯️ Всі 17 Ринкових Патернів',
        qs_smc: '🏦 Smart Money (OB / FVG / Sweep)',
        chart_badge: '📈 Інтерактивна схема',
        open_lesson: 'Розгорнути урок + графік'
    },
    en: {
        title: 'Crypto Academy',
        badge_subtitle: 'Complete Knowledge Base (29 Modules)',
        lang_label: 'LEARNING LANGUAGE',
        progress: 'Course Progress',
        lessons_completed: 'lessons completed',
        xp_earned: 'XP EARNED',
        search_placeholder: 'Search: Bitcoin, Trading, Hammer, SMC, FVG, Stop-Loss...',
        all: 'All Topics',
        basics: 'Basics',
        trading: 'Trading',
        patterns: 'Patterns',
        security: 'Security',
        psychology: 'Psychology',
        mastered: 'MASTERED',
        watch_video: 'Watch Video',
        start_quiz: 'Start Quiz (+50 XP)',
        video_in_app: 'Video plays directly inside the app without leaving to browser',
        practical_example: 'PRACTICAL TRADE EXAMPLE:',
        completed: 'Topic Mastered',
        practice_again: 'Practice Again',
        empty_search: 'No lessons found for this query',
        close: 'Close',
        correct_toast: '✓ Correct! +50 XP Earned',
        quick_start: 'QUICK START · CORE TERMINAL TOPICS',
        qs_bitcoin: '₿ What is Bitcoin & Halving',
        qs_trading: '📊 What is Trading (Long / Short)',
        qs_patterns: '🕯️ All 17 Market Patterns',
        qs_smc: '🏦 Smart Money (OB / FVG / Sweep)',
        chart_badge: '📈 Interactive Diagram',
        open_lesson: 'Expand lesson + chart'
    },
    ru: {
        title: 'Крипто Академия',
        badge_subtitle: 'Полная База Знаний (29 модулей)',
        lang_label: 'ЯЗЫК ОБУЧЕНИЯ',
        progress: 'Прогресс курса',
        lessons_completed: 'уроков пройдено',
        xp_earned: 'XP Получено',
        search_placeholder: 'Поиск: Bitcoin, Трейдинг, Молот, SMC, FVG, Стоп-Лосс...',
        all: 'Все темы',
        basics: 'Основы',
        trading: 'Трейдинг',
        patterns: 'Паттерны',
        security: 'Безопасность',
        psychology: 'Психология',
        mastered: 'ИЗУЧЕНО',
        watch_video: 'Смотреть видео',
        start_quiz: 'Пройти тест (+50 XP)',
        video_in_app: 'Видео воспроизводится внутри приложения без перехода в браузер',
        practical_example: 'ПРАКТИЧЕСКИЙ ПРИМЕР СДЕЛКИ:',
        completed: 'Материал закреплен',
        practice_again: 'Повторить тест',
        empty_search: 'Уроков по данному запросу не найдено',
        close: 'Закрыть',
        correct_toast: '✓ Верно! Начислено +50 XP',
        quick_start: 'БЫСТРЫЙ СТАРТ · КЛЮЧЕВЫЕ ТЕМЫ ТЕРМИНАЛА',
        qs_bitcoin: '₿ Что такое Bitcoin & Халвинг',
        qs_trading: '📊 Что такое Трейдинг (Long / Short)',
        qs_patterns: '🕯️ Все 17 Рыночных Паттернов',
        qs_smc: '🏦 Smart Money (OB / FVG / Sweep)',
        chart_badge: '📈 Интерактивная схема',
        open_lesson: 'Развернуть урок + график'
    }
};

const ACADEMY_RUSSIAN_TERMS: Record<string, { term: string; definition: string; example?: string }> = {
    bitcoin_intro: {
        term: 'Что такое Bitcoin (BTC) — Цифровое Золото и Халвинг',
        definition: 'Первая децентрализованная криптовалюта в мире, созданная Сатоши Накамото в 2009 году. Имеет жесткий математический лимит эмиссии 21,000,000 BTC и автоматический Халвинг каждые 210,000 блоков (~4 года), сокращающий добычу новых монет вдвое.',
        example: 'После халвинга 2024 года награда за блок снизилась с 6.25 до 3.125 BTC, а спрос со стороны спотовых ETF поднял цену выше $70,000–$90,000.'
    },
    blockchain_basics: {
        term: 'Что такое Блокчейн и как он работает',
        definition: 'Децентрализованный распределенный реестр, где записи о транзакциях объединяются в криптографически защищенные блоки. Копия реестра хранится на тысячах узлов, поэтому ни один банк или государство не могут отменить подтвержденный перевод.',
        example: 'Перевод $50,000 в блокчейне занимает несколько секунд с комиссией менее $1 без банковских посредников.'
    },
    cryptocurrency_basics: {
        term: 'Что такое Криптовалюта, Альткоины и Токеномика',
        definition: 'Цифровые активы, защищенные криптографией: от Bitcoin до блокчейнов смарт-контрактов (ETH, SOL, TON), DeFi и стейблкоинов. Перед покупкой трейдер всегда проверяет капитализацию (Market Cap), ликвидность и график разблокировок (Vesting).',
        example: 'Проверка календаря разлоков перед покупкой защищает от дампа при выходе 20% токенов ранних фондов.'
    },
    mining_intro: {
        term: 'Майнинг, Proof-of-Work (PoW) и Proof-of-Stake (PoS)',
        definition: 'В Proof-of-Work (Bitcoin) сеть защищают майнеры вычислительной мощностью оборудования. В Proof-of-Stake (Ethereum, TON, Solana) безопасность поддерживают валидаторы, блокирующие монеты в стейкинге.',
        example: 'Стейкинг TON или ETH приносит ~3.5–5% годовых за участие в защите сети.'
    },
    ethereum_contracts: {
        term: 'Ethereum (ETH), TON, Solana и Смарт-контракты',
        definition: 'Автономные программные контракты в блокчейне, исполняющие условия сделки автоматически без посредников — фундамент бирж DEX, протоколов DeFi и Web3.',
        example: 'При обмене TON на USDT через DEX смарт-контракт мгновенно отправляет USDT в момент получения TON.'
    },
    stablecoins_intro: {
        term: 'Стейблкоины (USDT, USDC): Цифровой Доллар трейдера',
        definition: 'Криптовалюты со стабильным курсом 1:1 к доллару США, обеспеченные казначейскими облигациями США и денежными резервами. Главная базовая валюта для фиксации прибыли.',
        example: 'Когда BTC достиг цели $68,000, трейдер зафиксировал позицию в USDT и переждал коррекцию рынка на -15%.'
    },
    wallets_storage: {
        term: 'Кошельки: Холодные, Горячие и Защита Сид-фразы',
        definition: 'Хранение на бирже означает, что ключами владеет биржа. Некастодиальные и холодные аппаратные кошельки (Ledger, Trezor, Tonkeeper) дают 100% контроль через секретную сид-фразу из 12–24 слов.',
        example: 'Держу 80% капитала на холодном аппаратном кошельке, а 20% рабочего торгового депозита — на бирже.'
    },
    account_security_2fa: {
        term: 'Защита аккаунта: Аппаратный 2FA, Белые списки и Anti-Phishing',
        definition: 'Обязательный стандарт безопасности: двухфакторная аутентификация через приложение Authenticator или ключ YubiKey (не SMS!), белый список адресов вывода (Whitelist) и антифишинговый код.',
        example: 'Белый список адресов заблокировал вывод средств злоумышленником даже после утечки пароля от почты.'
    },
    p2p_trading_guide: {
        term: 'P2P Торговля и Безопасность: Покупка с банковской карты',
        definition: 'Покупка и продажа USDT напрямую другим пользователям под защитой эскроу биржи. Главное правило: отпускайте крипту только после проверки зачисленных денег в официальном приложении вашего банка.',
        example: 'Мошенник прислал поддельную SMS от банка, но продавец проверил баланс в приложении банка и открыл апелляцию, сохранив 1,000 USDT.'
    },
    spot_vs_futures: {
        term: 'Что такое Трейдинг: Long vs Short, Спот против Фьючерсов',
        definition: 'Трейдинг — это системное извлечение прибыли из колебаний цены за счет математического преимущества и контроля риска. Зарабатывать можно в обе стороны: LONG (покупка на рост цены) и SHORT (заработок на падении цены). На СПОТЕ вы покупаете реальную монету 1:1 без риска ликвидации. На ФЬЮЧЕРСАХ вы торгуете контрактами с плечом, где обязателен Stop-Loss.',
        example: 'LONG на споте: купили 10 SOL по $140 и продали по $168 (+$280 чистой прибыли без риска ликвидации). SHORT на фьючерсах: вход от сопротивления $66,000 со стопом $66,800 и тейком $62,500.'
    },
    orders_guide: {
        term: 'Типы биржевых ордеров: Market, Limit, Stop-Loss и Take-Profit',
        definition: 'Market исполняется мгновенно по текущей цене. Limit ждет выбранную вами лучшую цену в стакане с низкой комиссией. Stop-Loss автоматически ограничивает убыток, а Take-Profit фиксирует прибыль на цели.',
        example: 'Лимитный ордер на покупку BTC по $61,500 со стопом $60,700 сработал ночью и утром закрылся по Take-Profit на $64,000 (+$2,500 на 1 BTC).'
    },
    risk_reward_calc: {
        term: 'Математика прибыли: Соотношение Риск/Прибыль (R:R 1:3)',
        definition: 'Главный секрет прибыльного трейдинга — асимметрия риска к прибыли (R:R 1:3), когда потенциальная прибыль втрое превышает риск по стоп-лоссу. Одна прибыльная сделка перекрывает три стопа подряд.',
        example: 'При риске $20 и цели $60 (1:3), даже при 50% успешных сделок из 10 трейдов вы получаете +$200 чистой прибыли.'
    },
    orderbook_depth: {
        term: 'Биржевой Стакан (Order Book), Ликвидность и Спуфинг',
        definition: 'Список реальных лимитных заявок на покупку (Bids) и продажу (Asks). Крупные игроки иногда выставляют ложные стены ордеров (Спуфинг) и убирают их перед самым подходом цены.',
        example: 'Реальная лимитная плотность на 1,200 ETH на уровне $2,400 поглотила продажи и дала точку входа в лонг.'
    },
    pinbar_hammer: {
        term: '1. Бычий Молот и Пин-бар (Hammer / Pin Bar Rejection)',
        definition: 'Один из самых надежных свечных паттернов разворота на поддержке: маленькое тело в верхней части и длинная нижняя тень (в 2.5–3 раза длиннее тела), показывающая агрессивный откуп пролива покупателями.',
        example: 'На BTC/USDT 4H цена коснулась поддержки $60,000, оставила тень до $59,100 и закрылась Молотом на $60,350. Вход $60,400, Стоп $58,950, Тейк $64,500 (R:R 1:2.8).'
    },
    engulfing: {
        term: '2. Бычье Поглощение (Bullish Engulfing)',
        definition: 'Мощная двухсвечная формация разворота на поддержке: полнотелая зеленая свеча полностью перекрывает (поглощает) тело предыдущей красной свечи на повышенном объеме.',
        example: 'На ETH/USDT 1H у поддержки $2,450 сформировалось бычье поглощение с закрытием на $2,495. Вход $2,495, Стоп $2,435, Тейк $2,675 (R:R 1:3.0).'
    },
    morning_star: {
        term: '3. Утренняя Звезда (Morning Star — 3-свечной разворот дна)',
        definition: 'Классическая модель из 3 свечей на дне: 1) длинная красная свеча падения, 2) маленькая свеча торможения («звезда») на поддержке, 3) мощная зеленая свеча, закрывающаяся выше середины первой.',
        example: 'SOL/USDT 4H после падения к $125 сформировал «Утреннюю Звезду» с входом на $133, стопом $123.50 и целью $162 (R:R 1:3.0).'
    },
    shooting_star: {
        term: '4. Падающая Звезда (Shooting Star — Разворот на вершине)',
        definition: 'Медвежий антипод Молота на вершине рынка: маленькое тело внизу и длинная верхняя тень. Показывает ловушку для покупателей на пробое сопротивления и жесткий сброс цены продавцами.',
        example: 'BTC/USDT проколол сопротивление $69,500 тенью до $70,400 и закрылся «Падающей Звездой» на $68,900. Шорт под $68,750 со стопом $70,550 дал движение к $63,500.'
    },
    doji: {
        term: '5. Свеча Доджи (Doji — Равновесие и истощение тренда)',
        definition: 'Крестообразная свеча, у которой цены открытия и закрытия практически равны. Появление Доджи на сильном сопротивлении после ралли сигнализирует об истощении покупателей перед разворотом.',
        example: 'После +40% роста TON на дневном графике у $7.20 появилась свеча Доджи, предупредившая о развороте и коррекции к $5.60.'
    },
    hns: {
        term: '6. Голова и Плечи (Head & Shoulders — Главный разворот)',
        definition: 'Эталонная фигура смены восходящего тренда: Левое плечо, более высокая Голова и пониженное Правое плечо на общей Линии шеи (Neckline). Пробой Линии шеи вниз запускает медвежий тренд.',
        example: 'BTC сформировал Левое плечо на $67k, Голову на $70k, Правое плечо на $66.8k и после пробоя линии шеи $64k отработал цель $58,000.'
    },
    double_top: {
        term: '7. Двойная Вершина (Double Top — Формация «M»)',
        definition: 'Разворотный паттерн в форме буквы «M» на сопротивлении: цена дважды тестирует потолок, не может его пробить на падающих объемах и пробивает центральную Линию шеи вниз.',
        example: 'ETH дважды отбился от сопротивления $3,550 и после пробоя линии шеи $3,350 отработал высоту фигуры ($200) до $3,150.'
    },
    double_bottom: {
        term: '8. Двойное Дно (Double Bottom — Формация «W»)',
        definition: 'Бычья разворотная фигура «W» на дне рынка: покупатели дважды защищают уровень поддержки и пробивают верхнюю Линию шеи на высоком объеме.',
        example: 'SOL дважды отскочил от поддержки $120 и после пробоя линии шеи $135 вырос к расчетной цели $151.'
    },
    bullflag: {
        term: '9. Бычий Флаг (Bull Flag — Импульс и продолжение)',
        definition: 'Паттерн продолжения сильного тренда: стремительный вертикальный рост (Флагшток) сменяется короткой наклонной консолидацией в узком канале (Флаге), после чего следует второй импульс вверх на высоту флагштока.',
        example: 'TON вырос с $5.00 до $6.20 (+$1.20 Флагшток), откорректировался во флаге к $5.85 и на пробое $6.00 достиг цели $7.05 (R:R 1:4.7).'
    },
    cup_handle: {
        term: '10. Чашка с Ручкой (Cup & Handle — Институциональное накопление)',
        definition: 'Плавное U-образное дно накопления («Чашка») и короткий финальный откат под сопротивлением («Ручка») для стряхивания слабых рук перед взрывным пробоем уровня вверх.',
        example: 'На 4H графике BNB сформировал Чашку $580 → $510 → $580 и Ручку до $560. Пробой $582 со стопом $558 дал рост до $652.'
    },
    asc_triangle: {
        term: '11. Восходящий Треугольник (Ascending Triangle — Поджатие уровня)',
        definition: 'Горизонтальное сопротивление сверху и постоянно повышающиеся минимумы снизу (Higher Lows). Покупатели агрессивно выкупают предложение под потолком вплоть до импульсного пробоя вверх.',
        example: 'BTC трижды тестировал сопротивление $65,000 при растущих минимумах ($61.5k → $62.8k → $63.9k) и пробил уровень вверх до $68,800.'
    },
    desc_triangle: {
        term: '12. Нисходящий Треугольник (Descending Triangle — Пробой поддержки)',
        definition: 'Горизонтальная поддержка снизу и понижающиеся максимумы сверху (Lower Highs). Давление продавцов истощает лимитный спрос и приводит к каскадному пробою поддержки вниз.',
        example: 'Понижающиеся максимумы над поддержкой $1.00 привели к пробою уровня вниз и быстрому падению к $0.72.'
    },
    wedge_bull: {
        term: '13. Бычий Падающий Клин (Falling Wedge — Пружина разворота)',
        definition: 'Цена снижается между двумя сужающимися линиями. Амплитуда падения сжимается как пружина, сигнализируя об истощении продавцов перед резким пробоем верхней границы вверх.',
        example: 'После сжатия ETH в падающем клине до $2,380 пробой верхней границы на $2,420 со стопом $2,365 вернул цену к $2,780 (R:R 1:6.5).'
    },
    wedge_bear: {
        term: '14. Медвежий Восходящий Клин (Rising Wedge — Истощение роста)',
        definition: 'Цена медленно ползет вверх в сужающемся канале на падающих объемах. Пробой нижней линии поддержки клина вызывает стремительный сброс цены к основанию фигуры.',
        example: 'Подъем BTC в восходящем клине к $66,400 завершился пробоем нижней границы $65,800 и быстрым падением к $63,600.'
    },
    smc: {
        term: '15. Концепция Smart Money (SMC): Снятие ликвидности (Sweep) и BOS',
        definition: 'Институциональная механика: крупный капитал делает ложный прокол уровня поддержки вниз, чтобы выкупить стоп-лоссы розничных трейдеров (Liquidity Sweep $$$), после чего разворачивает рынок вверх со сломом структуры (BOS).',
        example: 'Снятие стопов под $60,000 (прокол до $59,350) с последующим сломом структуры BOS на $61,200 дало вход на откате $60,400 с целью $66,000 (R:R 1:5.1).'
    },
    orderblock: {
        term: '16. Институциональный Ордер-Блок (Order Block / OB)',
        definition: 'Последняя медвежья свеча перед мощным бычьим импульсом со сломом структуры (BOS). В этой зоне остаются незаполненные лимитные заявки институционалов, дающие снайперский отскок при первом ретесте.',
        example: 'Ретест 1H бычьего Ордер-Блока ($142–$144) на SOL со стопом $141.60 дал импульс к $154.00 (R:R 1:5.5).'
    },
    fvg: {
        term: '17. Имбаланс Цены (Fair Value Gap / FVG · Уровень 50% CE)',
        definition: 'Трехсвечной разрыв ликвидности между верхней тенью 1-й свечи и нижней тенью 3-й свечи. Цена возвращается как магнит к середине 50% этого разрыва (CE) перед продолжением тренда.',
        example: 'Лимитный ордер от середины 50% зоны FVG ($62,600) на BTC идеально поймал откат перед ростом к $65,800.'
    },
    onepercentrule: {
        term: 'Золотое Правило 1% Риска на сделку',
        definition: 'Базовый закон выживания на рынке: потеря при срабатывании стоп-лосса в одной сделке никогда не должна превышать 1–2% от общего торгового капитала.',
        example: 'При депозите $10,000 максимальный риск на одну сделку строго ограничен суммой $100.'
    },
    fomo_psychology: {
        term: 'Как победить Синдром FOMO и Панику (FUD)',
        definition: 'FOMO заставляет новичков покупать на самой вершине после +150% роста. Профессионал никогда не догоняет уходящий поезд, а ждет отката в зону OB / FVG.',
        example: 'Вместо покупки на зеленой свече +35% дожидаемся спокойной коррекции к уровню поддержки с коротким стопом.'
    },
    revengetrading: {
        term: 'Тильт и Торговля из Мести (Revenge Trading)',
        definition: 'Попытка мгновенно отыграть убыток удвоением плеча. Профессиональное правило: после 2 стоп-лоссов подряд терминал закрывается на 24 часа.',
        example: 'Остановка торговли после двух плановых стопов по -1% сохранила 98% депозита от эмоционального слива.'
    }
};

const MediaScreen: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
    const { settings, selectedAcademyCategory, addXp, grantXp, updateQuestProgress, showToast } = useStore();
    const t = (key: string) => getTranslation(settings?.language || 'en', key);

    const [filter, setFilter] = useState<AcademyCategory>(
        selectedAcademyCategory || 'ALL'
    );
    const [expandedId, setExpandedId] = useState<string | null>('bitcoin_intro');
    const [search, setSearch] = useState('');
    const [activeDrillTerm, setActiveDrillTerm] = useState<AcademyTerm | null>(null);
    const [activeVideoLesson, setActiveVideoLesson] = useState<AcademyTerm | null>(null);

    // Interactive Inline Express Quiz state
    const [activeInlineQuizId, setActiveInlineQuizId] = useState<string | null>(null);
    const [inlineQuizError, setInlineQuizError] = useState<boolean | null>(null);

    // Progress persistence
    const [completedIds, setCompletedIds] = useState<Record<string, boolean>>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch {
            return {};
        }
    });

    // Sync progress to localStorage
    const markTermCompleted = useCallback((termId: string) => {
        setCompletedIds(prev => {
            const updated = { ...prev, [termId]: true };
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch {}
            return updated;
        });
    }, []);

    // Escape listener for a11y
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (activeVideoLesson) {
                    setActiveVideoLesson(null);
                } else if (activeDrillTerm) {
                    setActiveDrillTerm(null);
                } else if (activeInlineQuizId) {
                    setActiveInlineQuizId(null);
                } else {
                    onClose?.();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeVideoLesson, activeDrillTerm, activeInlineQuizId, onClose]);

    useEffect(() => {
        if (selectedAcademyCategory) {
            setFilter(selectedAcademyCategory);
        } else {
            setFilter('ALL');
        }
    }, [selectedAcademyCategory]);

    const [academyLang, setAcademyLang] = useState<AcademyLanguage>(() => resolveAcademyLanguage());

    useEffect(() => {
        const handler = () => {
            const saved = resolveAcademyLanguage();
            setAcademyLang(saved);
        };
        window.addEventListener('stork_academy_lang_changed', handler);
        return () => window.removeEventListener('stork_academy_lang_changed', handler);
    }, []);

    const handleSelectAcademyLang = (lang: AcademyLanguage) => {
        triggerHaptic('selection');
        setAcademyLang(lang);
        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem('stork_academy_lang', lang);
                window.dispatchEvent(new Event('stork_academy_lang_changed'));
            } catch {}
        }
    };

    const academyT = useCallback((key: string): string => {
        return ACADEMY_I18N[academyLang]?.[key] || ACADEMY_I18N['uk']?.[key] || key;
    }, [academyLang]);

    const currentLanguage: string = academyLang === 'en' ? 'en' : 'ua';
    const currentContent = useMemo(() => {
        const baseItems = ACADEMY_DATABASE?.[currentLanguage] || ACADEMY_DATABASE?.['en'] || [];
        return baseItems.map(item => {
            if (academyLang === 'ru' && ACADEMY_RUSSIAN_TERMS[item.id]) {
                const ruItem = ACADEMY_RUSSIAN_TERMS[item.id];
                const acLesson = ACADEMY_LESSONS_MAP.get(item.id);
                const res = acLesson ? resolveLessonVariant(acLesson, academyLang) : null;
                return {
                    ...item,
                    term: ruItem.term,
                    definition: ruItem.definition,
                    example: ruItem.example || item.example,
                    videoData: res?.variant?.videoId ? {
                        youtubeId: res.variant.videoId,
                        title: res.variant.title,
                        duration: res.variant.duration || item.videoData?.duration || '5 мин',
                        sourceName: res.variant.provider === 'binance' ? 'Binance Academy' : res.variant.provider === 'bybit' ? 'Bybit Learn' : 'OKX Learn',
                        takeaways: item.videoData?.takeaways || [],
                        officialArticleUrl: res.variant.officialArticleUrl,
                        fallbackUrl: res.variant.fallbackUrl,
                        spokenLanguage: res.variant.spokenLanguage,
                        subtitleLanguages: res.variant.subtitleLanguages
                    } : item.videoData
                };
            }
            const acLesson = ACADEMY_LESSONS_MAP.get(item.id);
            if (acLesson) {
                const res = resolveLessonVariant(acLesson, academyLang);
                if (res && res.variant) {
                    return {
                        ...item,
                        term: item.term || res.variant.title,
                        definition: item.definition || res.variant.description,
                        videoData: res.variant.videoId ? {
                            youtubeId: res.variant.videoId,
                            title: res.variant.title,
                            duration: res.variant.duration || item.videoData?.duration || '5 хв',
                            sourceName: res.variant.provider === 'binance' ? 'Binance Academy' : res.variant.provider === 'bybit' ? 'Bybit Learn' : 'OKX Learn',
                            takeaways: item.videoData?.takeaways || [],
                            officialArticleUrl: res.variant.officialArticleUrl,
                            fallbackUrl: res.variant.fallbackUrl,
                            spokenLanguage: res.variant.spokenLanguage,
                            subtitleLanguages: res.variant.subtitleLanguages
                        } : item.videoData
                    };
                }
            }
            return item;
        });
    }, [currentLanguage, academyLang]);

    const filteredItems = useMemo(() => {
        return (currentContent || []).filter(item => {
            const matchesFilter = filter === 'ALL' || item.category === filter;
            const matchesSearch = (item.term || '').toLowerCase().includes((search || '').toLowerCase()) ||
                                  (item.definition || '').toLowerCase().includes((search || '').toLowerCase()) ||
                                  (item.example || '').toLowerCase().includes((search || '').toLowerCase());
            return matchesFilter && matchesSearch;
        });
    }, [currentContent, filter, search]);

    // Auto-expand the first item whenever category filter changes so the screen is immediately informative
    useEffect(() => {
        if (filteredItems.length > 0 && (!expandedId || !filteredItems.some(i => i.id === expandedId))) {
            setExpandedId(filteredItems[0].id);
        }
    }, [filter, filteredItems, expandedId]);

    const jumpToTopic = (targetCategory: AcademyCategory, targetTermId: string) => {
        triggerHaptic('medium');
        setSearch('');
        setFilter(targetCategory);
        setExpandedId(targetTermId);
        setTimeout(() => {
            const el = document.getElementById(`academy-card-${targetTermId}`);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 120);
    };

    // Overall Progress Calculation
    const totalTermsCount = currentContent.length || 1;
    const completedCount = useMemo(() => {
        return currentContent.filter(item => completedIds[item.id]).length;
    }, [currentContent, completedIds]);
    const progressPercent = Math.min(100, Math.round((completedCount / totalTermsCount) * 100));

    // Category Counts
    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = { ALL: currentContent.length };
        currentContent.forEach(item => {
            counts[item.category] = (counts[item.category] || 0) + 1;
        });
        return counts;
    }, [currentContent]);

    // Dynamic Quiz generator for any term
    const getQuizForTerm = useCallback((item: AcademyTerm) => {
        const quizLang = academyLang === 'uk' ? 'ua' : (academyLang === 'ru' ? 'ru' : 'en');
        const specific = QUIZZES[quizLang]?.[item.id] || QUIZZES['en']?.[item.id];
        if (specific) return specific;

        if (item.category === 'PATTERNS') {
            const low = (item.term + ' ' + (item.visualType || '')).toLowerCase();
            const isBear = low.includes('double_top') ||
                           low.includes('head_shoulders') ||
                           low.includes('desc_triangle') ||
                           low.includes('wedge_bear') ||
                           low.includes('shooting_star') ||
                           low.includes('doji') ||
                           low.includes('ведмеж') ||
                           low.includes('медвеж') ||
                           low.includes('голова') ||
                           low.includes('падаюч');
            const isBull = !isBear;
            return {
                question: academyLang === 'ru' 
                    ? `Какое потенциальное направление движения показывает "${item.term}"?` 
                    : academyLang === 'uk'
                    ? `Який потенційний напрямок руху сигналізує "${item.term}"?` 
                    : `What direction does the "${item.term}" pattern typically indicate?`,
                options: academyLang === 'ru'
                    ? (isBull ? ["Восходящий импульс / Лонг (Бычий сетап)", "Нисходящий обвал / Шорт"] : ["Нисходящий разворот / Шорт (Медвежий сетап)", "Восходящий импульс / Лонг"])
                    : academyLang === 'uk'
                    ? (isBull ? ["Висхідний рух / Лонг (Бичачий сетап)", "Низхідний пробій / Шорт"] : ["Низхідний розворот / Шорт (Ведмежий сетап)", "Висхідний імпульс / Лонг"])
                    : (isBull ? ["Bullish Continuation / Reversal Up", "Bearish Breakdown"] : ["Bearish Reversal / Breakdown", "Bullish Surge"]),
                answer: academyLang === 'ru'
                    ? (isBull ? "Восходящий импульс / Лонг (Бычий сетап)" : "Нисходящий разворот / Шорт (Медвежий сетап)")
                    : academyLang === 'uk'
                    ? (isBull ? "Висхідний рух / Лонг (Бичачий сетап)" : "Низхідний розворот / Шорт (Ведмежий сетап)")
                    : (isBull ? "Bullish Continuation / Reversal Up" : "Bearish Reversal / Breakdown")
            };
        }

        return {
            question: academyLang === 'ru'
                ? `Какое главное правило касается темы "${item.term}"?`
                : academyLang === 'uk'
                ? `Яке головне правило стосується теми "${item.term}"?`
                : `What is the core rule for "${item.term}"?`,
            options: academyLang === 'ru'
                ? ["Соблюдать риск-менеджмент и правила безопасности", "Игнорировать правила управления рисками"]
                : academyLang === 'uk'
                ? ["Дотримуватися ризик-менеджменту та верифікації", "Ігнорувати правила безпеки"]
                : ["Maintain strict risk management & verification", "Ignore security guidelines"],
            answer: academyLang === 'ru'
                ? "Соблюдать риск-менеджмент и правила безопасности"
                : academyLang === 'uk'
                ? "Дотримуватися ризик-менеджменту та верифікації"
                : "Maintain strict risk management & verification"
        };
    }, [academyLang]);

    const handleInlineOptionClick = (item: AcademyTerm, chosen: string, correct: string) => {
        triggerHaptic('medium');
        if (chosen === correct) {
            setInlineQuizError(false);
            markTermCompleted(item.id);
            addXp(50);
            grantXp(50, `Academy Quiz: ${item.term}`);
            updateQuestProgress('ACADEMY', 1);
            showToast(t('academy.correct_toast'));
            triggerHaptic('success');
            setTimeout(() => {
                setActiveInlineQuizId(null);
                setInlineQuizError(null);
            }, 600);
        } else {
            setInlineQuizError(true);
            triggerHaptic('error');
            setTimeout(() => setInlineQuizError(null), 1500);
        }
    };

    const categoriesList: { id: AcademyCategory; label: string; icon: string }[] = [
        { id: 'ALL', label: academyT('all'), icon: '📚' },
        { id: 'BASICS', label: academyT('basics'), icon: '₿' },
        { id: 'TRADING', label: academyT('trading'), icon: '📊' },
        { id: 'PATTERNS', label: academyT('patterns'), icon: '🕯️' },
        { id: 'SECURITY', label: academyT('security'), icon: '🛡️' },
        { id: 'PSYCHOLOGY', label: academyT('psychology'), icon: '🧠' },
    ];

    return (
        <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            role="region"
            aria-label={academyT('title')}
            className="fixed inset-0 z-modal bg-brand-bg flex flex-col overflow-hidden h-[100dvh] w-full"
        >
            <TacticalBackground />
            
            {/* Top Navigation Bar */}
            <div className="safe-area-pt bg-brand-card/90 backdrop-blur-2xl border-b border-white/10 px-5 sm:px-6 py-4 flex items-center justify-between shrink-0 relative z-elevated">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={() => { triggerHaptic('light'); onClose?.(); }}
                        aria-label={academyT('close')}
                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 active:scale-90 hover:border-brand-cyan/40 hover:text-white transition-all shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan"
                    >
                        <ChevronRightIcon className="w-5 h-5 rotate-180" />
                    </button>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <h1 className="font-orbitron text-base sm:text-lg font-black text-white tracking-wider uppercase italic">
                                {academyT('title')}
                            </h1>
                            <HelpIndicator id="academy_hub" />
                        </div>
                        <p className="text-[9px] text-brand-cyan font-mono uppercase tracking-widest flex items-center gap-1">
                            <span>StorkCrypto Academy</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-emerald-400 font-bold">{academyT('badge_subtitle')}</span>
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[9px] font-mono text-brand-purple font-bold">
                            +{completedCount * 50} XP
                        </span>
                        <span className="text-[8px] text-slate-400 font-mono">
                            {completedCount}/{totalTermsCount}
                        </span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-brand-purple/10 border border-brand-purple/30 flex items-center justify-center text-brand-purple shadow-xl">
                        <BookIcon className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 sm:px-6 pt-4 pb-32 relative z-elevated max-w-5xl mx-auto w-full">
                <UpgradeBanner />

                {/* Visible Academy Language Selector Control */}
                <div className="bg-brand-card/70 border border-brand-border/60 rounded-2xl p-3.5 mb-4 shadow-xl backdrop-blur-md">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-orbitron font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <span>🌐</span>
                            <span>{academyT('lang_label')}</span>
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                            {academyLang === 'uk' ? 'Українська' : academyLang === 'ru' ? 'Русский' : 'English'}
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Вибір мови навчання">
                        {[
                            { id: 'uk' as AcademyLanguage, label: 'Українська', flag: '🇺🇦' },
                            { id: 'ru' as AcademyLanguage, label: 'Русский', flag: '🇷🇺' },
                            { id: 'en' as AcademyLanguage, label: 'English', flag: '🇬🇧' }
                        ].map(item => {
                            const isActive = academyLang === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => handleSelectAcademyLang(item.id)}
                                    className={`min-h-[44px] min-w-[44px] px-2 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan active:scale-95 ${
                                        isActive
                                            ? 'bg-brand-cyan/20 border-2 border-brand-cyan text-brand-cyan shadow-[0_0_15px_rgba(0,240,255,0.25)]'
                                            : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <span className="text-sm">{item.flag}</span>
                                    <span className="truncate">{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* QUICK-START FEATURED TOPICS STRIP (1-Tap Jump to Bitcoin, Trading, All 17 Patterns, Smart Money) */}
                <div className="bg-gradient-to-r from-[#0a1226] via-[#070d1c] to-[#0a1226] border border-brand-cyan/25 rounded-2xl p-3.5 mb-4 shadow-xl">
                    <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[9px] font-orbitron font-black text-brand-cyan uppercase tracking-wider">
                            ⚡ {academyT('quick_start')}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                            {totalTermsCount} {academyT('all').toLowerCase()}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                            type="button"
                            onClick={() => jumpToTopic('BASICS', 'bitcoin_intro')}
                            className="p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-left transition-all active:scale-95"
                        >
                            <span className="text-[11px] font-bold text-amber-300 block leading-snug">
                                {academyT('qs_bitcoin')}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                                21M BTC · Halving · Video
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => jumpToTopic('TRADING', 'spot_vs_futures')}
                            className="p-2.5 rounded-xl bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/30 text-left transition-all active:scale-95"
                        >
                            <span className="text-[11px] font-bold text-brand-cyan block leading-snug">
                                {academyT('qs_trading')}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                                Spot · Futures · Stop-Loss
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => jumpToTopic('PATTERNS', 'pinbar_hammer')}
                            className="p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-left transition-all active:scale-95"
                        >
                            <span className="text-[11px] font-bold text-emerald-300 block leading-snug">
                                {academyT('qs_patterns')}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                                {categoryCounts.PATTERNS || 17} графіків + приклади
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => jumpToTopic('PATTERNS', 'smc')}
                            className="p-2.5 rounded-xl bg-brand-purple/10 hover:bg-brand-purple/20 border border-brand-purple/30 text-left transition-all active:scale-95"
                        >
                            <span className="text-[11px] font-bold text-purple-300 block leading-snug">
                                {academyT('qs_smc')}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
                                Liquidity Sweep · BOS · FVG
                            </span>
                        </button>
                    </div>
                </div>

                {/* Interactive Academy Progress Card */}
                <div className="bg-brand-card/70 border border-brand-border/60 rounded-2xl p-4 mb-4 shadow-xl backdrop-blur-md">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                            <ZapIcon className="w-4 h-4 text-brand-cyan animate-pulse" />
                            <span className="font-orbitron text-xs font-bold text-white uppercase tracking-wider">
                                {academyT('progress')}
                            </span>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-brand-cyan tabular-nums">
                            {completedCount} / {totalTermsCount} ({progressPercent}%)
                        </span>
                    </div>

                    {/* Progress Track */}
                    <div className="w-full h-2 rounded-full bg-black/60 border border-white/5 overflow-hidden p-0.5">
                        <div 
                            className="h-full rounded-full bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-emerald transition-all duration-500 shadow-[0_0_10px_rgba(0,240,255,0.4)]"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>

                    <div className="flex items-center justify-between mt-2.5 text-[9px] font-mono text-slate-400">
                        <span>{completedCount} {academyT('lessons_completed')}</span>
                        <span className="text-brand-purple font-bold">+{completedCount * 50} {academyT('xp_earned')}</span>
                    </div>
                </div>

                {/* Responsive Category Navigation Tabs (6 tabs including ALL with counts) */}
                <div 
                    role="tablist"
                    aria-label="Academy categories"
                    className="flex sm:grid sm:grid-cols-6 gap-1.5 overflow-x-auto no-scrollbar bg-black/40 p-1.5 rounded-2xl border border-white/10 mb-4 shadow-inner"
                >
                    {categoriesList.map(cat => {
                        const isSelected = filter === cat.id;
                        const count = categoryCounts[cat.id] || 0;
                        return (
                            <button
                                key={cat.id}
                                role="tab"
                                aria-selected={isSelected}
                                onClick={() => { triggerHaptic('selection'); setFilter(cat.id); }}
                                className={`shrink-0 sm:shrink min-h-[42px] py-2.5 px-3 rounded-xl text-[9px] sm:text-[10px] font-black font-orbitron transition-all uppercase tracking-wider text-center flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan ${
                                    isSelected 
                                        ? 'bg-brand-cyan text-black shadow-lg' 
                                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                <span className="text-xs">{cat.icon}</span>
                                <span>{cat.label}</span>
                                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-md ${
                                    isSelected ? 'bg-black/20 text-black font-black' : 'bg-white/5 text-slate-400'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search Bar */}
                <div className="relative mb-5">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                        id="academy-search-input"
                        type="text" 
                        placeholder={academyT('search_placeholder')}
                        aria-label={academyT('search_placeholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-brand-card/50 border border-white/15 rounded-2xl py-3.5 pl-11 pr-4 text-white placeholder-slate-400 focus:outline-none focus:border-brand-cyan transition-all font-mono text-xs shadow-inner"
                    />
                    {search && (
                        <button 
                            onClick={() => setSearch('')}
                            aria-label="Очистити пошук"
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-300 hover:text-white bg-white/10 rounded-md px-2 py-1"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Lesson List */}
                <div className="space-y-3.5">
                    {filteredItems.length === 0 ? (
                        <div className="text-center py-12 text-slate-500 font-mono text-xs border border-dashed border-white/10 rounded-2xl">
                            {academyT('empty_search')}
                        </div>
                    ) : (
                        filteredItems.map((item) => {
                            const isCompleted = !!completedIds[item.id];
                            const isExpanded = expandedId === item.id;
                            const isInlineQuiz = activeInlineQuizId === item.id;
                            const quizData = getQuizForTerm(item);
                            const hasVisualChart = Boolean(item.visualType && item.visualType !== 'NONE');

                            return (
                                <div 
                                    key={item.id}
                                    id={`academy-card-${item.id}`}
                                    className={`bg-brand-card/70 border rounded-2xl overflow-hidden transition-all duration-300 ${
                                        isExpanded 
                                            ? 'border-brand-cyan shadow-[0_0_25px_rgba(0,240,255,0.14)]' 
                                            : isCompleted
                                            ? 'border-brand-emerald/35 hover:border-brand-emerald/60'
                                            : 'border-white/10 hover:border-brand-cyan/40'
                                    }`}
                                >
                                    {/* Card Header Accordion Trigger with 2-line preview & diagram badge */}
                                    <button
                                        type="button"
                                        aria-expanded={isExpanded}
                                        onClick={() => { 
                                            triggerHaptic('selection'); 
                                            setExpandedId(isExpanded ? null : item.id);
                                            if (isInlineQuiz && isExpanded) {
                                                setActiveInlineQuizId(null);
                                            }
                                        }}
                                        className="w-full p-4 flex items-start justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/70"
                                    >
                                        <div className="flex items-start gap-3 min-w-0 flex-1">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all shrink-0 mt-0.5 ${
                                                isExpanded 
                                                    ? 'bg-brand-cyan/20 border-brand-cyan text-brand-cyan' 
                                                    : isCompleted
                                                    ? 'bg-brand-emerald/10 border-brand-emerald/40 text-brand-emerald'
                                                    : 'bg-white/5 border-white/10 text-slate-400'
                                            }`}>
                                                <ChevronRightIcon className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-90' : ''}`} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className={`font-bold text-xs sm:text-sm tracking-wide ${isExpanded ? 'text-brand-cyan' : 'text-white'}`}>
                                                        {item.term}
                                                    </h4>
                                                    {hasVisualChart && (
                                                        <span className="text-[9px] font-mono font-bold text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded-md border border-brand-cyan/30 shrink-0">
                                                            {academyT('chart_badge')}
                                                        </span>
                                                    )}
                                                    {item.videoData && (
                                                        <span className="text-[9px] font-mono font-bold text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-md border border-yellow-400/30 flex items-center gap-1 shrink-0">
                                                            <PlayIcon className="w-2.5 h-2.5 fill-current" />
                                                            {item.videoData.duration}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Preview snippet when collapsed so user can read without guessing */}
                                                {!isExpanded && (
                                                    <p className="text-[11px] text-slate-400 font-sans line-clamp-2 mt-1 leading-relaxed">
                                                        {item.definition}
                                                    </p>
                                                )}

                                                <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                                                    <span>{academyT(item.category.toLowerCase())}</span>
                                                    {!isExpanded && (
                                                        <>
                                                            <span>·</span>
                                                            <span className="text-brand-cyan/80 font-bold">{academyT('open_lesson')} →</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="shrink-0 mt-0.5">
                                            {isCompleted ? (
                                                <span className="text-[9px] font-black text-brand-emerald bg-brand-emerald/10 px-2.5 py-1 rounded-lg border border-brand-emerald/30 flex items-center gap-1">
                                                    <CheckIcon className="w-3 h-3" />
                                                    ✓ {academyT('mastered')}
                                                </span>
                                            ) : (
                                                <span className="text-[9px] font-black text-brand-purple bg-brand-purple/10 px-2.5 py-1 rounded-lg border border-brand-purple/30">
                                                    +50 XP
                                                </span>
                                            )}
                                        </div>
                                    </button>

                                    {/* Expanded Lesson Drawer */}
                                    <AnimatePresence>
                                        {isExpanded && (
                                            <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="px-4 pb-5 bg-black/30 border-t border-white/5"
                                            >
                                                <div className="pt-4 space-y-4">
                                                    {/* In-App Video Banner Callout if Lesson has Video */}
                                                    {item.videoData && (
                                                        <div className="rounded-2xl p-4 bg-gradient-to-r from-yellow-500/10 via-brand-purple/10 to-brand-cyan/10 border border-yellow-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[0_0_20px_rgba(234,179,8,0.1)]">
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="text-[9px] font-mono font-bold text-yellow-400 uppercase tracking-wider flex items-center gap-1">
                                                                        <span>🎬</span>
                                                                        <span>{item.videoData.sourceName || 'Binance Academy'}</span>
                                                                    </span>
                                                                    <span className="text-[9px] font-mono text-slate-400">
                                                                        ⏱️ {item.videoData.duration}
                                                                    </span>
                                                                </div>
                                                                <h5 className="text-xs font-bold text-white font-orbitron">
                                                                    {item.videoData.title || item.term}
                                                                </h5>
                                                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                                                    {academyT('video_in_app')}
                                                                </p>
                                                            </div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    triggerHaptic('medium');
                                                                    setActiveVideoLesson(item);
                                                                }}
                                                                aria-label={`Watch video ${item.term}`}
                                                                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-orbitron font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
                                                            >
                                                                <PlayIcon className="w-3.5 h-3.5 fill-current" />
                                                                <span>{academyT('watch_video')}</span>
                                                            </button>
                                                        </div>
                                                    )}

                                                    {/* Chart Visualization if Pattern */}
                                                    {item.visualType && item.visualType !== 'NONE' && (
                                                        <div className="rounded-xl overflow-hidden border border-white/10 bg-black/40">
                                                            <ChartPattern type={item.visualType} />
                                                        </div>
                                                    )}

                                                    {/* Definition */}
                                                    <p className="text-xs sm:text-sm text-slate-300 font-mono leading-relaxed">
                                                        {item.definition}
                                                    </p>

                                                    {/* Practical Trade Example */}
                                                    {item.example && (
                                                        <div className="bg-brand-cyan/5 rounded-xl p-3 border-l-2 border-brand-cyan">
                                                            <p className="text-[9px] text-brand-cyan uppercase font-bold tracking-wider mb-0.5">
                                                                {academyT('practical_example')}
                                                            </p>
                                                            <p className="text-xs text-slate-300 italic font-mono">
                                                                "{item.example}"
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Completed Status State or Practice Mode */}
                                                    {isCompleted && !isInlineQuiz && (
                                                        <div className="p-3 rounded-xl border border-brand-emerald/30 bg-brand-emerald/10 flex items-center justify-between">
                                                            <div className="flex items-center gap-2">
                                                                <CheckIcon className="w-4 h-4 text-brand-emerald" />
                                                                <span className="text-xs font-bold text-brand-emerald uppercase">
                                                                    {academyT('completed')}
                                                                </span>
                                                            </div>
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    triggerHaptic('selection');
                                                                    setActiveInlineQuizId(item.id);
                                                                }}
                                                                className="text-[10px] text-slate-300 hover:text-white underline font-mono uppercase"
                                                            >
                                                                {academyT('practice_again')}
                                                            </button>
                                                        </div>
                                                    )}

                                                    {/* Interactive Inline Express Quiz */}
                                                    {isInlineQuiz ? (
                                                        <motion.div 
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="p-4 rounded-xl border border-brand-purple/40 bg-brand-purple/5 space-y-3"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-[9px] font-mono font-bold text-brand-purple uppercase tracking-wider flex items-center gap-1">
                                                                    <ZapIcon className="w-3 h-3" />
                                                                    {t('academy.express_quiz')}
                                                                </span>
                                                                <button 
                                                                    onClick={() => setActiveInlineQuizId(null)}
                                                                    className="text-[10px] text-slate-400 hover:text-white"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>

                                                            <p className="text-xs font-bold text-white font-mono">
                                                                {quizData.question}
                                                            </p>

                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                                                {quizData.options.map((option) => (
                                                                    <button
                                                                        key={option}
                                                                        onClick={() => handleInlineOptionClick(item, option, quizData.answer)}
                                                                        className="py-3 px-3.5 rounded-xl bg-white/5 hover:bg-brand-purple/20 border border-white/10 hover:border-brand-purple text-xs font-mono text-white text-left transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
                                                                    >
                                                                        {option}
                                                                    </button>
                                                                ))}
                                                            </div>

                                                            {inlineQuizError && (
                                                                <p className="text-[10px] text-brand-danger font-mono text-center animate-bounce">
                                                                    {t('academy.incorrect_toast')}
                                                                </p>
                                                            )}
                                                        </motion.div>
                                                    ) : !isCompleted && (
                                                        /* Dual-Mode Action Buttons: Express Quiz OR Tactical 15s Drill */
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    triggerHaptic('selection');
                                                                    setActiveInlineQuizId(item.id);
                                                                }}
                                                                className="w-full py-3.5 px-4 bg-brand-purple hover:bg-brand-purple/80 text-white font-black font-orbitron rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-xs uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple"
                                                            >
                                                                <ZapIcon className="w-4 h-4" />
                                                                {t('academy.express_quiz')}
                                                            </button>

                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    triggerHaptic('medium');
                                                                    setActiveDrillTerm(item);
                                                                }}
                                                                className="w-full py-3.5 px-4 bg-white text-black hover:bg-slate-200 font-black font-orbitron rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-xs uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                            >
                                                                <ShieldIcon className="w-4 h-4 text-black" />
                                                                {t('academy.tactical_drill')}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* In-App Video Lesson Modal */}
            {activeVideoLesson && (
                <VideoLessonModal 
                    lesson={activeVideoLesson}
                    preferredLang={academyLang}
                    onSwitchLanguage={handleSelectAcademyLang}
                    isCompleted={!!completedIds[activeVideoLesson.id]}
                    onClose={() => setActiveVideoLesson(null)}
                    onMarkCompleted={(termId) => {
                        markTermCompleted(termId);
                    }}
                />
            )}

            {/* 15s Timed Tactical Drill Modal */}
            {activeDrillTerm && (
                <QuizModal 
                    term={activeDrillTerm} 
                    onClose={() => setActiveDrillTerm(null)} 
                    onSuccess={(termId) => {
                        markTermCompleted(termId);
                    }}
                />
            )}
        </motion.div>
    );
};

export default MediaScreen;
