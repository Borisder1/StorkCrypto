// Standard explanations database for all system modules and subsystems
// Supported languages: 'en' (English), 'ua' (Ukrainian), 'pl' (Polish), 'ru' (Russian)

export interface HelpExplanation {
    title: string;
    description: string;
    features: string[];
}

export const EXPLANATIONS: Record<string, Record<'en' | 'ua' | 'pl' | 'ru', HelpExplanation>> = {
    ai_agent: {
        en: {
            title: "Neural AI Squad",
            description: "A team of highly sophisticated autonomous AI models executing real-time data analysis.",
            features: [
                "SNIPER: High-frequency scalping specialist. Detects technical breakouts on minor ranges.",
                "WHALE: Large wallet tracker & fund analyzer. Follows smart money actions on-chain.",
                "GUARDIAN: Defensive hedging bot. Estimates macro risk levels and protects capital."
            ]
        },
        ua: {
            title: "Команда Шнейромереж",
            description: "Набір високотехнологічних автономних ШІ-агентів, що виконують аналіз даних у реальному часі.",
            features: [
                "СНАЙПЕР: Спеціаліст із високочастотного скальпінгу. Виявляє технічні прориви на коротких інтервалах.",
                "КИТ: Трекер великих капіталів. Відстежує транзакції інституціональних гаманців он-чейн.",
                "ОХОРОНЕЦЬ: Хеджуючий бот захисту. Оцінює глобальні макро-ризики та захищає баланс."
            ]
        },
        pl: {
            title: "Zespół Agencji AI",
            description: "Grupa zaawansowanych autonomicznych modeli AI prowadząca nieprzerwaną analizę rynku.",
            features: [
                "SNAJPER: Scalper o wysokiej czułości. Wykrywa techniczne punkty przełomowe na niskich interwałach.",
                "WIELEBĄD (WHALE): Śledzi ruchy grubych ryb i adresów instytucjonalnych bezpośrednio on-chain.",
                "STRAŻNIK: Bot defensywny. Kalkuluje globalne ryzyko systemowe i chroni kapitał użytkownika."
            ]
        },
        ru: {
            title: "Команда ИИ-Агентов",
            description: "Набор автономных ИИ-моделей, выполняющих потоковый анализ рынка в реальном времени.",
            features: [
                "СНАЙПЕР: Специалист по высокочастотному скальпингу. Выявляет технические пробои на младших таймфреймах.",
                "КИТ: Трекер крупного капитала. Отслеживает транзакции институциональных кошельков ончейн.",
                "СТРАЖ: Защитный хедж-бот. Оценивает макро-риски и предупреждает о просадках."
            ]
        }
    },
    portfolio_tracker: {
        en: {
            title: "Portfolio Hub",
            description: "Real-time net-worth analytics across multichain assets and balances.",
            features: [
                "Balance Feed: Direct tracking from local values & TonAPI blockchain nodes.",
                "Asset Allocation: Dynamic percentage weight distribution check.",
                "Profit & Loss (P&L): Continuous live performance calculations."
            ]
        },
        ua: {
            title: "Портфельний Хаб",
            description: "Аналітика вашого чистого капіталу в реальному часі серед багатьох блокчейнів та активів.",
            features: [
                "Баланси: Пряме завантаження локальних значень та он-чейн вузлів TonAPI.",
                "Розподіл: Динамічний контроль відсоткових часток кожного криптоактиву.",
                "P&L (Прибуток/Збиток): Безперервні розрахунки поточної ефективності портфеля."
            ]
        },
        pl: {
            title: "Centrum Portfela",
            description: "Analizy wartości netto w czasie rzeczywistym dla wielu aktywów i blockchainów.",
            features: [
                "Odczyt salda: Bezpośrednie pobieranie danych on-chain za pośrednictwem TonAPI.",
                "Alokacja aktywów: Dynamiczna kontrola wag procentowych w strukturze portfela.",
                "P&L (Zyski/Straty): Ciągłe obliczenia wydajności kapitału na żywo."
            ]
        },
        ru: {
            title: "Портфельный Хаб",
            description: "Аналитика чистого капитала в реальном времени по демо-позициям и подключенному кошельку TON.",
            features: [
                "Поток балансов: Прямая синхронизация локальных позиций и ончейн-узлов TonAPI.",
                "Распределение активов: Динамический контроль процентных долей каждого токена.",
                "P&L (Прибыль/Убыток): Непрерывный расчет эффективности портфеля."
            ]
        }
    },
    arbitrage_radar: {
        en: {
            title: "Arbitrage Radar",
            description: "Advanced price mismatch terminal scanning dozens of pools.",
            features: [
                "Liquidity Delta: Detects asset exchange rate differences on different pools.",
                "Gas Estimator: Safe routing calculations to ensure profitability.",
                "Execution Speed: Near-instant validation across decentralized AMMs."
            ]
        },
        ua: {
            title: "Арбітражний Радар",
            description: "Просунутий термінал пошуку цінових відхилень між децентралізованими пулами.",
            features: [
                "Дельта ліквідності: Виявляє різницю курсів обміну одного активу на різних біржах.",
                "Калькулятор газу: Оцінка мережевих зборів задля забезпечення гарантованого прибутку.",
                "Швидкість обробки: Миттєва валідація умов у мережах DEX."
            ]
        },
        pl: {
            title: "Radar Arbitrażowy",
            description: "Zaawansowany skaner rozbieżności cenowych na dziesiątkach pul płynności.",
            features: [
                "Delta płynności: Wykrywa różnice kursowe tego samego aktywa na różnych giełdach.",
                "Kalkulator opłat (Gas): Oblicza koszty transakcyjne, gwarantując rentowność pozycji.",
                "Szybkość reakcji: Błyskawiczna weryfikacja okazji arbitrażowych w sieciach DEX."
            ]
        },
        ru: {
            title: "Арбитражный Радар",
            description: "Терминал поиска ценовых расхождений между децентрализованными пулами ликвидности.",
            features: [
                "Дельта ликвидности: Выявляет разницу курсов обмена одного актива на разных пулах.",
                "Оценка комиссий (Gas): Расчет сетевых сборов для проверки рентабельности маршрута.",
                "Скорость валидации: Мгновенная сверка условий в сетях DEX."
            ]
        }
    },
    market_scanner: {
        en: {
            title: "Alpha Scanner",
            description: "High-speed engine tracking price movements, volumes, and visual temperatures.",
            features: [
                "Heatmap Mode: Grid visualization of market asset states.",
                "Alpha Filter: Instant highlighting of extreme RSI conditions and high-beta runs.",
                "Node Globe: Futuristic global view of decentralized system nodes."
            ]
        },
        ua: {
            title: "Сканер Альфа-Активів",
            description: "Високошвидкісний рушій відстеження коливань цін, обсягів торгів та ринкової карти.",
            features: [
                "Теплова карта: Наочна блочна сітка поточного стану всього крипторинку.",
                "Альфа-фільтр: Миттєве виділення аномальних значень RSI та сильної волатильності.",
                "Глобус Нод: Футуристична проекція активності децентралізованих серверів."
            ]
        },
        pl: {
            title: "Skaner Sygnałów Alfa",
            description: "Szybki system monitorowania wolumenów, trendów cenowych oraz temperatury rynku.",
            features: [
                "Mapa cieplna: Wizualizacja siatki aktualnych stanów aktywów cyfrowych.",
                "Filtr Alfa: Natychmiastowe wykrywanie skrajnych wartości RSI oraz nagłych skoków zmienności.",
                "Wizualny Globus: Cyfrowa symulacja geolokalizacji węzłów blockchain."
            ]
        },
        ru: {
            title: "Сканер Альфа-Активов",
            description: "Высокоскоростной движок отслеживания колебаний цен, объемов торгов и тепловой карты рынка.",
            features: [
                "Тепловая карта: Наглядная сетка текущего состояния крипторынка.",
                "Альфа-фильтр: Мгновенное выделение экстремальных значений RSI и всплесков волатильности.",
                "Глобус узлов: Визуальная проекция активности децентрализованных узлов."
            ]
        }
    },
    media_center: {
        en: {
            title: "Media Pulse",
            description: "Sentiment collection aggregated from top crypto social channels and video feeds.",
            features: [
                "Sentiment Bar: Real-time positive, negative, and neutral bias analysis from social posts.",
                "Video Synthetics: Fast summarization of critical video insights.",
                "Feed Aggregator: Curated stream of trusted developers and key Web3 analysts."
            ]
        },
        ua: {
            title: "Медіа-Пульс",
            description: "Збір настроїв інвесторів, агрегований із провідних крипто-соціальних каналів та відео-трансляцій.",
            features: [
                "Шкала настрою: Аналіз позитивних, негативних та нейтральних думок у реальному часі.",
                "Нейро-відео: Коротке вилучення важливих тез із довгих оглядів аналітиків.",
                "Стрічка розробників: Відбірний потік новин від перевірених фахівців Web3."
            ]
        },
        pl: {
            title: "Puls Mediów",
            description: "Synteza nastrojów inwestorów oparta o agregację postów społecznościowych i wideo.",
            features: [
                "Wskaźnik nastroju: Analiza na żywo pozytywnych i negatywnych sygnałów z social media.",
                "Kompaktowe wideo: Ekstrakcja najważniejszych wniosków z długich analiz rynkowych.",
                "Agregator treści: Starannie wyselekcjonowany strumień wpisów od liderów opinii Web3."
            ]
        },
        ru: {
            title: "Медиа-Пульс и Академия",
            description: "Образовательные модули, видеоуроки от ведущих бирж и анализ настроений рынка.",
            features: [
                "Шкала настроений: Анализ позитивных, негативных и нейтральных сигналов в реальном времени.",
                "Видеоуроки: Структурированные материалы от базовой безопасности до концепций Smart Money.",
                "Экспресс-тесты: Проверка знаний с начислением +50 XP за каждый пройденный модуль."
            ]
        }
    },
    profile_center: {
        en: {
            title: "Operational Terminal",
            description: "Secure configuration console for custom system parameters.",
            features: [
                "Encryption Keys: Complete control of your custom API integrations.",
                "Language & Haptics: Tailored system interaction profiles.",
                "Security Check: Status indicators for multi-factor authorization."
            ]
        },
        ua: {
            title: "Операційний Термінал",
            description: "Безпечна консоль налаштувань для встановлення параметрів системи.",
            features: [
                "Ключі шифрування: Повний контроль над конфіденційними API та підключеннями.",
                "Мова та тактильність: Індивідуальні профілі взаємодії з інтерфейсом.",
                "Аудит безпеки: Перевірка захищеності облікового запису та 2FA."
            ]
        },
        pl: {
            title: "Terminal Operacyjny",
            description: "Bezpieczna konsola konfiguracyjna parametrów systemowych i profilu.",
            features: [
                "Klucze Szyfrujące: Pełna kontrola nad Twoimi integracjami API.",
                "Język i Dotyk (Haptic): Indywidualnie dopasowane profile reakcji interfejsu.",
                "Panel Bezpieczeństwa: Statusy zabezpieczeń kryptograficznych i autoryzacji 2FA."
            ]
        },
        ru: {
            title: "Операционный Терминал",
            description: "Консоль управления профилем, темами оформления, языком интерфейса и безопасностью.",
            features: [
                "Ключи и кошельки: Управление подключениями TON Connect и параметрами сессии.",
                "Язык и темы: Мгновенное переключение между 4 языками, 4 режимами яркости и 3 акцентами.",
                "Аудит безопасности: Контроль двухфакторной аутентификации (2FA) и резервного копирования."
            ]
        }
    },
    system_terminal: {
        en: {
            title: "System Terminal",
            description: "Interactive visual CLI representing simulated block networks and node logs.",
            features: [
                "Sandbox Environment: Execute commands or read real-time diagnostic output.",
                "Haptic Feedback: Direct mechanical reaction on tap/interaction.",
                "Logs View: Real-time server-side and browser interaction audits."
            ]
        },
        ua: {
            title: "Системний Термінал",
            description: "Інтерактивний CLI з відображенням внутрішньої роботи блокчейн-серверів та логів.",
            features: [
                "Пісочниця команд: Можливість виконувати системні запити та зчитувати системні коди.",
                "Тактильний відгук: Приємна фізична вібрація під час введення або виконання дій.",
                "Журнал налагодження: Моніторинг активності мережевих запитів та відповідей."
            ]
        },
        pl: {
            title: "Terminal Systemowy",
            description: "Interaktywny panel tekstowy CLI reprezentujący operacje na węzłach sieci block.",
            features: [
                "Wirtualna konsola: Wykonuj symulowane zapytania i czytaj statusy diagnostyczne.",
                "Sprzężenie zwrotne: Fizyczna haptic-reakcja ekranu przy wprowadzaniu komend.",
                "Podgląd dziennika: Stały monitoring zapytań serwerowych i wewnętrznej synchronizacji."
            ]
        },
        ru: {
            title: "Системный Терминал",
            description: "Интерактивная консоль диагностики состояния узлов, потоков котировок и журналов синхронизации.",
            features: [
                "Песочница команд: Выполнение быстрых диагностических команд и переходов между модулями.",
                "Тактильный отклик: Виброотклик при взаимодействии с элементами управления.",
                "Журнал потоков: Мониторинг состояния соединения с рыночными сокетами."
            ]
        }
    },
    intel_grid: {
        en: {
            title: "Intel Grid",
            description: "High-frequency AI intelligence stream delivering synthesized market events.",
            features: [
                "News Crawler: Fetches hot updates from trusted global agencies instantly.",
                "AI Cross-Matrix: Gemini-powered multi-vector impact estimations.",
                "Sentiment Weights: Color-coded bullish and bearish highlights per headline."
            ]
        },
        ua: {
            title: "Інтелмережа",
            description: "Високочастотний потік новин та ШІ-аналізу гарячих ринкових подій.",
            features: [
                "Медіа-робот: Моментально вилучає заголовки з перевірених світових джерел.",
                "Нейро-хвилі: Прогнозування векторів впливу новин за допомогою моделей Gemini.",
                "Колірне кодування: Візуальні індикатори лонг та шорт настроїв для кожної події."
            ]
        },
        pl: {
            title: "Sieć Wywiadowcza",
            description: "Szybki strumień informacyjny AI dostarczający syntezę wydarzeń makroekonomicznych.",
            features: [
                "Web Crawler: Pobiera najważniejsze nagłówki bezpośrednio ze światowych agencji.",
                "Wycena wpływu: Wielowektorowe szacunki skutków rynkowych oparte o AI.",
                "Flagi nastroju: Kolorystyczne oznaczenie byczych lub niedźwiedzich wydźwięków dla każdego newsa."
            ]
        },
        ru: {
            title: "Интел-Сеть Новостей",
            description: "Поток рыночных новостей и макроэкономических событий с ИИ-оценкой влияния на активы.",
            features: [
                "Макро-барометр: Сводка ставки ФРС, индекса DXY, корреляции с S&P 500 и сырьевых рынков.",
                "ИИ-Анализ влияния: Оценка потенциальной волатильности для BTC/ETH и фондового рынка.",
                "Аудио-брифинг: Голосовая сводка ключевых новостей за 30 секунд."
            ]
        }
    },
    dex_aggregator: {
        en: {
            title: "Aggregated DEX Swap",
            description: "Multi-router exchange protocol designed to find the absolute best swap rates.",
            features: [
                "Smart Routing: Dynamic routing through multiple liquidity pools to minimize slippage.",
                "Slippage Buffer: Custom tolerance barriers to prevent front-running.",
                "Gas Efficiency: Highly optimized contract pathing to conserve network fees."
            ]
        },
        ua: {
            title: "Агрегатор DEX Обміну",
            description: "Обмінний протокол із підбором найкращого торгового шляху серед десятків пулів.",
            features: [
                "Розумні маршрути: Динамічний перерозподіл обсягів для мінімізації проковзування.",
                "Сліппедж-буфер: Можливість встановлювати допустиме відхилення ціни.",
                "Заощадження газу: Оптимізація виклику смарт-контрактів для низької комісії."
            ]
        },
        pl: {
            title: "Agregator Swap DEX",
            description: "Wielokanałowy protokół wymiany zaprojektowany w celu znajdowania optymalnych kursów swap.",
            features: [
                "Sprytny routing: Przesyłanie wolumenu przez zróżnicowane pule dla redukcji poślizgu cenowego.",
                "Bufor odchylenia: Elastyczne zapobieganie manipulacjom cenowym podmiotów zewnętrznych.",
                "Oszczędność gazu: Zoptymalizowane korytarze kontraktów chroniące przed wysokimi prowizjami sieci."
            ]
        },
        ru: {
            title: "Агрегатор DEX Обмена",
            description: "Мульти-роутер обмена токенов для подбора оптимального курса среди пулов ликвидности.",
            features: [
                "Умная маршрутизация: Распределение объема через пулы для снижения проскальзывания.",
                "Контроль Slippage: Настройка допустимого отклонения цены при симуляции обмена.",
                "Оптимизация комиссий: Расчет наиболее выгодного маршрута исполнения."
            ]
        }
    },
    airdrop_terminal: {
        en: {
            title: "Airdrop Station",
            description: "Interactive claims tracking panel for secure token distribution cycles.",
            features: [
                "Quests Completed: Progress counter for unlock qualification.",
                "Referral Multiplier: Extra bonus weights for team building.",
                "Claim Logic: Instant simulated drop collection on contract activation."
            ]
        },
        ua: {
            title: "Роздача Токенів",
            description: "Інтерактивний пульт керування клеймом безкоштовних токенів спільноти.",
            features: [
                "Виконані завдання: Показник проходження квестів для розблокування винагороди.",
                "Реферальний бустер: Множники балів за залучення нових учасників.",
                "Симуляція контракту: Процес отримання віртуальних токенів на гаманець."
            ]
        },
        pl: {
            title: "Centrum Airdrop",
            description: "Panel monitorowania i odbierania tokenów ze startowych zrzutów społecznościowych.",
            features: [
                "Ukończone misje: Status gotowości portfela do odbioru nagrody (kryterium questów).",
                "Mnożnik poleceń: Dodatkowe profity za rozwijanie sieci partnerskich.",
                "Symulacja zapisu: Testowe zatwierdzanie kontraktu dystrybucji na Twoim saldzie."
            ]
        },
        ru: {
            title: "Станция Аирдропа",
            description: "Панель отслеживания прогресса квестов и накопления бонусных баллов сообщества.",
            features: [
                "Выполненные миссии: Счетчик прогресса для квалификации в сезонных активностях.",
                "Реферальный множитель: Дополнительные бонусы за приглашение участников.",
                "Демо-майнинг: Безопасное накопление виртуальных токенов за активность в терминале."
            ]
        }
    },
    quests_center: {
        en: {
            title: "Quests System",
            description: "Educational and demo tasks are displayed here. XP and rewards are confirmed by the server after verification. Do not tamper with localStorage to claim rewards.",
            features: [
                "Server Verification: Rewards and XP points require valid backend verification.",
                "Demo Tasks: Safe practice drills designed to master Web3 navigation without risk.",
                "Storage Security: Client-side tampering with local state is strictly rejected."
            ]
        },
        ua: {
            title: "Quests System",
            description: "Тут відображаються навчальні та demo-завдання. XP і винагороди підтверджуються сервером після успішної перевірки. Не змінюйте localStorage для отримання винагород.",
            features: [
                "Серверна верифікація: Нарахування XP та винагород підтверджуються виключно бекендом.",
                "Навчальні місії: Безпечні практичні тренування для засвоєння інструментів крипторинку.",
                "Захист сховища: Будь-які маніпуляції з localStorage ігноруються системою безпеки."
            ]
        },
        pl: {
            title: "System Zadań (Quests)",
            description: "Tutaj wyświetlane są zadania edukacyjne i demonstracyjne. XP i nagrody są potwierdzane przez serwer po pomyślnej weryfikacji. Nie modyfikuj localStorage w celu odebrania nagród.",
            features: [
                "Weryfikacja serwerowa: Punkty XP i nagrody wymagają potwierdzenia po stronie serwera.",
                "Zadania demo: Bezpieczne ćwiczenia praktyczne bez ryzyka utraty środków.",
                "Ochrona danych: Modyfikacje lokalnego magazynu są odrzucane przez system."
            ]
        },
        ru: {
            title: "Система Квестов (Quests)",
            description: "Здесь отображаются учебные и демо-задания. XP и награды подтверждаются сервером после проверки. Не изменяйте localStorage для получения наград.",
            features: [
                "Серверная верификация: Начисление XP и наград подтверждается на стороне сервера.",
                "Учебные миссии: Безопасные практические задания для освоения инструментов терминала.",
                "Защита хранилища: Любые ручные изменения localStorage отклоняются системой безопасности."
            ]
        }
    },
    academy_hub: {
        en: {
            title: "Sovereign Academy",
            description: "Educational curriculum featuring lessons, interactive quizzes, and blockchain insights.",
            features: [
                "Smart Syllabus: Structured learning blocks from Web3 basics to advanced math models.",
                "Interactive Quizzes: Self-testing with instant positive feedback elements.",
                "Graduation NFT: Simulated smart badge of honor granted on full course completion."
            ]
        },
        ua: {
            title: "Суверенна Академія",
            description: "Навчальний комплекс уроків, інтерактивних вікторин та перевірочних запитань.",
            features: [
                "Теоретичний курс: Програма від найпростіших термінів до заплутаних математичних формул.",
                "Моментальне тестування: Перевірка знань за допомогою тестів із заохочувальними очками.",
                "Випускний сертифікат: Симульований смарт-знак пошани після повного проходження навчання."
            ]
        },
        pl: {
            title: "Suwerenna Akademia",
            description: "Platforma szkoleniowa zawierająca lekcje, interaktywne kwizy oraz analizy on-chain.",
            features: [
                "Program edukacyjny: Usystematyzowany podział od absolutnych podstaw do modeli zaawansowanych.",
                "Kelebne kwizy: Sprawdzanie wiedzy z nagrodami w postaci punktów i osiągnięć.",
                "NFT ukończenia: Symulowana odznaka ekspercka przyznawana po zaliczeniu egzaminu."
            ]
        },
        ru: {
            title: "Крипто Академия",
            description: "Образовательная программа с видеоуроками, интерактивными тестами и тактическими тренажерами.",
            features: [
                "Два уровня подготовки: Разделение на базовую безопасность для новичков и PRO Smart Money (SMC).",
                "Интерактивные квизы: Мгновенная проверка знаний с наградой +50 XP.",
                "Мультиязычность: Доступ к проверенным материалам на украинском, английском и русском языках."
            ]
        }
    },
    portfolio_audit: {
        en: {
            title: "AI Safety Auditor",
            description: "Deep scanning protocol analyzing asset health, risk exposures, and contract vulnerabilities.",
            features: [
                "Concentrated Risk: Checks if your balance depends too heavily on single assets.",
                "Volatility Score: Estimates historic downside probability relative to standard deviations.",
                "Smart Suggestions: Clean suggestions for re-diversifying and locking in defense."
            ]
        },
        ua: {
            title: "ШІ-Аудитор Безпеки",
            description: "Ретельний сканер пропорцій портфеля на предмет слабких місць, концентрації та ризиків.",
            features: [
                "Загрози концентрації: Попереджає про надмірне накопичення одного активу.",
                "Шкала волатильності: Розраховує ймовірні коливання на основі історичної дисперсії.",
                "Нейро-поради: Інтелектуальні кроки щодо балансування та фіксації прибуткових позицій."
            ]
        },
        pl: {
            title: "Audytor Bezpieczeństwa AI",
            description: "Zaawansowany protokół skanowania kondycji zdywersyfikowanych środków.",
            features: [
                "Ocena koncentracji: Monitoruje, czy salda nie są nadmiernie zależne od jednego instrumentu.",
                "Indeks zmienności: Wylicza statystyczne prawdopodobieństwo obsunięcia kapitału.",
                "Wskazówki obronne: Sugestie redywersyfikacji i przenoszenia zysków do stablecoinów."
            ]
        },
        ru: {
            title: "ИИ-Аудитор Портфеля",
            description: "Аналитический сканер структуры портфеля на предмет концентрации рисков и волатильности.",
            features: [
                "Риск концентрации: Предупреждает о чрезмерной доле одного актива в портфеле.",
                "Оценка волатильности: Расчет вероятных колебаний на основе исторической дисперсии.",
                "Рекомендации балансировки: Подсказки по диверсификации и управлению риском."
            ]
        }
    },
    asset_chart: {
        en: {
            title: "Interactive Chart",
            description: "Dynamic canvas tracking price action with responsive overlays.",
            features: [
                "Interactive HUD: Select between standard candles, line view, or technical charts.",
                "Live Updates: Smooth price feed updates powered by Binance WebSockets.",
                "Custom Layouts: Seamless pinch-to-zoom and coordinate tracking."
            ]
        },
        ua: {
            title: "Інтерактивний Графік",
            description: "Динамічний радар відображення цінових трендів та свічкових патернів.",
            features: [
                "Вибір відображення: Візуалізація у вигляді японських свічок чи лінійної діаграми.",
                "Живі котирування: Безперебійний потік цін на базі з'єднання Binance WebSockets.",
                "Повна координація: Чітке визначення точних координат курсора на часовій осі."
            ]
        },
        pl: {
            title: "Wykres Interaktywny",
            description: "Dynamiczny panel śledzenia ruchu cenowego z nakładkami technicznymi.",
            features: [
                "Tryby widoku: Szybkie przełączanie pomiędzy świecami japońskimi a linią trendu.",
                "Aktualizacje na żywo: Płynne notowania rynkowe zasilane przez Binance WebSockets.",
                "Koordynacja dotykowa: Precyzyjne badanie poziomów wsparcia i oporu pod kursorem."
            ]
        },
        ru: {
            title: "Интерактивный График",
            description: "Динамический график движения цены с техническими индикаторами и уровнями.",
            features: [
                "Режимы отображения: Переключение между японскими свечами и линейным графиком.",
                "Потоковые котировки: Обновление цен в реальном времени через Binance WebSockets.",
                "Сенсорная навигация: Удобное масштабирование и просмотр исторических экстремумов."
            ]
        }
    },
    asset_orderbook: {
        en: {
            title: "Simulated Order Book",
            description: "High-fidelity visualization of bid and ask order flow and wall depth.",
            features: [
                "Ask Wall (Red): Sell side inventory awaiting execution at specific limit rates.",
                "Bid Wall (Green): Buy side demand supporting current levels.",
                "Spread Indicator: Instant calculation of gap between highest buy and lowest sell."
            ]
        },
        ua: {
            title: "Книга Заявок (Склянка)",
            description: "Високоточна проекція пропозицій купівлі та продажу на ринку.",
            features: [
                "Стіна ордерів Аск (Червона): Лімітні заявки на продаж активу за вказаними цінами.",
                "Стіна ордерів Бід (Зелена): Очікувана купівельна спроможність на кожному з рівнів підтримки.",
                "Спред ринку: Помиттєве вирахування різниці маржі між попитом та пропозицією."
            ]
        },
        pl: {
            title: "Książka Zleceń (Arkusz)",
            description: "Wizualizacja głębokości zleceń kupna i sprzedaży w arkuszu płynności.",
            features: [
                "Zlecenia Ask (Czerwone): Strona podażowa oczekująca na realizację po danych cenach.",
                "Zlecenia Bid (Zielone): Zgromadzone wolumeny wspierające spadek ceny.",
                "Spread: Błyskawiczne obliczenie marży pomiędzy najlepszą ofertą kupna a sprzedaży."
            ]
        },
        ru: {
            title: "Книга Заявок (Стакан)",
            description: "Визуализация глубины рыночных заявок на покупку (Bid) и продажу (Ask).",
            features: [
                "Стена продаж (Ask): Лимитные ордера продавцов на ближайших уровнях сопротивления.",
                "Стена покупок (Bid): Спрос покупателей, формирующий локальную поддержку цены.",
                "Рыночный спред: Расчет разницы между лучшей ценой покупки и продажи."
            ]
        }
    },
    asset_watchdog: {
        en: {
            title: "Watchdog Patrol",
            description: "Algorithmic monitoring system tracking severe spikes, drops, and target breaches.",
            features: [
                "Price Targets: Triggers a persistent alert when asset reaches your trigger level.",
                "Volatility Scans: Rapid detection of sudden pump and dump behaviors.",
                "Haptic Shock: Immediate device vibration when an alert triggers."
            ]
        },
        ua: {
            title: "Сторожовий Пес (Служба сповіщень)",
            description: "Алгоритмічна сирена для виявлення різких стрибків курсів та досягнення визначених лімітів.",
            features: [
                "Цільова планка: Автоматично спрацьовує при перетині встановленого вами рівня ціни.",
                "Сканер імпульсів: Контролює аномальну швидкість купівлі або продажів активу.",
                "Фізичний шок: Надсилає потужну вібрацію на пристрій у момент виклику алярму."
            ]
        },
        pl: {
            title: "Sygnalizator (Watchdog)",
            description: "Zautomatyzowane alerty techniczne reagujące na gwałtowne skoki cen.",
            features: [
                "Poziomy docelowe: Natychmiastowe powiadomienie po osiągnięciu zdefiniowanego limitu cenowego.",
                "Skaner anomalii: Detekcja nienaturalnie nagłych ruchów kapitałowych (pump/dump).",
                "Wibracja haptic: Fizyczny alarm urządzenia gwarantujący przyciągnięcie uwagi."
            ]
        },
        ru: {
            title: "Сторожевой Монитор (Watchdog)",
            description: "Система уведомлений о достижении целевых уровней цены и всплесках волатильности.",
            features: [
                "Целевые уровни: Срабатывание оповещения при пересечении заданной вами цены.",
                "Сканер импульсов: Фиксация резких рыночных движений и аномальных объемов.",
                "Тактильный сигнал: Мгновенный виброотклик устройства при срабатывании триггера."
            ]
        }
    },
    asset_backtest: {
        en: {
            title: "Sandbox Backtester",
            description: "Historic simulator calculating yields of trading strategies over the past years.",
            features: [
                "Backtest Range: Test strategies across major bull and bear cycles.",
                "Performance Metrics: Detailed Sharpe Ratio, max drawdown, and net profits output.",
                "Visual Curves: High-contrast comparison between Buy & Hold and your custom strategy."
            ]
        },
        ua: {
            title: "Ретро-Тестер Стратегій",
            description: "Історичний симулятор для розрахунку прибутковості будь-якого торгового задуму на минулих періодах.",
            features: [
                "База тестів: Можливість переглядати поведінку стратегії на справжніх ведмежих та бичачих циклах.",
                "Розрахунок Sharpe: Перевірка корисності заробітку з урахуванням міри ризику.",
                "Візуальні криві: Порівняння результату ідеї з пасивною довгостроковою закупкою (Buy & Hold)."
            ]
        },
        pl: {
            title: "Tester Strategii",
            description: "Historyczny symulator wyliczający wydajność zysku Twoich założeń na danych z ubiegłych lat.",
            features: [
                "Okres testowy: Sprawdzenie założeń w realnych bessach i hossach historycznych.",
                "Kluczowe wskaźniki: Szczegółowy współczynnik Sharpe'a, maksymalne obsunięcie (Drawdown) i zysk netto.",
                "Wykres porównawczy: Czytelne zestawienie Twojej taktyki z klasycznym trzymaniem aktywa (Buy & Hold)."
            ]
        },
        ru: {
            title: "Ретро-Тестер Стратегий",
            description: "Исторический симулятор для проверки торговых правил на прошлых рыночных циклах.",
            features: [
                "Исторический диапазон: Тестирование стратегий на бычьих и медвежьих фазах рынка.",
                "Метрики эффективности: Оценка соотношения риска и доходности, просадки и результата.",
                "Кривые доходности: Наглядное сравнение стратегии со сценарием Buy & Hold."
            ]
        }
    },
    asset_ai_simulation: {
        en: {
            title: "Neural Asset Forecaster",
            description: "Advanced Monte Carlo model generating possible price projection paths.",
            features: [
                "Monte Carlo Paths: Simulates hundreds of random walks using historic drift and variance.",
                "Probability Cone: Visual ranges indicating the most likely future drift zone.",
                "Google Search Grounding: Integrates verified live search data to calibrate predictions."
            ]
        },
        ua: {
            title: "Нейропрогнозування Цін",
            description: "Просунута ймовірнісна модель Монте-Карло, що генерує гіпотетичні траєкторії ціни.",
            features: [
                "Маршрути Монте-Карло: Розрахунок сотень випадкових блукань на основі колишньої мінливості.",
                "Конус ймовірності: Сектор найімовірнішого тримання курсу в найближчі дні.",
                "Синхронізація Пошуку: Інтегрує свіжу новинну основу з Google Search для калібрування результатів."
            ]
        },
        pl: {
            title: "Prognoza Neuronowa Monte Carlo",
            description: "Algorytm stochastyczny symulujący przyszłe trajektorie cenowe instrumentu.",
            features: [
                "Ścieżki Monte Carlo: Symuluje setki losowych odchyleń na bazie historycznej wariancji.",
                "Stożek rozkładu: Wizualizacja zakresów prawdopodobnego zachowania kursu w nadchodzącym czasie.",
                "Weryfikacja Google Search: Wykorzystuje najświeższe fakty newsowe do kalibracji parametrów modelu."
            ]
        },
        ru: {
            title: "Нейропрогнозирование Цен",
            description: "Вероятностная модель Монте-Карло для построения возможных сценариев движения цены.",
            features: [
                "Траектории Монте-Карло: Моделирование множества сценариев на базе исторической волатильности.",
                "Конус вероятности: Визуальный диапазон наиболее вероятного колебания курса.",
                "Контекстная калибровка: Учет рыночного фона для оценки рисков сценария."
            ]
        }
    },
    ai_market_summary: {
        en: {
            title: "AI Market Insight",
            description: "This block briefly explains market signals and trends. Data can be LIVE, DELAYED, or STALE — check status and last update time. This is analytical information, not a profit guarantee.",
            features: [
                "Status Hygiene: Visual badges reflect whether the underlying snapshot is LIVE, DELAYED, or STALE.",
                "Analytical Context: Provides synthesized market signals for awareness rather than financial advice.",
                "Data Transparency: Always monitor source timestamps and execution parameters."
            ]
        },
        ua: {
            title: "AI Market Insight",
            description: "Цей блок стисло пояснює ринкові сигнали та тренди. Дані можуть бути LIVE, DELAYED або STALE — перевіряйте статус і час останнього оновлення. Це аналітична інформація, а не гарантія прибутку.",
            features: [
                "Гігієна статусів: Індикатори чітко відображають стан котирувань: LIVE, DELAYED або STALE.",
                "Аналітичний контекст: Синтез сигналів створений для аналітики, а не як гарантія прибутку.",
                "Прозорість даних: Завжди звіряйте час останньої фіксації цін та біржові джерела."
            ]
        },
        pl: {
            title: "AI Market Insight",
            description: "Ten blok krótko wyjaśnia sygnały rynkowe i trendy. Dane mogą mieć status LIVE, DELAYED lub STALE — sprawdzaj status i czas aktualizacji. To informacja analityczna, a nie gwarancja zysku.",
            features: [
                "Status danych: Etykiety dokładnie odzwierciedlają czy dane są LIVE, DELAYED czy STALE.",
                "Kontekst analityczny: Informacje służą celom edukacyjnym, a nie stanowią gwarancji zysku.",
                "Transparentność: Regularnie weryfikuj czas ostatniej aktualizacji i źródła notowań."
            ]
        },
        ru: {
            title: "AI Market Insight",
            description: "Этот блок кратко объясняет рыночные сигналы и тренды. Данные могут быть LIVE, DELAYED или STALE — проверяйте статус и время последнего обновления. Это аналитическая информация, а не гарантия прибыли.",
            features: [
                "Гигиена статусов: Индикаторы четко показывают состояние данных: LIVE, DELAYED или STALE.",
                "Аналитический контекст: Сводка создана для обзора рынка, а не как финансовая рекомендация.",
                "Прозрачность данных: Всегда сверяйте время последнего обновления и источник котировок."
            ]
        }
    },
    leaderboard: {
        en: {
            title: "Global Leaderboard",
            description: "Live ranking of top traders, pilot XP, and on-chain tactical achievements in StorkCrypto.",
            features: [
                "Podium Rankings: Highlights top pilots with highest net-worth growth and task completion.",
                "XP Metric: Experience points accrued through real terminal usage, quests, and education.",
                "Tier Multipliers: WHALE and PRO subscribers receive competitive boost multipliers."
            ]
        },
        ua: {
            title: "Таблиця Лідерів",
            description: "Рейтинг найкращих трейдерів, балів досвіду пілотів (XP) та тактичних досягнень у StorkCrypto.",
            features: [
                "Подіум пошани: Відзначає топових пілотів з найвищим показником зростання та виконаних місій.",
                "Метрика XP: Бали досвіду, накопичені за активність у терміналі, квести та навчання.",
                "Бусти підписки: Рівні WHALE та PRO отримують множники змагального рейтингу."
            ]
        },
        pl: {
            title: "Globalna Tabela Liderów",
            description: "Ranking na żywo najlepszych traderów, punktów XP i taktycznych osiągnięć on-chain w StorkCrypto.",
            features: [
                "Podium: Wyróżnia najlepszych pilotów z najwyższym wzrostem kapitału i ukończonymi zadaniami.",
                "Metryka XP: Punkty doświadczenia zdobywane za korzystanie z terminala, questy i naukę.",
                "Mnożniki rang: Posiadacze poziomów WHALE i PRO otrzymują dodatkowe bonusy punktowe."
            ]
        },
        ru: {
            title: "Таблица Лидеров",
            description: "Рейтинг участников сообщества по накопленному опыту (XP) и выполненным учебным миссиям.",
            features: [
                "Подиум лидеров: Отображает самых активных участников терминала и Академии.",
                "Метрика XP: Баллы опыта начисляются за обучение, квизы и ежедневную практику.",
                "Бонусы уровней: Подписчики PRO и WHALE получают повышенные коэффициенты прогресса."
            ]
        }
    },
    syndicate_hq: {
        en: {
            title: "Syndicate HQ",
            description: "Collaborative copy-trading and tactical social synchronization protocol for terminal pilots.",
            features: [
                "Neural Mirror Protocol: Synchronizes tactical strategies with experienced community pilots.",
                "Transparent Auditing: Verifiable historical performance metrics for each syndicate pool.",
                "Risk Fencing: Automatic defensive limits and stop-loss enforcement for mirrored positions."
            ]
        },
        ua: {
            title: "Штаб Синдикату",
            description: "Протокол спільного копітрейдингу та тактичної соціальної синхронізації пілотів терміналу.",
            features: [
                "Протокол Дзеркала: Синхронізація тактичних угод із досвідченими пілотами спільноти.",
                "Прозорий Аудит: Верифіковані історичні показники ефективності для кожного пулу.",
                "Контроль ризиків: Автоматичні стоп-лоси та захисні бар'єри депозиту при копіюванні."
            ]
        },
        pl: {
            title: "Kwatera Syndykatu",
            description: "Protokół zespołowego copy-tradingu i taktycznej synchronizacji społecznościowej dla pilotów.",
            features: [
                "Protokół Lustrzany: Synchronizacja zagrań taktycznych z doświadczonymi traderami.",
                "Przejrzysty Audyt: Weryfikowalne historyczne wyniki skuteczności dla każdego syndykatu.",
                "Zarządzanie Ryzykiem: Automatyczne limity obronne i zlecenia Stop-Loss dla kopiowanych pozycji."
            ]
        },
        ru: {
            title: "Штаб Синдиката",
            description: "Модуль демо-симуляции копирования торговых стратегий и анализа коллективных сетапов.",
            features: [
                "Демо-зеркалирование: Тестирование стратегий опытных участников в безопасном виртуальном режиме.",
                "Прозрачная статистика: Исторические показатели риска и доходности по каждому пулу.",
                "Контроль рисков: Обязательные параметры Stop-Loss и ограничения размера позиции."
            ]
        }
    }
};
