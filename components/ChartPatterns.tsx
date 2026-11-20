import React from 'react';
import { VisualType } from '../types';
import { useStore } from '../store';

interface CandlePoint {
    o: number;
    c: number;
    h: number;
    l: number;
    v?: number;
    tag?: string;
    tagPos?: 'top' | 'bottom';
    tagColor?: string;
}

interface PatternSpec {
    bias: 'BULLISH' | 'BEARISH' | 'CORE';
    badgeText: Record<'uk' | 'en' | 'pl' | 'ru', string>;
    timeframe: string;
    rr: string;
    winRate: string;
    summary: Record<'uk' | 'en' | 'pl' | 'ru', string>;
    entryRule: Record<'uk' | 'en' | 'pl' | 'ru', string>;
    stopRule: Record<'uk' | 'en' | 'pl' | 'ru', string>;
    targetRule: Record<'uk' | 'en' | 'pl' | 'ru', string>;
    entryY: number;
    stopY: number;
    targetY: number;
    candles: CandlePoint[];
}

const UI_TEXT: Record<'uk' | 'en' | 'pl' | 'ru', Record<string, string>> = {
    uk: {
        entry: 'ВХІД',
        stop: 'СТОП',
        target: 'ЦІЛЬ (TP)',
        entry_rule: '1. Точка Входу (Entry)',
        stop_rule: '2. Захисний Стоп (SL)',
        target_rule: '3. Ціль Прибутку (TP)',
        tf_label: 'Таймфрейм',
        rr_label: 'Ризик / Прибуток',
        win_label: 'Надійність',
        neckline: 'ЛІНІЯ ШИЇ (NECKLINE)',
        resistance: 'РІВЕНЬ ОПОРУ',
        support: 'РІВЕНЬ ПІДТРИМКИ',
        bos: 'BOS (Злам структури)',
        sweep: 'ЗНЯТТЯ СТОПІВ (SWEEP $$$)',
        ob_zone: 'БИЧАЧИЙ ОРДЕР БЛОК (BUY OB)',
        fvg_zone: 'ІМБАЛАНС ЦІНИ (FVG · 50% CE)',
        left_shoulder: 'Ліве плече',
        head: 'Голова',
        right_shoulder: 'Праве плече',
        top1: 'Вершина 1',
        top2: 'Вершина 2',
        bot1: 'Дно 1',
        bot2: 'Дно 2',
        pole: 'Імпульс (Флагшток)',
        flag: 'Канал Прапора',
        cup: 'Дно Чашки (Накопичення)',
        handle: 'Ручка (Ретест)',
        breakout: 'Пробій + Обсяг',
        hammer_tag: 'Молот (Пін-бар)',
        engulf_tag: 'Бичаче Поглинання',
        doji_tag: 'Свічка Доджі (Рівновага)',
        mstar_tag: 'Ранкова Зірка',
        sstar_tag: 'Падаюча Зірка',
    },
    en: {
        entry: 'ENTRY',
        stop: 'STOP',
        target: 'TARGET (TP)',
        entry_rule: '1. Entry Trigger',
        stop_rule: '2. Stop-Loss (SL)',
        target_rule: '3. Take-Profit (TP)',
        tf_label: 'Timeframe',
        rr_label: 'Risk / Reward',
        win_label: 'Reliability',
        neckline: 'NECKLINE LEVEL',
        resistance: 'RESISTANCE ZONE',
        support: 'SUPPORT ZONE',
        bos: 'BOS (Break of Structure)',
        sweep: 'LIQUIDITY SWEEP ($$$)',
        ob_zone: 'BULLISH ORDER BLOCK (BUY OB)',
        fvg_zone: 'FAIR VALUE GAP (FVG · 50% CE)',
        left_shoulder: 'Left Shoulder',
        head: 'Head Peak',
        right_shoulder: 'Right Shoulder',
        top1: 'Peak #1',
        top2: 'Peak #2',
        bot1: 'Bottom #1',
        bot2: 'Bottom #2',
        pole: 'Impulse Flagpole',
        flag: 'Flag Channel',
        cup: 'Cup Base (Accumulation)',
        handle: 'Handle Pullback',
        breakout: 'Breakout + Volume',
        hammer_tag: 'Hammer (Pin Bar)',
        engulf_tag: 'Bullish Engulfing',
        doji_tag: 'Doji Indecision',
        mstar_tag: 'Morning Star',
        sstar_tag: 'Shooting Star',
    },
    pl: {
        entry: 'WEJŚCIE',
        stop: 'STOP',
        target: 'CEL (TP)',
        entry_rule: '1. Punkt Wejścia (Entry)',
        stop_rule: '2. Stop-Loss (SL)',
        target_rule: '3. Cel Zysku (TP)',
        tf_label: 'Interwał',
        rr_label: 'Ryzyko / Zysk',
        win_label: 'Skuteczność',
        neckline: 'LINIA SZYI (NECKLINE)',
        resistance: 'STREFA OPORU',
        support: 'STREFA WSPARCIA',
        bos: 'BOS (Przełamanie struktury)',
        sweep: 'ZBIERANIE PŁYNNOŚCI ($$$)',
        ob_zone: 'BLOK ZLECEŃ (BUY OB)',
        fvg_zone: 'LUKA FVG (50% CE)',
        left_shoulder: 'Lewe ramię',
        head: 'Głowa',
        right_shoulder: 'Prawe ramię',
        top1: 'Szczyt #1',
        top2: 'Szczyt #2',
        bot1: 'Dołek #1',
        bot2: 'Dołek #2',
        pole: 'Maszt Impulsu',
        flag: 'Kanał Flagi',
        cup: 'Dno Filiżanki',
        handle: 'Ucho (Korekta)',
        breakout: 'Wybicie + Wolumen',
        hammer_tag: 'Młot (Pin Bar)',
        engulf_tag: 'Objęcie Bycze',
        doji_tag: 'Świeca Doji',
        mstar_tag: 'Gwiazda Poranna',
        sstar_tag: 'Spadająca Gwiazda',
    },
    ru: {
        entry: 'ВХОД',
        stop: 'СТОП',
        target: 'ЦЕЛЬ (TP)',
        entry_rule: '1. Точка Входа (Entry)',
        stop_rule: '2. Защитный Стоп (SL)',
        target_rule: '3. Цель Прибыли (TP)',
        tf_label: 'Таймфрейм',
        rr_label: 'Риск / Прибыль',
        win_label: 'Надежность',
        neckline: 'ЛИНИЯ ШЕИ (NECKLINE)',
        resistance: 'УРОВЕНЬ СОПРОТИВЛЕНИЯ',
        support: 'УРОВЕНЬ ПОДДЕРЖКИ',
        bos: 'BOS (Слом структуры)',
        sweep: 'СНЯТИЕ СТОПОВ (SWEEP $$$)',
        ob_zone: 'БЫЧИЙ ОРДЕР-БЛОК (BUY OB)',
        fvg_zone: 'ИМБАЛАНС ЦЕНЫ (FVG · 50% CE)',
        left_shoulder: 'Левое плечо',
        head: 'Голова',
        right_shoulder: 'Правое плечо',
        top1: 'Вершина 1',
        top2: 'Вершина 2',
        bot1: 'Дно 1',
        bot2: 'Дно 2',
        pole: 'Импульс (Флагшток)',
        flag: 'Канал Флага',
        cup: 'Дно Чашки (Накопление)',
        handle: 'Ручка (Ретест)',
        breakout: 'Пробой + Объем',
        hammer_tag: 'Молот (Пин-бар)',
        engulf_tag: 'Бычье Поглощение',
        doji_tag: 'Свеча Доджи (Равновесие)',
        mstar_tag: 'Утренняя Звезда',
        sstar_tag: 'Падающая Звезда',
    }
};

function getPatternSpec(type: VisualType, t: Record<string, string>): PatternSpec {
    switch (type) {
        case 'CHART_HEAD_SHOULDERS':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'ВЕДМЕЖИЙ РОЗВОРОТ · ГОЛОВА І ПЛЕЧІ',
                    en: 'BEARISH REVERSAL · HEAD & SHOULDERS',
                    pl: 'ODWRÓCENIE SPADKOWE · GŁOWA I RAMIONA',
                    ru: 'МЕДВЕЖИЙ РАЗВОРОТ · ГОЛОВА И ПЛЕЧИ'
                },
                timeframe: '1H – 1D',
                rr: '1 : 2.8',
                winRate: '76%',
                summary: {
                    uk: 'Класична фігура виснаження висхідного тренду: після найвищого піку (Голови) покупці формують слабше Праве плече. Пробій Лінії шиї вниз запускає імпульсне падіння.',
                    en: 'Classic uptrend exhaustion structure: after the highest peak (Head), buyers form a lower Right Shoulder. Breaking the Neckline triggers a bearish impulse.',
                    pl: 'Klasyczna formacja wyczerpania trendu wzrostowego: po najwyższym szczycie (Głowie) powstaje niższe Prawe ramię. Przebicie Linii szyi uruchamia spadek.',
                    ru: 'Классическая фигура истощения восходящего тренда: после пика (Головы) покупатели формируют более слабое Правое плечо. Пробой Линии шеи запускает падение.'
                },
                entryRule: {
                    uk: 'Шорт на закритті свічки під лінією шиї або на її ретесті знизу',
                    en: 'Short on candle close below Neckline or on bearish retest',
                    pl: 'Short po zamknięciu świecy pod linią szyi lub po jej reteście',
                    ru: 'Шорт на закрытии свечи под линией шеи или на ее ретесте снизу'
                },
                stopRule: {
                    uk: 'Над максимумом Правого плеча (+0.5% буфер)',
                    en: 'Above Right Shoulder high (+0.5% buffer)',
                    pl: 'Powyżej szczytu Prawego ramienia',
                    ru: 'Над максимумом Правого плеча (+0.5% буфер)'
                },
                targetRule: {
                    uk: 'Проєкція висоти від Голови до Лінії шиї, відкладена вниз',
                    en: 'Vertical distance from Head to Neckline projected downward',
                    pl: 'Wysokość od Głowy do Linii szyi odłożona w dół',
                    ru: 'Проекция высоты от Головы до Линии шеи, отложенная вниз'
                },
                entryY: 36,
                stopY: 62,
                targetY: 12,
                candles: [
                    { o: 24, c: 42, h: 45, l: 20, v: 45 },
                    { o: 42, c: 62, h: 66, l: 39, v: 65, tag: t.left_shoulder, tagPos: 'top' },
                    { o: 62, c: 37, h: 64, l: 35, v: 50 },
                    { o: 37, c: 64, h: 67, l: 35, v: 70 },
                    { o: 64, c: 88, h: 93, l: 61, v: 85, tag: t.head, tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 88, c: 56, h: 90, l: 53, v: 60 },
                    { o: 56, c: 36, h: 58, l: 34, v: 55 },
                    { o: 36, c: 60, h: 63, l: 35, v: 45, tag: t.right_shoulder, tagPos: 'top' },
                    { o: 60, c: 37, h: 61, l: 35, v: 60 },
                    { o: 37, c: 22, h: 39, l: 19, v: 95, tag: t.breakout, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 22, c: 12, h: 25, l: 9, v: 80 }
                ]
            };

        case 'CHART_DOUBLE_TOP':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'ВЕДМЕЖИЙ РОЗВОРОТ · ПОДВІЙНА ВЕРШИНА «M»',
                    en: 'BEARISH REVERSAL · DOUBLE TOP (M-PATTERN)',
                    pl: 'ODWRÓCENIE SPADKOWE · PODWÓJNY SZCZYT «M»',
                    ru: 'МЕДВЕЖИЙ РАЗВОРОТ · ДВОЙНАЯ ВЕРШИНА «M»'
                },
                timeframe: '15M – 4H',
                rr: '1 : 2.5',
                winRate: '74%',
                summary: {
                    uk: 'Формація «M»: ціна двічі вдаряється в сильний рівень опору і не може його пробити. Другий пік супроводжується падінням обсягів, а пробій основи підтверджує зміну тренду.',
                    en: 'M-shaped reversal: price tests a strong resistance zone twice and fails. Falling volume on the second peak followed by a neckline breakdown confirms the reversal.',
                    pl: 'Formacja «M»: cena dwukrotnie testuje silny opór i zostaje odrzucona. Przebicie linii szyi potwierdza zmianę trendu na spadkowy.',
                    ru: 'Формация «M»: цена дважды тестирует сильный уровень сопротивления и не может его пробить. Пробой линии шеи вниз подтверждает разворот.'
                },
                entryRule: {
                    uk: 'Шорт при пробої та закріпленні під лінією підтримки (шиї)',
                    en: 'Short on confirmed breakdown below the neckline support',
                    pl: 'Short po przebiciu i zamknięciu pod linią szyi',
                    ru: 'Шорт при пробое и закреплении под линией шеи'
                },
                stopRule: {
                    uk: 'За максимумом другої вершини (Peak #2)',
                    en: 'Above Peak #2 resistance high',
                    pl: 'Powyżej drugiego szczytu (Peak #2)',
                    ru: 'За максимумом второй вершины (Peak #2)'
                },
                targetRule: {
                    uk: 'Висота між вершинами та лінією шиї, відкладена вниз',
                    en: 'Height of the M-pattern projected downward from neckline',
                    pl: 'Wysokość formacji M odłożona w dół od linii szyi',
                    ru: 'Высота формации M, отложенная вниз от линии шеи'
                },
                entryY: 44,
                stopY: 86,
                targetY: 14,
                candles: [
                    { o: 28, c: 54, h: 57, l: 25, v: 55 },
                    { o: 54, c: 83, h: 87, l: 51, v: 85, tag: t.top1, tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 83, c: 60, h: 85, l: 57, v: 60 },
                    { o: 60, c: 45, h: 63, l: 43, v: 50 },
                    { o: 45, c: 68, h: 71, l: 44, v: 55 },
                    { o: 68, c: 82, h: 86, l: 65, v: 45, tag: t.top2, tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 82, c: 58, h: 84, l: 55, v: 65 },
                    { o: 58, c: 44, h: 60, l: 42, v: 70 },
                    { o: 44, c: 26, h: 46, l: 23, v: 95, tag: t.breakout, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 26, c: 14, h: 28, l: 10, v: 82 }
                ]
            };

        case 'CHART_DOUBLE_BOTTOM':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'БИЧАЧИЙ РОЗВОРОТ · ПОДВІЙНЕ ДНО «W»',
                    en: 'BULLISH REVERSAL · DOUBLE BOTTOM (W-PATTERN)',
                    pl: 'ODWRÓCENIE WZROSTOWE · PODWÓJNE DNO «W»',
                    ru: 'БЫЧИЙ РАЗВОРОТ · ДВОЙНОЕ ДНО «W»'
                },
                timeframe: '15M – 4H',
                rr: '1 : 2.8',
                winRate: '77%',
                summary: {
                    uk: 'Формація «W»: покупці двічі захищають ключову зону підтримки, формуючи два рівних мінімуми. Пробій верхньої лінії шиї на високому обсязі відкриває шлях до сильного росту.',
                    en: 'W-shaped reversal: buyers defend a major support floor twice, creating two equal lows. Breaking above the neckline on strong volume launches a bullish trend.',
                    pl: 'Formacja «W»: kupujący dwukrotnie bronią kluczowego wsparcia. Wybicie linii szyi w górę przy dużym wolumenie rozpoczyna trend wzrostowy.',
                    ru: 'Формация «W»: покупатели дважды защищают зону поддержки, формируя два минимума. Пробой линии шеи вверх на высоком объеме запускает рост.'
                },
                entryRule: {
                    uk: 'Лонг на пробої лінії шиї або на її ретесті зверху',
                    en: 'Long on breakout above neckline or on pullback retest',
                    pl: 'Long po wybiciu linii szyi w górę lub przy jej reteście',
                    ru: 'Лонг на пробое линии шеи или на ее ретесте сверху'
                },
                stopRule: {
                    uk: 'Під другим мінімумом (Дно 2) або під зоною ретесту',
                    en: 'Below Bottom #2 support low or below retest candle',
                    pl: 'Poniżej drugiego dołka (Dołek #2)',
                    ru: 'Под вторым минимумом (Дно 2) или под уровнем ретеста'
                },
                targetRule: {
                    uk: 'Висота «W» від дна до шиї, відкладена вгору від точки пробою',
                    en: 'Height of the W base projected upward from the neckline',
                    pl: 'Wysokość formacji W odłożona w górę od linii szyi',
                    ru: 'Высота «W» от дна до шеи, отложенная вверх от точки пробоя'
                },
                entryY: 56,
                stopY: 18,
                targetY: 88,
                candles: [
                    { o: 72, c: 46, h: 75, l: 43, v: 60 },
                    { o: 46, c: 20, h: 48, l: 17, v: 85, tag: t.bot1, tagPos: 'bottom', tagColor: '#10b981' },
                    { o: 20, c: 42, h: 45, l: 19, v: 65 },
                    { o: 42, c: 55, h: 58, l: 40, v: 55 },
                    { o: 55, c: 34, h: 57, l: 31, v: 50 },
                    { o: 34, c: 21, h: 36, l: 18, v: 60, tag: t.bot2, tagPos: 'bottom', tagColor: '#10b981' },
                    { o: 21, c: 44, h: 47, l: 20, v: 72 },
                    { o: 44, c: 56, h: 59, l: 42, v: 78 },
                    { o: 56, c: 75, h: 78, l: 54, v: 96, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 75, c: 88, h: 92, l: 72, v: 88 }
                ]
            };

        case 'CHART_BULL_FLAG':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'ПРОДОВЖЕННЯ ТРЕНДУ · БИЧАЧИЙ ПРАПОР',
                    en: 'TREND CONTINUATION · BULL FLAG',
                    pl: 'KONTYNUACJA TRENDU · FLAGA BYKA',
                    ru: 'ПРОДОЛЖЕНИЕ ТРЕНДА · БЫЧИЙ ФЛАГ'
                },
                timeframe: '15M – 4H',
                rr: '1 : 3.2',
                winRate: '79%',
                summary: {
                    uk: 'Після стрімкого вертикального імпульсу (Флагштока) ціна плавно коригується у вузькому похилому каналі (Прапорі) на малих обсягах, накопичуючи ліквідність для другого пострілу вгору.',
                    en: 'After an explosive vertical rally (Flagpole), price drifts slightly lower inside a tight parallel channel (Flag) on declining volume before launching a second impulse.',
                    pl: 'Po silnym impulsie wzrostowym (Maszcie) cena koryguje w wąskim kanale spadkowym (Fladze) przy malejącym wolumenie, po czym wybija w górę.',
                    ru: 'После мощного импульса (Флагштока) цена плавно корректируется в узком наклонном канале (Флаге) на низких объемах перед вторым импульсом вверх.'
                },
                entryRule: {
                    uk: 'Лонг на пробої верхньої межі прапора зі зростанням обсягу',
                    en: 'Long on candle close above the upper flag trendline',
                    pl: 'Long po wybiciu górnego ograniczenia flagi',
                    ru: 'Лонг на пробое верхней границы флага с ростом объема'
                },
                stopRule: {
                    uk: 'Під останнім локальним мінімумом усередині прапора',
                    en: 'Below the lowest swing low inside the flag channel',
                    pl: 'Poniżej ostatniego dołka wewnątrz kanału flagi',
                    ru: 'Под последним локальным минимумом внутри канала флага'
                },
                targetRule: {
                    uk: 'Довжина імпульсного Флагштока, відкладена від точки пробою',
                    en: '100% of the initial Flagpole height projected from breakout',
                    pl: 'Wysokość masztu odłożona w górę od punktu wybicia',
                    ru: 'Высота импульсного Флагштока, отложенная вверх от пробоя'
                },
                entryY: 64,
                stopY: 48,
                targetY: 92,
                candles: [
                    { o: 16, c: 38, h: 40, l: 14, v: 75 },
                    { o: 38, c: 62, h: 65, l: 36, v: 90, tag: t.pole, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 62, c: 78, h: 81, l: 60, v: 95 },
                    { o: 78, c: 66, h: 79, l: 64, v: 55 },
                    { o: 66, c: 71, h: 73, l: 63, v: 48 },
                    { o: 71, c: 58, h: 72, l: 55, v: 42, tag: t.flag, tagPos: 'bottom' },
                    { o: 58, c: 64, h: 66, l: 56, v: 38 },
                    { o: 64, c: 52, h: 65, l: 50, v: 35 },
                    { o: 52, c: 78, h: 82, l: 51, v: 96, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 78, c: 92, h: 95, l: 75, v: 88 }
                ]
            };

        case 'CHART_CUP_HANDLE':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'НАКОПИЧЕННЯ ТА ПРОБІЙ · ЧАШКА З РУЧКОЮ',
                    en: 'BULLISH ACCUMULATION · CUP & HANDLE',
                    pl: 'AKUMULACJA I WYBICIE · FILIŻANKA Z UCHEM',
                    ru: 'НАКОПЛЕНИЕ И ПРОБОЙ · ЧАШКА С РУЧКОЙ'
                },
                timeframe: '4H – 1D',
                rr: '1 : 3.5',
                winRate: '81%',
                summary: {
                    uk: 'Великі гравці плавно викуповують пропозицію, формуючи заокруглене U-подібне дно (Чашку). Біля опору відбувається фінальний струшуючий відкат (Ручка), після чого — потужний пробій.',
                    en: 'Smart money absorbs supply along a rounded U-shaped base (Cup). A shallow final shakeout forms the Handle right below resistance before an explosive breakout.',
                    pl: 'Kapitał instytucjonalny akumuluje aktywo tworząc zaokrąglone dno (Filiżankę) oraz płytką korektę (Ucho) tuż pod oporem przed wybiciem.',
                    ru: 'Крупный капитал плавно выкупает предложение, формируя U-образное дно (Чашку) и короткий откат (Ручку) перед мощным пробоем сопротивления.'
                },
                entryRule: {
                    uk: 'Лонг на пробої верхньої межі Ручки та горизонтального опору',
                    en: 'Long on breakout above the Handle and Cup rim resistance',
                    pl: 'Long po wybiciu górnej krawędzi Ucha i linii oporu',
                    ru: 'Лонг на пробое верхней границы Ручки и уровня сопротивления'
                },
                stopRule: {
                    uk: 'Під мінімумом Ручки (Handle low)',
                    en: 'Below the lowest point of the Handle pullback',
                    pl: 'Poniżej minimum korekty Ucha (Handle)',
                    ru: 'Под минимумом коррекции Ручки (Handle)'
                },
                targetRule: {
                    uk: 'Глибина Чашки від її країв до дна, спроєктована вгору',
                    en: 'Depth of the Cup from rim to bottom projected upward',
                    pl: 'Głębokość Filiżanki odłożona w górę od linii wybicia',
                    ru: 'Глубина Чашки от краев до дна, отложенная вверх'
                },
                entryY: 70,
                stopY: 54,
                targetY: 94,
                candles: [
                    { o: 68, c: 50, h: 70, l: 48, v: 60 },
                    { o: 50, c: 34, h: 52, l: 31, v: 50 },
                    { o: 34, c: 25, h: 36, l: 22, v: 42 },
                    { o: 25, c: 26, h: 29, l: 21, v: 38, tag: t.cup, tagPos: 'bottom', tagColor: '#22d3ee' },
                    { o: 26, c: 36, h: 39, l: 24, v: 48 },
                    { o: 36, c: 52, h: 55, l: 34, v: 58 },
                    { o: 52, c: 69, h: 71, l: 50, v: 70 },
                    { o: 69, c: 61, h: 70, l: 59, v: 45 },
                    { o: 61, c: 56, h: 63, l: 54, v: 38, tag: t.handle, tagPos: 'bottom', tagColor: '#f59e0b' },
                    { o: 56, c: 72, h: 74, l: 55, v: 85 },
                    { o: 72, c: 88, h: 93, l: 70, v: 98, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' }
                ]
            };

        case 'CHART_ASC_TRIANGLE':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'ПІДТИСКАННЯ ОПОРУ · ВИСХІДНИЙ ТРИКУТНИК',
                    en: 'BULLISH COMPRESSION · ASCENDING TRIANGLE',
                    pl: 'KOMPRESJA BYCZA · TRÓJKĄT ZNIŻKUJĄCY/ZWYŻKUJĄCY',
                    ru: 'ПОДЖАТИЕ УРОВНЯ · ВОСХОДЯЩИЙ ТРЕУГОЛЬНИК'
                },
                timeframe: '15M – 4H',
                rr: '1 : 2.7',
                winRate: '75%',
                summary: {
                    uk: 'Горизонтальний рівень опору зверху та дедалі вищі мінімуми знизу (Higher Lows). Покупці агресивно підтискають продавців до стелі, поки лімітні заявки на продаж не вичерпаються.',
                    en: 'Flat horizontal resistance overhead met with progressively higher swing lows. Buyers squeeze sellers against the ceiling until supply is exhausted and price explodes higher.',
                    pl: 'Płaski opór poziomy od góry i coraz wyższe dołki (Higher Lows) od dołu. Kupujący wywierają presję na opór aż do wybicia w górę.',
                    ru: 'Горизонтальное сопротивление сверху и повышающиеся минимумы снизу. Покупатели поджимают уровень, пока лимитные заявки продавцов не иссякнут.'
                },
                entryRule: {
                    uk: 'Лонг на імпульсному пробої горизонтального опору (72)',
                    en: 'Long on decisive candle close above flat horizontal resistance',
                    pl: 'Long po zdecydowanym wybiciu poziomego oporu',
                    ru: 'Лонг на импульсном пробое горизонтального сопротивления'
                },
                stopRule: {
                    uk: 'Під останнім висхідним мінімумом трикутника',
                    en: 'Below the most recent higher low inside the triangle',
                    pl: 'Poniżej ostatniego wyższego dołka wewnątrz trójkąta',
                    ru: 'Под последним восходящим минимумом внутри треугольника'
                },
                targetRule: {
                    uk: 'Ширина основи трикутника, відкладена вгору від лінії пробою',
                    en: 'Base height of the triangle projected upward from resistance',
                    pl: 'Wysokość podstawy trójkąta odłożona w górę od wybicia',
                    ru: 'Ширина основания треугольника, отложенная вверх от пробоя'
                },
                entryY: 72,
                stopY: 56,
                targetY: 94,
                candles: [
                    { o: 24, c: 52, h: 55, l: 22, v: 65 },
                    { o: 52, c: 71, h: 73, l: 49, v: 80, tag: t.resistance, tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 71, c: 36, h: 72, l: 33, v: 60 },
                    { o: 36, c: 71, h: 73, l: 35, v: 72 },
                    { o: 71, c: 48, h: 72, l: 46, v: 52, tag: 'Higher Low', tagPos: 'bottom', tagColor: '#10b981' },
                    { o: 48, c: 71, h: 73, l: 47, v: 64 },
                    { o: 71, c: 59, h: 72, l: 57, v: 45 },
                    { o: 59, c: 72, h: 73, l: 58, v: 58 },
                    { o: 72, c: 88, h: 92, l: 70, v: 96, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 88, c: 95, h: 97, l: 85, v: 85 }
                ]
            };

        case 'CHART_DESC_TRIANGLE':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'ТИСК ПРОДАВЦІВ · НИЗХІДНИЙ ТРИКУТНИК',
                    en: 'BEARISH COMPRESSION · DESCENDING TRIANGLE',
                    pl: 'PRESJA PODAŻY · TRÓJKĄT ZNIŻKUJĄCY',
                    ru: 'ДАВЛЕНИЕ ПРОДАВЦОВ · НИСХОДЯЩИЙ ТРЕУГОЛЬНИК'
                },
                timeframe: '15M – 4H',
                rr: '1 : 2.6',
                winRate: '73%',
                summary: {
                    uk: 'Горизонтальна підтримка знизу та дедалі нижчі максимуми зверху (Lower Highs). Кожен відскок покупців стає слабшим, що призводить до провалу рівня підтримки вниз.',
                    en: 'Flat horizontal support floor with progressively lower highs pressing down. Each buyer bounce weakens until support gives way to a sharp breakdown.',
                    pl: 'Płaskie wsparcie od dołu i coraz niższe szczyty (Lower Highs). Presja sprzedających prowadzi do przebicia wsparcia w dół.',
                    ru: 'Горизонтальная поддержка снизу и понижающиеся максимумы сверху. Каждый отскок слабеет, что приводит к пробою поддержки вниз.'
                },
                entryRule: {
                    uk: 'Шорт на закритті свічки під горизонтальною підтримкою',
                    en: 'Short on candle close below flat horizontal support',
                    pl: 'Short po zamknięciu świecy pod poziomym wsparciem',
                    ru: 'Шорт на закрытии свечи под горизонтальной поддержкой'
                },
                stopRule: {
                    uk: 'Над останнім низхідним максимумом трикутника',
                    en: 'Above the last lower high inside the triangle',
                    pl: 'Powyżej ostatniego niższego szczytu trójkąta',
                    ru: 'Над последним нисходящим максимумом треугольника'
                },
                targetRule: {
                    uk: 'Висота основи трикутника, відкладена вниз від рівня пробою',
                    en: 'Triangle base height projected downward from support',
                    pl: 'Wysokość podstawy trójkąta odłożona w dół',
                    ru: 'Высота основания треугольника, отложенная вниз от пробоя'
                },
                entryY: 30,
                stopY: 46,
                targetY: 10,
                candles: [
                    { o: 78, c: 52, h: 80, l: 49, v: 65 },
                    { o: 52, c: 31, h: 55, l: 29, v: 78, tag: t.support, tagPos: 'bottom', tagColor: '#10b981' },
                    { o: 31, c: 64, h: 67, l: 30, v: 60 },
                    { o: 64, c: 31, h: 65, l: 29, v: 68 },
                    { o: 31, c: 52, h: 54, l: 30, v: 52, tag: 'Lower High', tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 52, c: 31, h: 53, l: 29, v: 58 },
                    { o: 31, c: 42, h: 44, l: 30, v: 44 },
                    { o: 42, c: 30, h: 43, l: 29, v: 62 },
                    { o: 30, c: 16, h: 32, l: 14, v: 95, tag: t.breakout, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 16, c: 9, h: 18, l: 7, v: 84 }
                ]
            };

        case 'CHART_WEDGE_BULL':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'ПРУЖИНА РОЗВОРОТУ · БИЧАЧИЙ СПАДНИЙ КЛИН',
                    en: 'BULLISH REVERSAL · FALLING WEDGE',
                    pl: 'FORMACJA ODWRÓCENIA · KLIN ZNIŻKUJĄCY (BYCZY)',
                    ru: 'ПРУЖИНА РАЗВОРОТА · БЫЧИЙ ПАДАЮЩИЙ КЛИН'
                },
                timeframe: '1H – 1D',
                rr: '1 : 3.0',
                winRate: '76%',
                summary: {
                    uk: 'Ціна знижується між двома збіжними лініями тренду. Амплітуда падіння стискається, як пружина: продавці втрачають силу, після чого відбувається різкий вихід угору.',
                    en: 'Price drifts lower inside two converging downward trendlines. Selling momentum compresses like a spring before an explosive upside breakout.',
                    pl: 'Cena porusza się w dół pomiędzy dwiema zbiegającymi się liniami trendu. Impet spadków wygasa, co prowadzi do silnego wybicia w górę.',
                    ru: 'Цена снижается внутри двух сужающихся линий. Давление продавцов сжимается как пружина, после чего следует резкий импульсный выход вверх.'
                },
                entryRule: {
                    uk: 'Лонг при пробої верхньої похилої лінії опору клину',
                    en: 'Long on breakout above the upper descending wedge trendline',
                    pl: 'Long po wybiciu górnej linii oporu klina',
                    ru: 'Лонг при пробое верхней наклонной линии сопротивления клина'
                },
                stopRule: {
                    uk: 'Під останнім локальним мінімумом клину',
                    en: 'Below the final swing low of the wedge apex',
                    pl: 'Poniżej ostatniego minimum wewnątrz klina',
                    ru: 'Под последним локальным минимумом клина'
                },
                targetRule: {
                    uk: 'Повернення до вершини початку формування клину',
                    en: 'Top origin of the wedge formation',
                    pl: 'Powrót do szczytu rozpoczynającego formację klina',
                    ru: 'Возврат к верхней точке начала формирования клина'
                },
                entryY: 46,
                stopY: 24,
                targetY: 86,
                candles: [
                    { o: 82, c: 54, h: 85, l: 51, v: 75 },
                    { o: 54, c: 72, h: 75, l: 52, v: 62 },
                    { o: 72, c: 42, h: 73, l: 39, v: 68 },
                    { o: 42, c: 58, h: 61, l: 40, v: 54 },
                    { o: 58, c: 33, h: 59, l: 30, v: 50 },
                    { o: 33, c: 46, h: 48, l: 32, v: 42 },
                    { o: 46, c: 28, h: 47, l: 25, v: 38, tag: 'Compression', tagPos: 'bottom', tagColor: '#22d3ee' },
                    { o: 28, c: 54, h: 57, l: 27, v: 92, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 54, c: 74, h: 77, l: 52, v: 88 },
                    { o: 74, c: 88, h: 91, l: 71, v: 82 }
                ]
            };

        case 'CHART_WEDGE_BEAR':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'ВИСНАЖЕННЯ РОСТУ · ВЕДМЕЖИЙ ВИСХІДНИЙ КЛИН',
                    en: 'BEARISH REVERSAL · RISING WEDGE',
                    pl: 'WYCZERPANIE WZROSTÓW · KLIN ZWYŻKUJĄCY (SPADKOWY)',
                    ru: 'ИСТОЩЕНИЕ РОСТА · МЕДВЕЖИЙ ВОСХОДЯЩИЙ КЛИН'
                },
                timeframe: '1H – 1D',
                rr: '1 : 2.8',
                winRate: '74%',
                summary: {
                    uk: 'Ціна повільно повзе вгору у звуженому каналі, але кожен новий максимум дається все важче на падаючих обсягах. Пробій нижньої межі клину викликає стрімкий обвал.',
                    en: 'Price grinds higher inside converging upward trendlines on fading volume. Once buyers exhaust, breaking the lower support line triggers a rapid sell-off.',
                    pl: 'Cena rośnie w zwężającym się kanale przy spadającym wolumenie. Przebicie dolnej linii wsparcia klina wywołuje gwałtowną wyprzedaż.',
                    ru: 'Цена медленно растет в сужающемся канале на падающих объемах. Пробой нижней границы клина запускает стремительный обвал.'
                },
                entryRule: {
                    uk: 'Шорт на закритті свічки під нижньою трендовою лінією клину',
                    en: 'Short on candle close below the lower rising wedge trendline',
                    pl: 'Short po zamknięciu świecy pod dolną linią klina',
                    ru: 'Шорт на закрытии свечи под нижней линией поддержки клина'
                },
                stopRule: {
                    uk: 'Над останнім локальним піком клину',
                    en: 'Above the final peak of the rising wedge',
                    pl: 'Powyżej ostatniego szczytu klina',
                    ru: 'Над последним локальным пиком восходящего клина'
                },
                targetRule: {
                    uk: 'Повернення до основи, звідки починався клин',
                    en: 'Base origin where the rising wedge started',
                    pl: 'Podstawa, od której zaczął tworzyć się klin',
                    ru: 'Возврат к основанию, откуда начинался восходящий клин'
                },
                entryY: 56,
                stopY: 78,
                targetY: 16,
                candles: [
                    { o: 20, c: 46, h: 49, l: 18, v: 75 },
                    { o: 46, c: 32, h: 48, l: 30, v: 60 },
                    { o: 32, c: 58, h: 61, l: 31, v: 66 },
                    { o: 58, c: 44, h: 60, l: 42, v: 52 },
                    { o: 44, c: 68, h: 71, l: 43, v: 46 },
                    { o: 68, c: 56, h: 69, l: 54, v: 40 },
                    { o: 56, c: 74, h: 77, l: 55, v: 34, tag: 'Exhaustion', tagPos: 'top', tagColor: '#f59e0b' },
                    { o: 74, c: 46, h: 75, l: 43, v: 95, tag: t.breakout, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 46, c: 28, h: 48, l: 25, v: 88 },
                    { o: 28, c: 15, h: 30, l: 12, v: 82 }
                ]
            };

        case 'CHART_SMC':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'SMART MONEY (SMC) · ЗНЯТТЯ ЛІКВІДНОСТІ (SWEEP) & BOS',
                    en: 'SMART MONEY (SMC) · LIQUIDITY SWEEP & BOS',
                    pl: 'SMART MONEY (SMC) · ZBIERANIE PŁYNNOŚCI (SWEEP) & BOS',
                    ru: 'SMART MONEY (SMC) · СНЯТИЕ ЛИКВИДНОСТИ (SWEEP) & BOS'
                },
                timeframe: '15M – 4H',
                rr: '1 : 4.0',
                winRate: '83%',
                summary: {
                    uk: 'Маркет-мейкер навмисно пробиває очевидний рівень підтримки, збираючи стоп-лосси роздрібних трейдерів (Liquidity Sweep $$$), після чого різко викуповує актив зі зламом структури вгору (BOS).',
                    en: 'Institutional players engineers a false breakdown below equal lows to sweep retail stop-losses ($$$ Liquidity Pool), then aggressively reverses with a Break of Structure (BOS).',
                    pl: 'Instytucje celowo przebijają wsparcie, zbierając stop-lossy detalistów (Liquidity Sweep $$$), a następnie gwałtownie odwracają rynek łamiąc strukturę (BOS).',
                    ru: 'Крупный игрок намеренно пробивает поддержку, собирая стоп-лоссы толпы (Liquidity Sweep $$$), после чего резко выкупает актив со сломом структуры вверх (BOS).'
                },
                entryRule: {
                    uk: 'Лонг після підтвердження BOS на відкаті в зону попиту (OTE / OB)',
                    en: 'Long on pullback into the demand zone after BOS confirmation',
                    pl: 'Long na korekcie do strefy popytu po potwierdzeniu BOS',
                    ru: 'Лонг на откате в зону спроса после подтверждения слома BOS'
                },
                stopRule: {
                    uk: 'За кінчиком ґнота свічки, що зняла ліквідність (Sweep Low)',
                    en: 'Tightly below the Liquidity Sweep wick extreme',
                    pl: 'Tuż pod knotem świecy zbierającej płynność (Sweep Low)',
                    ru: 'За кончиком фитиля свечи, снявшей ликвидность (Sweep Low)'
                },
                targetRule: {
                    uk: 'Протилежний пул зовнішньої ліквідності (External High $$$)',
                    en: 'Opposing external buy-side liquidity pool (BSL $$$)',
                    pl: 'Przeciwna pula płynności powyżej szczytów (BSL $$$)',
                    ru: 'Противоположный пул внешней ликвидности за максимумами'
                },
                entryY: 36,
                stopY: 12,
                targetY: 90,
                candles: [
                    { o: 62, c: 34, h: 64, l: 31, v: 55 },
                    { o: 34, c: 56, h: 59, l: 31, v: 50 },
                    { o: 56, c: 33, h: 58, l: 30, v: 52, tag: 'Equal Lows $$$', tagPos: 'top', tagColor: '#f59e0b' },
                    { o: 33, c: 54, h: 57, l: 31, v: 48 },
                    { o: 54, c: 35, h: 55, l: 12, v: 98, tag: t.sweep, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 35, c: 68, h: 71, l: 33, v: 94, tag: t.bos, tagPos: 'top', tagColor: '#22d3ee' },
                    { o: 68, c: 48, h: 69, l: 45, v: 46 },
                    { o: 48, c: 36, h: 50, l: 34, v: 42, tag: t.entry, tagPos: 'bottom', tagColor: '#00f5a0' },
                    { o: 36, c: 72, h: 75, l: 35, v: 88 },
                    { o: 72, c: 91, h: 94, l: 70, v: 92 }
                ]
            };

        case 'CHART_OB':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'ІНСТИТУЦІЙНА ЗОНА · ОРДЕР БЛОК (ORDER BLOCK)',
                    en: 'INSTITUTIONAL ZONE · BULLISH ORDER BLOCK (OB)',
                    pl: 'STREFA INSTYTUCJONALNA · ORDER BLOCK (OB)',
                    ru: 'ИНСТИТУЦИОНАЛЬНАЯ ЗОНА · ОРДЕР-БЛОК (OB)'
                },
                timeframe: '15M – 4H',
                rr: '1 : 3.8',
                winRate: '82%',
                summary: {
                    uk: 'Остання ведмежа свічка перед потужним бичачим імпульсом, який ламає структуру ринку. У цій зоні залишаються незакриті лімітні ордери фондів — при поверненні ціни відбувається снайперський відскок.',
                    en: 'The final bearish candle before an explosive bullish impulse that breaks structure. Unfilled institutional limit orders sit inside this block, acting as a launchpad on retest.',
                    pl: 'Ostatnia świeca spadkowa przed silnym impulsem wzrostowym łamiącym strukturę. Przy powrocie ceny w tę strefę następuje silna reakcja popytowa.',
                    ru: 'Последняя медвежья свеча перед мощным импульсом со сломом структуры. В этой зоне остаются лимитные заявки крупного игрока, дающие снайперский отскок на ретесте.'
                },
                entryRule: {
                    uk: 'Лімітний ордер від верхньої межі або середини (50%) Ордер Блоку',
                    en: 'Limit buy at the open or 50% equilibrium of the Bullish OB',
                    pl: 'Zlecenie Limit na górnej krawędzi lub 50% strefy OB',
                    ru: 'Лимитный вход от верхней границы или 50% зоны Ордер-Блока'
                },
                stopRule: {
                    uk: 'Короткий стоп одразу за нижньою тінню свічки Ордер Блоку',
                    en: 'Tight stop-loss just below the Order Block low wick',
                    pl: 'Krótki stop-loss tuż pod dolnym knotem świecy OB',
                    ru: 'Короткий стоп сразу за нижним фитилем свечи Ордер-Блока'
                },
                targetRule: {
                    uk: 'Оновлення попереднього максимуму імпульсу (Swing High)',
                    en: 'Previous impulse Swing High and external liquidity',
                    pl: 'Wybicie poprzedniego szczytu impulsu (Swing High)',
                    ru: 'Обновление предыдущего максимума импульса (Swing High)'
                },
                entryY: 30,
                stopY: 16,
                targetY: 90,
                candles: [
                    { o: 54, c: 36, h: 57, l: 34, v: 50 },
                    { o: 36, c: 20, h: 38, l: 17, v: 78, tag: 'BUY OB', tagPos: 'bottom', tagColor: '#00f0ff' },
                    { o: 20, c: 56, h: 59, l: 19, v: 95 },
                    { o: 56, c: 82, h: 85, l: 54, v: 92, tag: 'Impulse + BOS', tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 82, c: 64, h: 83, l: 61, v: 52 },
                    { o: 64, c: 46, h: 66, l: 43, v: 45 },
                    { o: 46, c: 28, h: 48, l: 25, v: 62, tag: 'OB Retest', tagPos: 'bottom', tagColor: '#00f5a0' },
                    { o: 28, c: 62, h: 65, l: 27, v: 88 },
                    { o: 62, c: 90, h: 94, l: 60, v: 94 }
                ]
            };

        case 'CHART_FVG':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'НЕЕФЕКТИВНІСТЬ ЦІНИ · FAIR VALUE GAP (FVG)',
                    en: 'PRICE IMBALANCE · FAIR VALUE GAP (FVG)',
                    pl: 'NIERÓWNOWAGA CENY · FAIR VALUE GAP (FVG)',
                    ru: 'ЦЕНОВОЙ ИМБАЛАНС · FAIR VALUE GAP (FVG)'
                },
                timeframe: '15M – 4H',
                rr: '1 : 3.2',
                winRate: '80%',
                summary: {
                    uk: 'Трисвічковий ціновий розрив, де максимум 1-ї свічки та мінімум 3-ї свічки не перетинаються. Ринок діє як магніт, повертаючись заповнити 50% цього вакууму (Consequent Encroachment) перед продовженням тренду.',
                    en: 'A 3-candle liquidity void where Candle 1 high and Candle 3 low do not overlap. Price acts like a magnet, retracing to rebalance 50% (CE) of the gap before resuming the trend.',
                    pl: 'Trzyświecowa luka płynności, w której szczyt 1. świecy i dołek 3. świecy nie nachodzą na siebie. Cena wraca do 50% luki przed dalszym wzrostem.',
                    ru: 'Трехсвечной разрыв ликвидности, где максимум 1-й свечи и минимум 3-й свечи не пересекаются. Цена возвращается к 50% зоны FVG перед продолжением роста.'
                },
                entryRule: {
                    uk: 'Вхід на рівні 50% заповнення зони FVG (рівень CE)',
                    en: 'Limit entry at 50% Consequent Encroachment (CE) of the FVG',
                    pl: 'Wejście na poziomie 50% wypełnienia luki FVG (CE)',
                    ru: 'Лимитный вход на уровне 50% заполнения имбаланса FVG'
                },
                stopRule: {
                    uk: 'Під нижньою межею зони FVG (або під свічкою №1)',
                    en: 'Below the bottom boundary of the FVG (Candle #1 low)',
                    pl: 'Poniżej dolnej granicy FVG (minimum świecy nr 1)',
                    ru: 'Под нижней границей FVG (или под минимумом свечи №1)'
                },
                targetRule: {
                    uk: 'Локальний максимум імпульсу та наступна зона ліквідності',
                    en: 'Impulse high and next external liquidity pool above',
                    pl: 'Szczyt impulsu oraz kolejna strefa płynności wyżej',
                    ru: 'Максимум импульса и следующий пул ликвидности сверху'
                },
                entryY: 56,
                stopY: 36,
                targetY: 92,
                candles: [
                    { o: 22, c: 38, h: 42, l: 19, v: 55, tag: 'Candle #1', tagPos: 'bottom' },
                    { o: 38, c: 76, h: 79, l: 37, v: 98, tag: 'FVG Impulse #2', tagPos: 'top', tagColor: '#c084fc' },
                    { o: 76, c: 86, h: 90, l: 70, v: 82, tag: 'Candle #3', tagPos: 'top' },
                    { o: 86, c: 70, h: 87, l: 67, v: 50 },
                    { o: 70, c: 56, h: 72, l: 54, v: 46, tag: '50% FVG Fill', tagPos: 'bottom', tagColor: '#00f5a0' },
                    { o: 56, c: 74, h: 77, l: 55, v: 84 },
                    { o: 74, c: 92, h: 95, l: 72, v: 90 }
                ]
            };

        case 'CANDLE_HAMMER':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'СВІЧКОВИЙ ПАТЕРН · БИЧАЧИЙ МОЛОТ (ПІН-БАР)',
                    en: 'CANDLESTICK REVERSAL · BULLISH HAMMER (PIN BAR)',
                    pl: 'FORMACJA ŚWIECOWA · MŁOT BYCZY (PIN BAR)',
                    ru: 'СВЕЧНОЙ ПАТТЕРН · БЫЧИЙ МОЛОТ (ПИН-БАР)'
                },
                timeframe: '15M – 1D',
                rr: '1 : 3.0',
                winRate: '78%',
                summary: {
                    uk: 'Свічка з компактним тілом у верхній частині та довгим нижнім ґнотом (мінімум у 2.5 рази довшим за тіло). Означає, що продавці тиснули вниз, але покупці повністю викупили пролив до закриття свічки.',
                    en: 'A reversal candle with a compact upper body and a long lower rejection wick (at least 2.5x body height). Shows sellers tried to push below support, but buyers aggressively bought the dip.',
                    pl: 'Świeca z małym korpusem u góry i długim dolnym knotem (min. 2.5x długości korpusu). Pokazuje agresywne odrzucenie niższych cen przez kupujących na wsparciu.',
                    ru: 'Свеча с компактным телом вверху и длинной нижней тенью (в 2.5+ раза длиннее тела). Показывает, что покупатели агрессивно выкупили все давление продавцов от уровня поддержки.'
                },
                entryRule: {
                    uk: 'Лонг на пробої максимуму Молота або на 50% відкаті його тіні',
                    en: 'Long on break above Hammer high or at 50% wick retracement',
                    pl: 'Long po wybiciu maksimum Młota lub na 50% zniesienia knota',
                    ru: 'Лонг на пробое максимума Молота или на 50% откате его тени'
                },
                stopRule: {
                    uk: 'На 2–3 тики нижче кінчика довгого ґнота Молота',
                    en: 'Just below the lowest tip of the Hammer tail wick',
                    pl: 'Tuż poniżej dolnego końca długiego knota Młota',
                    ru: 'Чуть ниже кончика длинного нижнего фитиля Молота'
                },
                targetRule: {
                    uk: 'Найближчий ключовий рівень опору (мінімум 1:2.5 – 1:3 R:R)',
                    en: 'Next major overhead resistance zone (minimum 1:3 R:R)',
                    pl: 'Najbliższa strefa oporu (minimum 1:3 Risk/Reward)',
                    ru: 'Ближайший ключевой уровень сопротивления (минимум 1:3 R:R)'
                },
                entryY: 42,
                stopY: 10,
                targetY: 88,
                candles: [
                    { o: 78, c: 60, h: 81, l: 57, v: 55 },
                    { o: 60, c: 44, h: 63, l: 41, v: 62 },
                    { o: 44, c: 32, h: 46, l: 29, v: 68 },
                    { o: 32, c: 39, h: 41, l: 10, v: 98, tag: t.hammer_tag, tagPos: 'bottom', tagColor: '#00f5a0' },
                    { o: 39, c: 58, h: 61, l: 37, v: 85 },
                    { o: 58, c: 74, h: 77, l: 55, v: 82 },
                    { o: 74, c: 88, h: 92, l: 71, v: 88 }
                ]
            };

        case 'CANDLE_ENGULFING':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'СВІЧКОВИЙ РОЗВОРОТ · БИЧАЧЕ ПОГЛИНАННЯ',
                    en: 'CANDLESTICK REVERSAL · BULLISH ENGULFING',
                    pl: 'ODWRÓCENIE ŚWIECOWE · OBJĘCIE BYCZE',
                    ru: 'СВЕЧНОЙ РАЗВОРОТ · БЫЧЬЕ ПОГЛОЩЕНИЕ'
                },
                timeframe: '1H – 1D',
                rr: '1 : 2.8',
                winRate: '77%',
                summary: {
                    uk: 'Двосвічкова модель на рівні підтримки: повнотіла зелена свічка повністю перекриває (поглинає) тіло попередньої червоної свічки, сигналізуючи про повне перехоплення ініціативи покупцями.',
                    en: 'Two-candle reversal at support: a full-bodied bullish candle completely engulfs the previous bearish candle body, confirming a decisive shift in momentum to buyers.',
                    pl: 'Dwuswiecowa formacja na wsparciu: duża zielona świeca całkowicie pokrywa korpus poprzedniej czerwonej świecy, potwierdzając przejęcie kontroli przez popyt.',
                    ru: 'Двухсвечная модель на поддержке: полнотелая зеленая свеча полностью перекрывает (поглощает) тело предыдущей красной свечи, подтверждая перехват инициативы покупателями.'
                },
                entryRule: {
                    uk: 'Лонг одразу після закриття свічки поглинання',
                    en: 'Long on close of the Bullish Engulfing candle',
                    pl: 'Long po zamknięciu świecy obejmującej',
                    ru: 'Лонг сразу после закрытия свечи поглощения'
                },
                stopRule: {
                    uk: 'Під мінімумом двосвічкової формації поглинання',
                    en: 'Below the lowest wick of the two-candle pattern',
                    pl: 'Poniżej najniższego punktu formacji dwóch świec',
                    ru: 'Под минимумом двухсвечной формации поглощения'
                },
                targetRule: {
                    uk: 'Рух до наступної зони опору з R:R не менше 1:2.5',
                    en: 'Target overhead supply zone with at least 1:2.5 R:R',
                    pl: 'Ruch do kolejnej strefy oporu z R:R min. 1:2.5',
                    ru: 'Движение к следующей зоне сопротивления с R:R от 1:2.5'
                },
                entryY: 50,
                stopY: 18,
                targetY: 88,
                candles: [
                    { o: 76, c: 58, h: 79, l: 55, v: 52 },
                    { o: 58, c: 40, h: 60, l: 38, v: 58 },
                    { o: 40, c: 24, h: 42, l: 21, v: 64 },
                    { o: 22, c: 50, h: 53, l: 18, v: 98, tag: t.engulf_tag, tagPos: 'bottom', tagColor: '#00f5a0' },
                    { o: 50, c: 68, h: 71, l: 48, v: 86 },
                    { o: 68, c: 88, h: 92, l: 65, v: 90 }
                ]
            };

        case 'CANDLE_MORNING_STAR':
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: '3-СВІЧКОВИЙ РОЗВОРОТ · РАНКОВА ЗІРКА',
                    en: '3-CANDLE REVERSAL · MORNING STAR',
                    pl: 'ODWRÓCENIE 3-ŚWIECOWE · GWIAZDA PORANNA',
                    ru: '3-СВЕЧНОЙ РАЗВОРОТ · УТРЕННЯЯ ЗВЕЗДА'
                },
                timeframe: '1H – 1D',
                rr: '1 : 3.1',
                winRate: '79%',
                summary: {
                    uk: 'Модель із 3 свічок на дні ринку: 1) сильна червона свічка падіння, 2) маленька свічка паузи/нерішучості на дні, 3) потужна зелена свічка, що закривається вище середини першої свічки.',
                    en: 'Three-candle bottom reversal: 1) tall bearish candle, 2) small indecision star candle at support, 3) strong bullish candle closing above the midpoint of candle #1.',
                    pl: 'Formacja 3 świec na dnie: 1) duża świeca spadkowa, 2) mała świeca niezdecydowania, 3) silna świeca wzrostowa zamykająca się powyżej połowy pierwszej świecy.',
                    ru: 'Модель из 3 свечей на дне: 1) сильная красная свеча, 2) малая свеча паузы на поддержке, 3) мощная зеленая свеча, закрывающаяся выше середины первой.'
                },
                entryRule: {
                    uk: 'Лонг на закритті 3-ї зеленої свічки підтвердження',
                    en: 'Long on close of the 3rd bullish confirmation candle',
                    pl: 'Long po zamknięciu 3. zielonej świecy potwierdzającej',
                    ru: 'Лонг на закрытии 3-й зеленой свечи подтверждения'
                },
                stopRule: {
                    uk: 'Під мінімумом центральної свічки «Зірки»',
                    en: 'Below the low wick of the central Star candle',
                    pl: 'Poniżej minimum środkowej świecy Gwiazdy',
                    ru: 'Под минимумом центральной свечи «Звезды»'
                },
                targetRule: {
                    uk: 'Початок попереднього ведмежого імпульсу (R:R 1:3)',
                    en: 'Origin of the prior bearish leg (1:3 R:R)',
                    pl: 'Początek poprzedniej fali spadkowej (1:3 R:R)',
                    ru: 'Начало предыдущего медвежьего импульса (R:R 1:3)'
                },
                entryY: 54,
                stopY: 16,
                targetY: 90,
                candles: [
                    { o: 78, c: 58, h: 80, l: 55, v: 58 },
                    { o: 58, c: 26, h: 60, l: 24, v: 82 },
                    { o: 24, c: 22, h: 28, l: 16, v: 45, tag: t.mstar_tag, tagPos: 'bottom', tagColor: '#38bdf8' },
                    { o: 23, c: 54, h: 57, l: 21, v: 95, tag: t.breakout, tagPos: 'top', tagColor: '#00f5a0' },
                    { o: 54, c: 74, h: 77, l: 51, v: 86 },
                    { o: 74, c: 90, h: 93, l: 71, v: 88 }
                ]
            };

        case 'CANDLE_SHOOTING_STAR':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'РОЗВОРОТ НА ВЕРШИНІ · ПАДАЮЧА ЗІРКА',
                    en: 'BEARISH REJECTION · SHOOTING STAR',
                    pl: 'ODRZUCENIE SZCZYTU · SPADAJĄCA GWIAZDA',
                    ru: 'РАЗВОРОТ НА ВЕРШИНЕ · ПАДАЮЩАЯ ЗВЕЗДА'
                },
                timeframe: '15M – 1D',
                rr: '1 : 2.9',
                winRate: '76%',
                summary: {
                    uk: 'Дзеркальний антипод Молота на вершині ринку: маленьке тіло внизу та довгий верхній ґніт. Покупці намагалися пробити опір, але продавці жорстко відкинули ціну вниз.',
                    en: 'Bearish counterpart to the Hammer at market tops: small lower body with a long upper rejection wick showing buyers trapped above resistance as sellers slam price back down.',
                    pl: 'Odwrotność Młota na szczycie rynku: mały korpus u dołu i długi górny knot pokazujący silne odrzucenie wzrostów przez sprzedających.',
                    ru: 'Зеркальный антипод Молота на вершине: маленькое тело внизу и длинная верхняя тень. Покупатели попали в ловушку на сопротивлении, а продавцы отбросили цену вниз.'
                },
                entryRule: {
                    uk: 'Шорт при пробої мінімуму свічки «Падаюча Зірка»',
                    en: 'Short on break below the Shooting Star candle low',
                    pl: 'Short po przebiciu minimum świecy Spadającej Gwiazdy',
                    ru: 'Шорт при пробое минимума свечи «Падающая Звезда»'
                },
                stopRule: {
                    uk: 'Над верхнім кінчиком довгого ґнота Падаючої Зірки',
                    en: 'Above the upper tip of the Shooting Star wick',
                    pl: 'Powyżej górnego knota Spadającej Gwiazdy',
                    ru: 'Над верхним кончиком фитиля Падающей Звезды'
                },
                targetRule: {
                    uk: 'Найближча зона підтримки внизу (R:R 1:2.5 – 1:3)',
                    en: 'Nearest structural support zone below (1:3 R:R)',
                    pl: 'Najbliższa strefa wsparcia poniżej (1:3 R:R)',
                    ru: 'Ближайшая зона поддержки внизу (R:R 1:2.5 – 1:3)'
                },
                entryY: 62,
                stopY: 94,
                targetY: 16,
                candles: [
                    { o: 24, c: 44, h: 47, l: 21, v: 58 },
                    { o: 44, c: 66, h: 69, l: 42, v: 72 },
                    { o: 66, c: 63, h: 94, l: 61, v: 98, tag: t.sstar_tag, tagPos: 'top', tagColor: '#f43f5e' },
                    { o: 63, c: 42, h: 65, l: 39, v: 88 },
                    { o: 42, c: 26, h: 45, l: 23, v: 82 },
                    { o: 26, c: 15, h: 28, l: 12, v: 78 }
                ]
            };

        case 'CANDLE_DOJI':
            return {
                bias: 'BEARISH',
                badgeText: {
                    uk: 'СВІЧКА РІВНОВАГИ · ДОДЖІ НА ВЕРШИНІ (DOJI)',
                    en: 'EQUILIBRIUM CANDLE · DOJI INDECISION REVERSAL',
                    pl: 'ŚWIECA RÓWNOWAGI · DOJI NA SZCZYCIE',
                    ru: 'СВЕЧА РАВНОВЕСИЯ · ДОДЖИ НА ВЕРШИНЕ (DOJI)'
                },
                timeframe: '1H – 1D',
                rr: '1 : 2.5',
                winRate: '72%',
                summary: {
                    uk: 'У свічки Доджі ціна відкриття дорівнює ціні закриття (хрестоподібна форма). Поява Доджі після тривалого росту на опорі свідчить, що покупці більше не здатні штовхати ринок вище.',
                    en: 'A Doji forms when Open and Close prices are virtually identical (cross shape). Appearing at resistance after a rally, it signals buyer exhaustion ahead of a reversal candle.',
                    pl: 'Świeca Doji powstaje, gdy cena otwarcia i zamknięcia są niemal równe. Na oporze po silnych wzrostach sygnalizuje wyczerpanie kupujących.',
                    ru: 'У свечи Доджи цены открытия и закрытия практически совпадают. Появление Доджи на сопротивлении после роста говорит об истощении покупателей.'
                },
                entryRule: {
                    uk: 'Вхід лише після закриття наступної підтверджуючої свічки',
                    en: 'Enter only after the next candle confirms breakdown below Doji low',
                    pl: 'Wejście dopiero po zamknięciu kolejnej świecy potwierdzającej',
                    ru: 'Вход только после закрытия следующей подтверждающей свечи'
                },
                stopRule: {
                    uk: 'За верхньою тінню свічки Доджі',
                    en: 'Above the upper shadow extreme of the Doji candle',
                    pl: 'Powyżej górnego cienia świecy Doji',
                    ru: 'За верхней тенью свечи Доджи'
                },
                targetRule: {
                    uk: 'Повернення до попереднього рівня підтримки',
                    en: 'Retracement back to prior structural support',
                    pl: 'Powrót do poprzedniego poziomu wsparcia',
                    ru: 'Возврат к предыдущему уровню структурной поддержки'
                },
                entryY: 60,
                stopY: 88,
                targetY: 20,
                candles: [
                    { o: 26, c: 46, h: 49, l: 23, v: 58 },
                    { o: 46, c: 68, h: 71, l: 44, v: 72 },
                    { o: 68, c: 76, h: 79, l: 65, v: 64 },
                    { o: 76, c: 76.5, h: 88, l: 64, v: 90, tag: t.doji_tag, tagPos: 'top', tagColor: '#38bdf8' },
                    { o: 76, c: 52, h: 78, l: 49, v: 94, tag: t.breakout, tagPos: 'bottom', tagColor: '#ef4444' },
                    { o: 52, c: 34, h: 55, l: 31, v: 82 },
                    { o: 34, c: 20, h: 36, l: 17, v: 78 }
                ]
            };

        default:
            return {
                bias: 'BULLISH',
                badgeText: {
                    uk: 'РИНКОВА МОДЕЛЬ · ТЕХНІЧНИЙ СЕТАП',
                    en: 'MARKET STRUCTURE · TECHNICAL SETUP',
                    pl: 'STRUKTURA RYNKU · SETUP TECHNICZNY',
                    ru: 'РЫНОЧНАЯ МОДЕЛЬ · ТЕХНИЧЕСКИЙ СЕТАП'
                },
                timeframe: '1H – 4H',
                rr: '1 : 3.0',
                winRate: '78%',
                summary: {
                    uk: 'Структурна модель попиту та пропозиції з чітко визначеними рівнями входу, стоп-лоссу та фіксації прибутку.',
                    en: 'Structural supply and demand model with clearly defined entry, stop-loss, and take-profit parameters.',
                    pl: 'Strukturalny model popytu i podaży z jasno określonymi poziomami wejścia, stop-loss i take-profit.',
                    ru: 'Структурная модель спроса и предложения с четко определенными уровнями входа, стоп-лосса и тейк-профита.'
                },
                entryRule: {
                    uk: 'Після закриття підтверджуючої свічки за ключовим рівнем',
                    en: 'On confirmed candle close beyond the trigger level',
                    pl: 'Po zamknięciu świecy potwierdzającej wybicie poziomu',
                    ru: 'После закрытия подтверждающей свечи за ключевым уровнем'
                },
                stopRule: {
                    uk: 'За локальним екстремумом структури (1% ризику)',
                    en: 'Beyond local structural swing extreme (1% risk)',
                    pl: 'Za lokalnym ekstremum struktury (1% ryzyka)',
                    ru: 'За локальным экстремумом структуры (1% риска)'
                },
                targetRule: {
                    uk: 'Фіксація частинами на рівнях R:R 1:2 та 1:3',
                    en: 'Scale out at 1:2 and 1:3 Risk-to-Reward targets',
                    pl: 'Realizacja zysku w częściach przy R:R 1:2 oraz 1:3',
                    ru: 'Фиксация частями на уровнях R:R 1:2 и 1:3'
                },
                entryY: 50,
                stopY: 25,
                targetY: 85,
                candles: [
                    { o: 25, c: 45, h: 48, l: 22, v: 55 },
                    { o: 45, c: 35, h: 47, l: 32, v: 45 },
                    { o: 35, c: 62, h: 65, l: 33, v: 82 },
                    { o: 62, c: 50, h: 64, l: 48, v: 50 },
                    { o: 50, c: 78, h: 82, l: 49, v: 92 },
                    { o: 78, c: 88, h: 92, l: 75, v: 86 }
                ]
            };
    }
}

export const ChartPattern: React.FC<{ type: VisualType }> = ({ type }) => {
    const { settings } = useStore();
    const rawLang = (settings?.language as string) || 'uk';
    const lang: 'uk' | 'en' | 'pl' | 'ru' =
        rawLang === 'ua' || rawLang === 'uk' ? 'uk' :
        rawLang === 'ru' ? 'ru' :
        rawLang === 'pl' ? 'pl' : 'en';

    const t = UI_TEXT[lang] || UI_TEXT.uk;

    if (!type || type === 'NONE') return null;

    // Special Foundational Visual Diagrams (Bitcoin Halving, What is Trading, Order Types, Risk/Reward)
    if (
        type === 'CHART_BITCOIN_HALVING' ||
        type === 'CHART_TRADING_BASICS' ||
        type === 'CHART_ORDER_TYPES' ||
        type === 'CHART_RISK_REWARD'
    ) {
        return <FoundationalDiagram type={type} lang={lang} />;
    }

    const spec = getPatternSpec(type, t);
    const isBullish = spec.bias === 'BULLISH';
    const candles = spec.candles;

    // Coordinate mapping inside 360x185 SVG canvas:
    // Price area: x in [24..282], y in [18..148] (where price 100 -> y=18, price 0 -> y=148)
    // Right axis labels area: x in [286..356]
    // Volume bars area: y in [154..178]
    const mapY = (p: number) => Math.round((148 - (Math.max(0, Math.min(100, p)) / 100) * 130) * 10) / 10;
    const mapX = (idx: number) => {
        const count = Math.max(candles.length - 1, 1);
        return Math.round((30 + (idx / count) * 238) * 10) / 10;
    };

    const yEntry = mapY(spec.entryY);
    const yStop = mapY(spec.stopY);
    const yTarget = mapY(spec.targetY);

    const pricePolyline = candles.map((c, idx) => `${mapX(idx)},${mapY(c.c)}`).join(' ');

    return (
        <div className="w-full bg-[#060b16] rounded-2xl border border-white/15 overflow-hidden flex flex-col shadow-xl">
            {/* Top Pattern Header Bar */}
            <div className="px-3.5 py-2.5 bg-[#0a1224] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black font-orbitron tracking-wider border ${
                        isBullish
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/35'
                    }`}>
                        {spec.badgeText[lang]}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-[9px] font-mono">
                    <span className="text-slate-400">{t.tf_label}: <strong className="text-white">{spec.timeframe}</strong></span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">R:R <strong className="text-brand-cyan">{spec.rr}</strong></span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">{t.win_label}: <strong className="text-emerald-400">{spec.winRate}</strong></span>
                </div>
            </div>

            {/* Interactive SVG Chart Viewport */}
            <div className="relative w-full bg-[#050914] px-2 py-2">
                <svg
                    viewBox="0 0 360 184"
                    className="w-full h-52 sm:h-60 select-none overflow-visible"
                    role="img"
                    aria-label={spec.badgeText[lang]}
                >
                    <defs>
                        <linearGradient id={`profitGrad-${type}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.03" />
                        </linearGradient>
                        <linearGradient id={`riskGrad-${type}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.04" />
                        </linearGradient>
                    </defs>

                    {/* Background Precision Grid */}
                    {[28, 58, 88, 118, 148].map((gy) => (
                        <line key={gy} x1="16" y1={gy} x2="284" y2={gy} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    ))}
                    {[30, 88, 146, 204, 262].map((gx) => (
                        <line key={gx} x1={gx} y1="14" x2={gx} y2="150" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                    ))}

                    {/* Shaded Profit & Risk Zones on Right Half of Chart */}
                    <rect
                        x="175"
                        y={Math.min(yEntry, yTarget)}
                        width="109"
                        height={Math.abs(yTarget - yEntry)}
                        fill={`url(#profitGrad-${type})`}
                    />
                    <rect
                        x="175"
                        y={Math.min(yEntry, yStop)}
                        width="109"
                        height={Math.abs(yStop - yEntry)}
                        fill={`url(#riskGrad-${type})`}
                    />

                    {/* Pattern-Specific Structural Overlays (All real calculated numeric coordinates!) */}
                    {type === 'CHART_HEAD_SHOULDERS' && (
                        <g>
                            <line x1="24" y1={mapY(36)} x2="276" y2={mapY(36)} stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="4 3" />
                            <text x="95" y={mapY(36) + 11} fill="#22d3ee" fontSize="7.5" fontWeight="bold" className="font-mono">{t.neckline}</text>
                        </g>
                    )}

                    {type === 'CHART_DOUBLE_TOP' && (
                        <g>
                            <rect x="24" y={mapY(88)} width="230" height="8" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="0.8" rx="2" />
                            <text x="135" y={mapY(88) - 3} fill="#fb7185" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">{t.resistance}</text>
                            <line x1="24" y1={mapY(44)} x2="276" y2={mapY(44)} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" />
                            <text x="115" y={mapY(44) + 11} fill="#38bdf8" fontSize="7.5" fontWeight="bold" className="font-mono">{t.neckline}</text>
                        </g>
                    )}

                    {type === 'CHART_DOUBLE_BOTTOM' && (
                        <g>
                            <rect x="24" y={mapY(22)} width="230" height="8" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="0.8" rx="2" />
                            <text x="135" y={mapY(22) + 16} fill="#34d399" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">{t.support}</text>
                            <line x1="24" y1={mapY(56)} x2="276" y2={mapY(56)} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 3" />
                            <text x="115" y={mapY(56) - 4} fill="#38bdf8" fontSize="7.5" fontWeight="bold" className="font-mono">{t.neckline}</text>
                        </g>
                    )}

                    {type === 'CHART_BULL_FLAG' && (
                        <g>
                            <line x1={mapX(2)} y1={mapY(80)} x2={mapX(7)} y2={mapY(64)} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 2" />
                            <line x1={mapX(3)} y1={mapY(63)} x2={mapX(7)} y2={mapY(50)} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 2" />
                        </g>
                    )}

                    {type === 'CHART_CUP_HANDLE' && (
                        <g>
                            <line x1="24" y1={mapY(70)} x2="276" y2={mapY(70)} stroke="#22d3ee" strokeWidth="1.3" strokeDasharray="4 3" />
                            <path
                                d={`M ${mapX(0)} ${mapY(68)} Q ${mapX(3)} ${mapY(4)} ${mapX(6)} ${mapY(69)}`}
                                fill="none"
                                stroke="#22d3ee"
                                strokeWidth="1.5"
                                strokeDasharray="3 2"
                            />
                            <line x1={mapX(6)} y1={mapY(70)} x2={mapX(8)} y2={mapY(61)} stroke="#f59e0b" strokeWidth="1.2" />
                            <line x1={mapX(6)} y1={mapY(60)} x2={mapX(8)} y2={mapY(53)} stroke="#f59e0b" strokeWidth="1.2" />
                        </g>
                    )}

                    {type === 'CHART_ASC_TRIANGLE' && (
                        <g>
                            <line x1={mapX(1)} y1={mapY(72)} x2={mapX(8)} y2={mapY(72)} stroke="#f43f5e" strokeWidth="1.6" strokeDasharray="4 2" />
                            <line x1={mapX(0)} y1={mapY(22)} x2={mapX(7)} y2={mapY(64)} stroke="#10b981" strokeWidth="1.6" strokeDasharray="4 2" />
                        </g>
                    )}

                    {type === 'CHART_DESC_TRIANGLE' && (
                        <g>
                            <line x1={mapX(1)} y1={mapY(30)} x2={mapX(8)} y2={mapY(30)} stroke="#10b981" strokeWidth="1.6" strokeDasharray="4 2" />
                            <line x1={mapX(0)} y1={mapY(78)} x2={mapX(7)} y2={mapY(36)} stroke="#f43f5e" strokeWidth="1.6" strokeDasharray="4 2" />
                        </g>
                    )}

                    {type === 'CHART_WEDGE_BULL' && (
                        <g>
                            <line x1={mapX(0)} y1={mapY(84)} x2={mapX(6)} y2={mapY(44)} stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" />
                            <line x1={mapX(0)} y1={mapY(52)} x2={mapX(6)} y2={mapY(25)} stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 2" />
                        </g>
                    )}

                    {type === 'CHART_WEDGE_BEAR' && (
                        <g>
                            <line x1={mapX(0)} y1={mapY(48)} x2={mapX(6)} y2={mapY(77)} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 2" />
                            <line x1={mapX(1)} y1={mapY(30)} x2={mapX(6)} y2={mapY(56)} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 2" />
                        </g>
                    )}

                    {type === 'CHART_SMC' && (
                        <g>
                            <line x1="24" y1={mapY(31)} x2={mapX(5)} y2={mapY(31)} stroke="#f59e0b" strokeWidth="1.3" strokeDasharray="3 2" />
                            <line x1={mapX(1)} y1={mapY(58)} x2={mapX(6)} y2={mapY(58)} stroke="#22d3ee" strokeWidth="1.3" strokeDasharray="3 2" />
                        </g>
                    )}

                    {type === 'CHART_OB' && (
                        <g>
                            <rect
                                x={mapX(1) - 10}
                                y={mapY(36)}
                                width={mapX(7) - mapX(1) + 20}
                                height={mapY(17) - mapY(36)}
                                fill="rgba(0, 240, 255, 0.14)"
                                stroke="#00f0ff"
                                strokeWidth="1"
                                strokeDasharray="3 2"
                                rx="3"
                            />
                            <text x={mapX(4)} y={mapY(27)} fill="#00f0ff" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">
                                {t.ob_zone}
                            </text>
                        </g>
                    )}

                    {type === 'CHART_FVG' && (
                        <g>
                            <rect
                                x={mapX(0)}
                                y={mapY(70)}
                                width={mapX(5) - mapX(0) + 14}
                                height={mapY(42) - mapY(70)}
                                fill="rgba(192, 132, 252, 0.15)"
                                stroke="#c084fc"
                                strokeWidth="1"
                                strokeDasharray="3 2"
                                rx="3"
                            />
                            <line
                                x1={mapX(0)}
                                y1={mapY(56)}
                                x2={mapX(5) + 14}
                                y2={mapY(56)}
                                stroke="#e879f9"
                                strokeWidth="1"
                                strokeDasharray="2 2"
                            />
                            <text x={mapX(2) + 18} y={mapY(58)} fill="#e879f9" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">
                                {t.fvg_zone}
                            </text>
                        </g>
                    )}

                    {/* Subtle Close-Price Trajectory Line */}
                    <polyline
                        fill="none"
                        stroke="rgba(255,255,255,0.16)"
                        strokeWidth="1.2"
                        points={pricePolyline}
                    />

                    {/* Entry, Stop-Loss, Take-Profit Horizontal Level Lines & Right Axis Tags */}
                    {/* TARGET (TP) */}
                    <line x1="175" y1={yTarget} x2="284" y2={yTarget} stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 2" />
                    <rect x="286" y={yTarget - 7} width="70" height="14" rx="3.5" fill="rgba(16,185,129,0.2)" stroke="#10b981" strokeWidth="0.9" />
                    <text x="321" y={yTarget + 2.5} fill="#34d399" fontSize="7.2" fontWeight="bold" textAnchor="middle" className="font-mono">
                        🎯 {t.target}
                    </text>

                    {/* ENTRY */}
                    <line x1="150" y1={yEntry} x2="284" y2={yEntry} stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
                    <rect x="286" y={yEntry - 7} width="70" height="14" rx="3.5" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" strokeWidth="0.9" />
                    <text x="321" y={yEntry + 2.5} fill="#7dd3fc" fontSize="7.2" fontWeight="bold" textAnchor="middle" className="font-mono">
                        ⚡ {t.entry}
                    </text>

                    {/* STOP LOSS (SL) */}
                    <line x1="175" y1={yStop} x2="284" y2={yStop} stroke="#f43f5e" strokeWidth="1.2" strokeDasharray="3 2" />
                    <rect x="286" y={yStop - 7} width="70" height="14" rx="3.5" fill="rgba(244,63,94,0.2)" stroke="#f43f5e" strokeWidth="0.9" />
                    <text x="321" y={yStop + 2.5} fill="#fda4af" fontSize="7.2" fontWeight="bold" textAnchor="middle" className="font-mono">
                        🛡️ {t.stop}
                    </text>

                    {/* Candlesticks & Volume Histogram */}
                    {candles.map((c, idx) => {
                        const x = mapX(idx);
                        const isUp = c.c >= c.o;
                        const color = isUp ? '#00f5a0' : '#ff4a7d';
                        const yHigh = mapY(c.h);
                        const yLow = mapY(c.l);
                        const yOpen = mapY(c.o);
                        const yClose = mapY(c.c);
                        const bodyTop = Math.min(yOpen, yClose);
                        const bodyH = Math.max(Math.abs(yClose - yOpen), 3);
                        const volH = ((c.v || 50) / 100) * 20;

                        return (
                            <g key={idx}>
                                {/* Volume bar at bottom */}
                                <rect
                                    x={x - 4}
                                    y={178 - volH}
                                    width="8"
                                    height={volH}
                                    rx="1.5"
                                    fill={color}
                                    fillOpacity="0.28"
                                />

                                {/* Candle Wick */}
                                <line
                                    x1={x}
                                    y1={yHigh}
                                    x2={x}
                                    y2={yLow}
                                    stroke={color}
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                />

                                {/* Candle Real Body */}
                                <rect
                                    x={x - 5}
                                    y={bodyTop}
                                    width="10"
                                    height={bodyH}
                                    rx="1.8"
                                    fill={color}
                                    stroke={isUp ? '#10b981' : '#e11d48'}
                                    strokeWidth="0.6"
                                />

                                {/* Callout Tag if present */}
                                {c.tag && (
                                    <g>
                                        {(() => {
                                            const isTop = c.tagPos !== 'bottom';
                                            const tagY = isTop ? Math.max(4, yHigh - 18) : Math.min(138, yLow + 6);
                                            const tagW = Math.max(54, c.tag.length * 4.5 + 10);
                                            const clampedX = Math.max(6 + tagW / 2, Math.min(278 - tagW / 2, x));
                                            const strokeCol = c.tagColor || '#38bdf8';
                                            return (
                                                <>
                                                    <rect
                                                        x={clampedX - tagW / 2}
                                                        y={tagY}
                                                        width={tagW}
                                                        height="13"
                                                        rx="3.5"
                                                        fill="rgba(5, 11, 24, 0.94)"
                                                        stroke={strokeCol}
                                                        strokeWidth="0.9"
                                                    />
                                                    <text
                                                        x={clampedX}
                                                        y={tagY + 9}
                                                        fill={strokeCol}
                                                        fontSize="7"
                                                        fontWeight="bold"
                                                        textAnchor="middle"
                                                        className="font-mono"
                                                    >
                                                        {c.tag}
                                                    </text>
                                                </>
                                            );
                                        })()}
                                    </g>
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>

            {/* Pattern Summary & 3-Step Execution Plan */}
            <div className="bg-[#0a1020] border-t border-white/10 p-3.5 space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {spec.summary[lang]}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl bg-sky-500/10 border border-sky-500/25 p-2.5">
                        <span className="text-[9px] font-mono font-bold text-sky-400 uppercase block mb-0.5">
                            ⚡ {t.entry_rule}
                        </span>
                        <span className="text-[11px] text-slate-200 font-sans leading-snug block">
                            {spec.entryRule[lang]}
                        </span>
                    </div>
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-2.5">
                        <span className="text-[9px] font-mono font-bold text-rose-400 uppercase block mb-0.5">
                            🛡️ {t.stop_rule}
                        </span>
                        <span className="text-[11px] text-slate-200 font-sans leading-snug block">
                            {spec.stopRule[lang]}
                        </span>
                    </div>
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-2.5">
                        <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase block mb-0.5">
                            🎯 {t.target_rule}
                        </span>
                        <span className="text-[11px] text-slate-200 font-sans leading-snug block">
                            {spec.targetRule[lang]}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FoundationalDiagram: React.FC<{ type: VisualType; lang: 'uk' | 'en' | 'pl' | 'ru' }> = ({ type, lang }) => {
    if (type === 'CHART_BITCOIN_HALVING') {
        const titles = {
            uk: 'ЕКОНОМІКА BITCOIN (BTC) · ЛІМІТ 21,000,000 ТА ЦИКЛИ ХАЛВІНГУ',
            en: 'BITCOIN (BTC) ECONOMICS · 21,000,000 HARD CAP & HALVING CYCLES',
            pl: 'EKONOMIA BITCOIN (BTC) · LIMIT 21,000,000 I CYKLE HALVINGU',
            ru: 'ЭКОНОМИКА BITCOIN (BTC) · ЛИМИТ 21,000,000 И ЦИКЛЫ ХАЛВИНГА'
        };
        const notes = {
            uk: 'Кожні 210,000 блоків (~4 роки) емісія нових BTC скорочується вдвічі: 50 → 25 → 12.5 → 6.25 → 3.125 BTC за блок. Понад 94% усіх біткоїнів уже видобуто — це створює програмований дефіцит (Digital Gold).',
            en: 'Every 210,000 blocks (~4 years), new BTC block issuance is cut in half: 50 → 25 → 12.5 → 6.25 → 3.125 BTC. Over 94% of all 21M BTC is already mined, creating programmatic scarcity.',
            pl: 'Co 210,000 bloków (~4 lata) nagroda za blok BTC spada o połowę: 50 → 25 → 12.5 → 6.25 → 3.125 BTC. Ponad 94% z 21 mln BTC zostało już wydobyte.',
            ru: 'Каждые 210,000 блоков (~4 года) выпуск новых BTC сокращается вдвое: 50 → 25 → 12.5 → 6.25 → 3.125 BTC за блок. Более 94% всех биткоинов уже добыто.'
        };
        return (
            <div className="w-full bg-[#060b16] rounded-2xl border border-amber-500/30 overflow-hidden flex flex-col shadow-xl">
                <div className="px-3.5 py-2.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between">
                    <span className="text-[9px] font-orbitron font-black text-amber-400 tracking-wider">
                        ₿ {titles[lang]}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-white bg-amber-500/20 px-2 py-0.5 rounded">
                        MAX: 21,000,000 BTC
                    </span>
                </div>
                <div className="p-3 bg-[#050914]">
                    <svg viewBox="0 0 360 150" className="w-full h-44 select-none">
                        {/* Grid */}
                        {[30, 65, 100, 130].map(y => (
                            <line key={y} x1="25" y1={y} x2="340" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                        ))}
                        {/* Block Reward Step Bars (Halvings) */}
                        {[
                            { x: 35, h: 95, year: '2012', rew: '25 BTC' },
                            { x: 105, h: 68, year: '2016', rew: '12.5 BTC' },
                            { x: 175, h: 44, year: '2020', rew: '6.25 BTC' },
                            { x: 245, h: 24, year: '2024', rew: '3.125 BTC' },
                            { x: 305, h: 12, year: '2028', rew: '1.56 BTC' },
                        ].map((b, i) => (
                            <g key={i}>
                                <rect x={b.x} y={130 - b.h} width="42" height={b.h} rx="4" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeWidth="1" />
                                <text x={b.x + 21} y={125 - b.h} fill="#fbbf24" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">{b.rew}</text>
                                <text x={b.x + 21} y="143" fill="#94a3b8" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">{b.year}</text>
                            </g>
                        ))}
                        {/* Scarcity & Total Supply Curve rising asymptotically toward 21M cap */}
                        <path d="M 35 125 Q 120 38 335 22" fill="none" stroke="#00f5a0" strokeWidth="2.5" />
                        <line x1="25" y1="18" x2="340" y2="18" stroke="#00f5a0" strokeWidth="1" strokeDasharray="3 3" />
                        <text x="335" y="13" fill="#00f5a0" fontSize="7.5" fontWeight="bold" textAnchor="end" className="font-mono">
                            HARD CAP: 21,000,000 BTC (94%+ MINED)
                        </text>
                    </svg>
                </div>
                <div className="p-3.5 bg-[#0a1020] border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                    {notes[lang]}
                </div>
            </div>
        );
    }

    if (type === 'CHART_TRADING_BASICS') {
        const labels = {
            uk: {
                badge: 'МЕХАНІКА ТРЕЙДИНГУ · LONG (НА РІСТ) ПРОТИ SHORT (НА ПАДІННЯ)',
                longTitle: '📈 LONG (Купівля / Бики)',
                longDesc: 'Купуємо дешевше → продаємо дорожче. Прибуток росте, коли графік іде ВГОРУ.',
                shortTitle: '📉 SHORT (Продаж / Ведмеді)',
                shortDesc: 'Заробляємо на падінні ціни: беремо актив у позику, продаємо дорого і відкуповуємо дешевше внизу.',
                spotNote: '🛡️ СПОТ (Spot): Ви володієте реальною монетою (1x) — ліквідація неможлива.',
                futNote: '⚡ Ф\'ЮЧЕРСИ (Futures): Торгівля контрактом із плечем (напр. 5x–10x). Обов\'язковий Stop-Loss!'
            },
            en: {
                badge: 'TRADING MECHANICS · LONG (BULLISH) VS SHORT (BEARISH)',
                longTitle: '📈 LONG Position (Buy Low → Sell High)',
                longDesc: 'You profit when the asset price rises from your Entry toward Take-Profit.',
                shortTitle: '📉 SHORT Position (Sell High → Buy Back Lower)',
                shortDesc: 'You profit when the asset price drops from your Entry down toward Take-Profit.',
                spotNote: '🛡️ SPOT Market: Direct asset ownership (1x) with zero liquidation risk.',
                futNote: '⚡ FUTURES Market: Leveraged contracts (both Long & Short). Always use a hard Stop-Loss!'
            },
            pl: {
                badge: 'MECHANIKA TRADINGU · LONG (NA WZROST) VS SHORT (NA SPADEK)',
                longTitle: '📈 Pozycja LONG (Kupno / Byki)',
                longDesc: 'Kupujesz taniej → sprzedajesz drożej. Zyskujesz, gdy cena idzie W GÓRĘ.',
                shortTitle: '📉 Pozycja SHORT (Krótka sprzedaż / Niedźwiedzie)',
                shortDesc: 'Zarabiasz na spadkach: sprzedajesz wysoko i odkupujesz taniej na dole.',
                spotNote: '🛡️ Rynek SPOT: Posiadasz prawdziwą monetę (1x) — brak ryzyka likwidacji.',
                futNote: '⚡ Kontrakty FUTURES: Handel z dźwignią (Long i Short). Zawsze ustawiaj Stop-Loss!'
            },
            ru: {
                badge: 'МЕХАНИКА ТРЕЙДИНГА · LONG (НА РОСТ) ПРОТИВ SHORT (НА ПАДЕНИЕ)',
                longTitle: '📈 Позиция LONG (Покупка / Быки)',
                longDesc: 'Покупаем дешевле → продаем дороже. Прибыль растет, когда цена идет ВВЕРХ.',
                shortTitle: '📉 Позиция SHORT (Шорт / Медведи)',
                shortDesc: 'Зарабатываем на падении цены: продаем дорого на вершине и откупаем дешевле внизу.',
                spotNote: '🛡️ СПОТ (Spot): Покупка реальной монеты (1x) без риска принудительной ликвидации.',
                futNote: '⚡ ФЬЮЧЕРСЫ (Futures): Торговля с плечом в обе стороны. Обязателен Stop-Loss!'
            }
        }[lang];

        return (
            <div className="w-full bg-[#060b16] rounded-2xl border border-brand-cyan/30 overflow-hidden flex flex-col shadow-xl">
                <div className="px-3.5 py-2.5 bg-brand-cyan/10 border-b border-brand-cyan/20">
                    <span className="text-[9px] font-orbitron font-black text-brand-cyan tracking-wider">
                        {labels.badge}
                    </span>
                </div>
                <div className="p-3 bg-[#050914]">
                    <svg viewBox="0 0 360 145" className="w-full h-44 select-none">
                        {/* Left Box: LONG */}
                        <rect x="8" y="8" width="166" height="128" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.3)" />
                        <text x="91" y="24" fill="#00f5a0" fontSize="8.5" fontWeight="bold" textAnchor="middle" className="font-mono">LONG (BUY UP ↑)</text>
                        <line x1="22" y1="44" x2="158" y2="44" stroke="#10b981" strokeDasharray="3 2" />
                        <text x="155" y="40" fill="#10b981" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">🎯 TAKE PROFIT (+15%)</text>
                        <line x1="22" y1="88" x2="158" y2="88" stroke="#38bdf8" strokeDasharray="3 2" />
                        <text x="155" y="84" fill="#38bdf8" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">⚡ ENTRY ($60,000)</text>
                        <line x1="22" y1="116" x2="158" y2="116" stroke="#f43f5e" strokeDasharray="3 2" />
                        <text x="155" y="126" fill="#f43f5e" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">🛡️ STOP LOSS (-5%)</text>
                        <path d="M 28 104 L 58 88 L 95 66 L 138 44" fill="none" stroke="#00f5a0" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="58" cy="88" r="3.5" fill="#38bdf8" />
                        <circle cx="138" cy="44" r="3.5" fill="#00f5a0" />

                        {/* Right Box: SHORT */}
                        <rect x="186" y="8" width="166" height="128" rx="8" fill="rgba(244,63,94,0.06)" stroke="rgba(244,63,94,0.3)" />
                        <text x="269" y="24" fill="#ff4a7d" fontSize="8.5" fontWeight="bold" textAnchor="middle" className="font-mono">SHORT (SELL DOWN ↓)</text>
                        <line x1="200" y1="42" x2="338" y2="42" stroke="#f43f5e" strokeDasharray="3 2" />
                        <text x="335" y="38" fill="#f43f5e" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">🛡️ STOP LOSS (+5%)</text>
                        <line x1="200" y1="66" x2="338" y2="66" stroke="#38bdf8" strokeDasharray="3 2" />
                        <text x="335" y="62" fill="#38bdf8" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">⚡ SHORT ENTRY ($60,000)</text>
                        <line x1="200" y1="114" x2="338" y2="114" stroke="#10b981" strokeDasharray="3 2" />
                        <text x="335" y="125" fill="#10b981" fontSize="7" fontWeight="bold" textAnchor="end" className="font-mono">🎯 TAKE PROFIT (+15%)</text>
                        <path d="M 206 52 L 236 66 L 275 90 L 318 114" fill="none" stroke="#ff4a7d" strokeWidth="2.5" strokeLinecap="round" />
                        <circle cx="236" cy="66" r="3.5" fill="#38bdf8" />
                        <circle cx="318" cy="114" r="3.5" fill="#10b981" />
                    </svg>
                </div>
                <div className="p-3.5 bg-[#0a1020] border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                        <p className="font-bold text-emerald-400 mb-0.5">{labels.longTitle}</p>
                        <p className="text-[11px] text-slate-300">{labels.longDesc}</p>
                        <p className="text-[10px] text-emerald-300/90 font-mono mt-1.5">{labels.spotNote}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25">
                        <p className="font-bold text-rose-400 mb-0.5">{labels.shortTitle}</p>
                        <p className="text-[11px] text-slate-300">{labels.shortDesc}</p>
                        <p className="text-[10px] text-amber-300/90 font-mono mt-1.5">{labels.futNote}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (type === 'CHART_ORDER_TYPES' || type === 'CHART_RISK_REWARD') {
        const isRR = type === 'CHART_RISK_REWARD';
        return (
            <div className="w-full bg-[#060b16] rounded-2xl border border-brand-purple/30 overflow-hidden flex flex-col shadow-xl">
                <div className="px-3.5 py-2.5 bg-brand-purple/10 border-b border-brand-purple/20 flex items-center justify-between">
                    <span className="text-[9px] font-orbitron font-black text-brand-purple tracking-wider uppercase">
                        {isRR
                            ? (lang === 'uk' ? 'МАТЕМАТИКА РИЗИКУ · RISK-TO-REWARD (R:R 1:3) ТА ПРАВИЛО 1%' : 'RISK MATHEMATICS · R:R 1:3 & THE 1% RULE')
                            : (lang === 'uk' ? 'КАРТА ОРДЕРІВ · MARKET, LIMIT, STOP-LOSS ТА TAKE-PROFIT' : 'ORDER EXECUTION MAP · MARKET, LIMIT, SL & TP')}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-emerald-400">R:R 1 : 3.0</span>
                </div>
                <div className="p-3 bg-[#050914]">
                    <svg viewBox="0 0 360 140" className="w-full h-40 select-none">
                        {/* Reward box (3 units high) */}
                        <rect x="30" y="14" width="220" height="66" rx="4" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="1" />
                        <text x="140" y="44" fill="#34d399" fontSize="9" fontWeight="bold" textAnchor="middle" className="font-mono">
                            🎯 TAKE-PROFIT ZONE (+3R = +$300)
                        </text>
                        <text x="140" y="58" fill="#a7f3d0" fontSize="7.5" textAnchor="middle" className="font-mono">
                            Limit Sell Order · Target Price: $63,000
                        </text>

                        {/* Entry line */}
                        <line x1="20" y1="80" x2="340" y2="80" stroke="#38bdf8" strokeWidth="2" />
                        <rect x="256" y="71" width="84" height="18" rx="4" fill="#0284c7" />
                        <text x="298" y="83" fill="#ffffff" fontSize="7.5" fontWeight="bold" textAnchor="middle" className="font-mono">
                            ⚡ LIMIT ENTRY $60k
                        </text>

                        {/* Risk box (1 unit high) */}
                        <rect x="30" y="80" width="220" height="26" rx="4" fill="rgba(244,63,94,0.18)" stroke="#f43f5e" strokeWidth="1" />
                        <text x="140" y="96" fill="#fda4af" fontSize="8.5" fontWeight="bold" textAnchor="middle" className="font-mono">
                            🛡️ STOP-LOSS (-1R = -$100 · 1% Ризику) — $59,000
                        </text>

                        {/* Formula footer in SVG */}
                        <text x="180" y="126" fill="#94a3b8" fontSize="8" fontWeight="bold" textAnchor="middle" className="font-mono">
                            {lang === 'uk'
                                ? 'Навіть при 40% прибуткових угод R:R 1:3 дає +$600 чистого профіту на 10 трейдів'
                                : 'Even with a 40% win rate, a 1:3 R:R yields +$600 net profit over 10 trades'}
                        </text>
                    </svg>
                </div>
            </div>
        );
    }

    return null;
};
