import { AcademyTerm } from '../types';

export const ACADEMY_DATABASE: Record<string, AcademyTerm[]> = {
    ua: [
        // ==========================================
        // 1. ОСНОВИ КРИПТОВАЛЮТ, BITCOIN ТА БЕЗПЕКА (BASICS & SECURITY)
        // ==========================================
        {
            id: 'bitcoin_intro',
            term: 'Що таке Bitcoin (BTC) — Цифрове Золото та Халвінг',
            category: 'BASICS',
            definition: 'Перша та головна децентралізована криптовалюта у світі, створена Сатоші Накамото у 2009 році. Працює без центробанків та посередників. Має математично зафіксований ліміт емісії рівно у 21,000,000 BTC та автоматичний Халвінг кожні 210,000 блоків (~4 роки), який зменшує видобуток нових монет удвічі та захищає від інфляції.',
            example: 'Після халвінгу 2024 року винагорода за блок впала з 6.25 до 3.125 BTC, а інституційний попит через спотові ETF підняв ціну BTC вище $70,000–$90,000.',
            visualType: 'CHART_BITCOIN_HALVING',
            videoData: {
                youtubeId: 'Wnf2vKG90w8',
                title: 'What is Bitcoin｜Explained For Beginners',
                duration: '6:15',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній матеріал Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Bitcoin не підпорядковується жодному центробанку — це математично захищений актив збереження вартості.',
                    'Неможливо надрукувати більше ніж 21,000,000 BTC (понад 94% уже видобуто).',
                    'Зберігайте довгостроковий Bitcoin на особистому холодному гаманці для максимальної безпеки.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-bitcoin', badge: '🟡 Офіційна стаття' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/crypto/what-is-bitcoin-btc/', badge: '🟠 Bybit Bitcoin' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/bitcoin', badge: '⚫ OKX Bitcoin' }
                ]
            }
        },
        {
            id: 'blockchain_basics',
            term: 'Що таке Блокчейн і як він працює',
            category: 'BASICS',
            definition: 'Децентралізований розподілений цифровий реєстр, де записи про транзакції об\'єднуються у криптографічно захищені ланцюжки блоків. Копія реєстру зберігається одночасно на тисячах незалежних вузлів (нод), тому жоден банк, хакер або уряд не можуть підробити чи скасувати підтверджену транзакцію.',
            example: 'Переказ $50,000 у мережі блокчейну проходить за кілька секунд із комісією менше $1 без участі банківських посередників.',
            visualType: 'NONE',
            videoData: {
                youtubeId: '3rL0OIXbMio',
                title: 'How Does Blockchain Work｜Explained for Beginners',
                duration: '5:42',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній матеріал Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Блокчейн усуває посередників (банки, платіжні шлюзи), працюючи 24/7 без вихідних.',
                    'Усі транзакції прозорі та незворотні — їх неможливо стерти чи змінити заднім числом.',
                    'Безпека гарантується криптографічним гешуванням (SHA-256) та консенсусом мережі.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work', badge: '🟡 Офіційна стаття' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/blockchain/what-is-blockchain-technology/', badge: '🟠 Bybit Learn' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/security', badge: '⚫ OKX Security' }
                ]
            }
        },
        {
            id: 'cryptocurrency_basics',
            term: 'Що таке Криптовалюта, Альткоїни та Токеномика',
            category: 'BASICS',
            definition: 'Цифрові активи, захищені криптографією. Окрім Bitcoin (BTC), існують тисячі альткоїнів: інфраструктурні блокчейни (ETH, SOL, TON), токени децентралізованих фінансів (DeFi) та стейблкоїни. Оцінюючи будь-яку монету, трейдер аналізує її капіталізацію (Market Cap), ліквідність та графік розблокувань (Vesting).',
            example: 'Перед купівлею альткоїна перевіряємо, чи немає завтра масового розблокування (Unlock) 20% токенів для ранніх фондів, що може обвалити ціну.',
            visualType: 'NONE',
            videoData: {
                youtubeId: 'a5XfQWUUZM8',
                title: 'What is Cryptocurrency｜Explained For Beginners',
                duration: '4:45',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній матеріал Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Криптовалюта функціонує на базі розподіленого консенсусу (Proof-of-Work або Proof-of-Stake).',
                    'Власник самостійно контролює свої активи через приватні криптографічні ключі.',
                    'Ціна формується виключно ринковим балансом попиту та пропозиції у біржовому стакані.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency', badge: '🟡 Офіційна стаття' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/blockchain/what-is-cryptocurrency/', badge: '🟠 Bybit Learn' }
                ]
            }
        },
        {
            id: 'mining_intro',
            term: 'Майнінг, Proof-of-Work (PoW) та Proof-of-Stake (PoS)',
            category: 'BASICS',
            definition: 'Два головні алгоритми захисту блокчейнів: у Proof-of-Work (Bitcoin) безпеку підтримують майнери за допомогою обчислювальної потужності ASIC-обладнання. У Proof-of-Stake (Ethereum, TON, Solana) мережу захищають валідатори, які блокують свої монети у стейкінгу.',
            example: 'Стейкінг ETH або TON у PoS-мережі приносить пасивну дохідність ~3.5–5% річних за підтримку роботи валідаторів.',
            visualType: 'NONE',
            videoData: {
                youtubeId: '2VtH-XAOjXw',
                title: 'What is Cryptocurrency Mining｜Explained For Beginners',
                duration: '5:30',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-crypto-mining-and-how-does-it-work',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-crypto-mining-and-how-does-it-work',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній матеріал Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Майнінг гарантує захист мережі Bitcoin від подвійного витрачання та атак 51%.',
                    'Складність майнінгу автоматично перераховується кожні 2016 блоків (~2 тижні).',
                    'Халвінг зменшує емісію нових монет за знайдений блок кожні 4 роки.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-crypto-mining-and-how-does-it-work', badge: '🟡 Binance Майнінг' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/security', badge: '⚫ OKX Security' }
                ]
            }
        },
        {
            id: 'ethereum_contracts',
            term: 'Ethereum (ETH), TON, Solana та Смарт-контракти',
            category: 'BASICS',
            definition: 'Смарт-контракт — це автономний програмний код у блокчейні, який автоматично виконує умови угоди без юристів, банків чи довіри до контрагента. Це фундамент децентралізованих бірж (DEX), кредитних протоколів DeFi та Web3-гаманців.',
            example: 'При обміні TON на USDT через DEX смарт-контракт миттєво відправляє вам USDT в ту ж секунду, коли отримує ваші TON.',
            visualType: 'NONE'
        },
        {
            id: 'stablecoins_intro',
            term: 'Стейблкоїни (USDT, USDC): Цифровий Долар трейдера',
            category: 'BASICS',
            definition: 'Криптовалюти зі стабільним курсом 1:1 до долара США, забезпечені реальними казначейськими облігаціями США та грошовими резервами. Стейблкоїни є головною базовою валютою трейдера для фіксації прибутку та захисту депозиту під час обвалів ринку.',
            example: 'Коли Bitcoin досяг цілі $68,000, трейдер продав BTC за USDT і зберіг прибуток у цифровому доларі під час корекції ринку на -15%.',
            visualType: 'NONE'
        },
        {
            id: 'wallets_storage',
            term: 'Гаманці: Холодні, Гарячі та Захист Сід-фрази (Seed Phrase)',
            category: 'SECURITY',
            definition: '«Not your keys, not your coins». Зберігання коштів на біржі (Custodial) означає, що ключами володіє біржа. Некастодіальні гаманці (Tonkeeper, MetaMask, Trust Wallet) та апаратні холодні гаманці (Ledger, Trezor) дають вам 100% контроль через секретну фразу з 12 або 24 слів.',
            example: 'Тримаю 80% довгострокового капіталу на холодному гаманці Ledger, а 20% робочого торгового депозиту — на біржі.',
            visualType: 'NONE',
            videoData: {
                youtubeId: 'd8IBpfs9bf4',
                title: 'What are Crypto Wallets｜Explained for beginners',
                duration: '5:12',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                fallbackUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній матеріал Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Ніколи не зберігайте сід-фразу на комп\'ютері, у хмарі, Telegram-обраному чи у вигляді скріншота в телефоні.',
                    'Запишіть 12–24 слова виключно на папері або металевій пластині і сховайте в надійному місці.',
                    'Співробітники підтримки StorkCrypto, Telegram або біржі НІКОЛИ не попросять вашу сід-фразу.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained', badge: '🟡 Binance Гайд' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/crypto/what-is-a-crypto-wallet/', badge: '🟠 Bybit Wallets' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/wallets', badge: '⚫ OKX Web3 Wallets' }
                ]
            }
        },
        {
            id: 'account_security_2fa',
            term: 'Захист акаунту трейдера: Апаратний 2FA, Білі списки та Anti-Phishing',
            category: 'SECURITY',
            definition: 'Комплексний протокол безпеки біржового рахунку: двофакторна автентифікація виключно через додаток (Google Authenticator / Authy) або ключ YubiKey замість уразливих SMS, увімкнення Anti-Phishing коду в листах та блокування виведення тільки на перевірені адреси (Whitelist).',
            example: 'Завдяки увімкненому 2FA та Whitelist зловмисник не зміг вивести кошти навіть після витоку пароля від пошти.',
            visualType: 'NONE'
        },
        {
            id: 'p2p_trading_guide',
            term: 'P2P Торгівля та Безпека: Як купувати крипту з банківської картки',
            category: 'SECURITY',
            definition: 'Peer-to-Peer (P2P) дозволяє купувати та продавати USDT напряму іншим людям за гривню, долар чи злотий. Біржа заморожує крипту продавця в ескроу-депозиті до моменту підтвердження оплати. Головне правило: відпускайте крипту лише після того, як особисто побачили зараховані гроші в офіційному додатку вашого банку (а не за SMS чи скріншотом у чаті!).',
            example: 'Шахрай надіслав підроблену SMS від імені банку, але продавець зайшов у додаток Monobank, побачив що баланс не змінився, і подав апеляцію, зберігши свої 1,000 USDT.',
            visualType: 'NONE'
        },

        // ==========================================
        // 2. ЩО ТАКЕ ТРЕЙДИНГ, МЕХАНІКА РИНКУ ТА ОРДЕРИ (TRADING)
        // ==========================================
        {
            id: 'spot_vs_futures',
            term: 'Що таке Трейдинг: Long vs Short, Спот проти Ф\'ючерсів',
            category: 'TRADING',
            definition: 'Трейдинг — це системне отримання прибутку на коливаннях ціни за рахунок математичної переваги та контролю ризику. Трейдер може заробляти у два боки: LONG (купівля активу в очікуванні росту ціни) та SHORT (заробіток на падінні ціни). На СПОТОВОМУ ринку (Spot) ви купуєте реальну монету 1:1 без ризику ліквідації. На Ф\'ЮЧЕРСАХ (Futures) ви торгуєте контрактами з кредитним плечем (Leverage), де обов\'язково потрібен Stop-Loss.',
            example: 'LONG на споті: купили 10 SOL по $140 ($1,400) і продали по $168 — чистий прибуток +$280 (+20%) без ризику ліквідації. SHORT на ф\'ючерсах: відкрили шорт BTC від опору $66,000 зі стопом $66,800 і забрали профіт на падінні до $62,500.',
            visualType: 'CHART_TRADING_BASICS',
            videoData: {
                youtubeId: 'URZuENfa8tI',
                title: 'Online Course For Beginners: Trading Fundamentals',
                duration: '7:40',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                fallbackUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній курс Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Початківцям рекомендується відпрацювати дисципліну у Демо-симуляторі та на Спотовому ринку (Spot).',
                    'Ф\'ючерси дозволяють відкривати як Long, так і Short, але вимагають обов\'язкового Stop-Loss у кожній угоді.',
                    'Ніколи не використовуйте екстремальні плечі (25x–100x) — професіонали працюють із консервативним плечем 2x–5x.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners', badge: '🟡 Курс Трейдингу' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/trading/crypto-trading-strategies/', badge: '🟠 Bybit Trading' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/trading-basics', badge: '⚫ OKX Trading Basics' }
                ]
            }
        },
        {
            id: 'orders_guide',
            term: 'Типи біржових ордерів: Market, Limit, Stop-Loss та Take-Profit',
            category: 'TRADING',
            definition: 'Ордер — це ваша команда біржі. 1) MARKET-ордер купує або продає миттєво за поточною ринковою ціною. 2) LIMIT-ордер виставляється в стакан за обраною вами кращою ціною і чекає виконання з нижчою комісією (Maker). 3) STOP-LOSS автоматично закриває угоду з малим контрольованим мінусом, якщо сценарій зламався. 4) TAKE-PROFIT автоматично фіксує ваш прибуток на цільовому рівні.',
            example: 'Поки ви спали, ціна BTC спустилася до вашого Limit Buy ордера на $61,500, відкрила угоду зі Stop-Loss на $60,700, а вранці закрилася по Take-Profit на $64,000 (+$2,500 на 1 BTC).',
            visualType: 'CHART_ORDER_TYPES',
            videoData: {
                youtubeId: 'YqoJ_fOHoH8',
                title: 'Online Course For Beginners: Trading Strategies',
                duration: '8:15',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners',
                fallbackUrl: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Офіційний освітній курс Binance Academy. Не є фінансовою порадою.',
                takeaways: [
                    'Використовуйте Limit-ордери для точного входу від рівнів підтримки та Ордер Блоків без проковзування.',
                    'Виставляйте Stop-Loss і Take-Profit одночасно з відкриттям угоди — ніколи не торгуйте «без стопів».',
                    'Фіксуйте прибуток частинами: 50% обсягу на першій цілі (TP1) і переводьте стоп у беззбиток (Breakeven).'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners', badge: '🟡 Торгові Стратегії' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/trading/crypto-trading-strategies/', badge: '🟠 Bybit Strategies' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/technical-analysis', badge: '⚫ OKX Технічний Аналіз' }
                ]
            }
        },
        {
            id: 'risk_reward_calc',
            term: 'Математика прибутку: Risk-to-Reward (R:R 1:3) та Розмір Позиції',
            category: 'TRADING',
            definition: 'Головний секрет професійного трейдингу полягає не у вгадуванні 100% угод, а в асиметрії ризику до прибутку (Risk/Reward Ratio). Відкриваючи угоди зі співвідношенням R:R 1:3 (де потенційний прибуток утричі більший за ризик по стоп-лоссу), одна успішна угода перекриває три стоп-лосси поспіль.',
            example: 'Депозит $2,000. Ризик на угоду 1% = $20. Ціль прибутку (3R) = +$60. Із 10 угод 5 закрилися по стопу (-$100) і 5 по тейку (+$300). Чистий прибуток = +$200 (+10% до депозиту) при лише 50% вгадувань!',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'orderbook_depth',
            term: 'Біржовий стакан (Order Book), Ліквідність та Спуфінг',
            category: 'TRADING',
            definition: 'Біржовий стакан показує реальні лімітні заявки покупців (Bids — зелена зона знизу) та продавців (Asks — червона зона зверху). Великі гравці інколи використовують «Спуфінг» — виставляють гігантську фальшиву стіну на 500 BTC, щоб змусити натовп продавати або купувати, і миттєво прибирають її за секунду до підходу ціни.',
            example: 'Побачивши в стакані щільну стіну заявок на купівлю 1,200 ETH на рівні $2,400, яка не зникала при ударах ринку, трейдер зайшов у лонг із коротким стопом за цю стіну.',
            visualType: 'NONE'
        },

        // ==========================================
        // 3. ПОВНА ЕНЦИКЛОПЕДІЯ РИНКОВИХ ПАТЕРНІВ ТА SMART MONEY (PATTERNS — 15 МОДЕЛЕЙ)
        // ==========================================
        {
            id: 'pinbar_hammer',
            term: '1. Бичачий Молот та Пін-бар (Hammer / Pin Bar Rejection)',
            category: 'PATTERNS',
            definition: 'Один із найнадійніших свічкових патернів розвороту на рівні підтримки. Має маленьке тіло у верхній третині свічки та довгий нижній ґніт (тінь), який мінімум у 2.5–3 рази довший за тіло. Анатомія: продавці спробували продавити ринок униз, але великі лімітні покупці агресивно викупили весь обсяг і закрили свічку біля максимуму.',
            example: 'На графіку BTC/USDT 4H ціна торкнулася підтримки $60,000, намалювала Пін-бар із тінню до $59,100 і закрилася на $60,350. Вхід у лонг на $60,400, Стоп за тінь $58,950, Тейк-профіт $64,500 (R:R 1:2.8, угода закрита в +$4,100 на 1 BTC).',
            visualType: 'CANDLE_HAMMER'
        },
        {
            id: 'engulfing',
            term: '2. Бичаче Поглинання (Bullish Engulfing)',
            category: 'PATTERNS',
            definition: 'Потужна двосвічкова формація розвороту дна. Після серії зниження біля рівня підтримки формується червона свічка, а наступна повнотіла зелена свічка своїм тілом повністю перекриває (поглинає) тіло попередньої червоної свічки на підвищеному обсязі торгів.',
            example: 'ETH/USDT 1H на рівні підтримки $2,450 сформував бичаче поглинання зі закриттям на $2,495. Вхід $2,495, Стоп під мінімум свічки $2,435 (-$60), Тейк-профіт на опорі $2,675 (+$180, R:R 1:3.0).',
            visualType: 'CANDLE_ENGULFING'
        },
        {
            id: 'morning_star',
            term: '3. Ранкова Зірка (Morning Star — 3-свічковий розворот)',
            category: 'PATTERNS',
            definition: 'Класичний трисвічковий патерн завершення падіння: 1) довга червона свічка панічного продажу; 2) маленька свічка гальмування («зірка») на самому дні; 3) потужна зелена імпульсна свічка, яка закривається вище середини першої червоної свічки, підтверджуючи вхід великого покупця.',
            example: 'SOL/USDT 4H після падіння до $125 сформував «Ранкову Зірку» з закриттям 3-ї свічки на $133. Лонг від $133, Стоп за дно зірки $123.50, Тейк-профіт $162 (R:R 1:3.0, +21.8% руху).',
            visualType: 'CANDLE_MORNING_STAR'
        },
        {
            id: 'shooting_star',
            term: '4. Падаюча Зірка (Shooting Star — Розворот на вершині)',
            category: 'PATTERNS',
            definition: 'Ведмежий антипод Молота, що з\'являється на вершині росту біля сильного рівня опору. Має маленьке тіло внизу та дуже довгу верхню тінь (ґніт). Показує класичну пастку для запізнілих покупців (FOMO): ціна проколола рівень опору вгору, але продавці миттєво вдарили по стакану і закрили свічку біля мінімуму.',
            example: 'BTC/USDT 4H підійшов до опору $69,500, проколов його тінню до $70,400 і закрився «Падаючою Зіркою» на $68,900. Шорт на пробої мінімуму свічки $68,750, Стоп за верхній ґніт $70,550, Тейк-профіт $63,500 (R:R 1:2.9).',
            visualType: 'CANDLE_SHOOTING_STAR'
        },
        {
            id: 'doji',
            term: '5. Свічка Доджі (Doji — Рівновага та виснаження тренду)',
            category: 'PATTERNS',
            definition: 'Свічка у формі хреста, де ціна відкриття та закриття майже однакові, а зверху і знизу є тіні. Означає момент абсолютної рівноваги та боротьби між покупцями й продавцями. Якщо Доджі з\'являється після тривалого росту на опорі, а наступна свічка закривається червоною — це сильний сигнал до розвороту вниз.',
            example: 'Після +40% ралі TON/USDT на денному графіку біля $7.20 з\'явилася свічка Доджі, а наступний день закрився ведмежим поглинанням нижче $6.85 — чіткий сигнал зафіксувати лонги перед корекцією до $5.60.',
            visualType: 'CANDLE_DOJI'
        },
        {
            id: 'hns',
            term: '6. Голова і Плечі (Head & Shoulders — Головний розворот тренду)',
            category: 'PATTERNS',
            definition: 'Еталонна графічна фігура зламу висхідного тренду. Складається з трьох послідовних вершин: Лівого плеча, вищої Голови (фінального максимуму) та нижчого Правого плеча, які спираються на спільну підтримку — Лінію шиї (Neckline). Нездатність покупців оновити максимум на Правому плечі та пробій Лінії шиї вниз запускають повноцінний ведмежий тренд.',
            example: 'BTC/USDT сформував Ліве плече на $67,000, Голову на $70,000 і Праве плече на $66,800 із Лінією шиї на $64,000. При пробої шиї $63,800 відкрито Шорт зі стопом $67,100 та ціллю на висоту Голови ($6,000 вниз) = Тейк-профіт $58,000.',
            visualType: 'CHART_HEAD_SHOULDERS'
        },
        {
            id: 'double_top',
            term: '7. Подвійна Вершина (Double Top — Формація «M»)',
            category: 'PATTERNS',
            definition: 'Поширений розворотний патерн у формі літери «M» на вершині ринку. Ціна досягає сильного рівня опору (Вершина 1), відкочується до локальної підтримки (Лінії шиї), знову штурмує опір (Вершина 2), але на менших обсягах отримує відсіч. Пробій Лінії шиї вниз завершує формування «M» і дає точку входу в шорт.',
            example: 'ETH/USDT двічі протестував опір $3,550 з проміжним мінімумом (лінією шиї) на $3,350. Після пробою $3,340 вниз ціна відпрацювала повну висоту фігури ($200) до цілі $3,140.',
            visualType: 'CHART_DOUBLE_TOP'
        },
        {
            id: 'double_bottom',
            term: '8. Подвійне Дно (Double Bottom — Формація «W»)',
            category: 'PATTERNS',
            definition: 'Дзеркальна бичача формація у вигляді літери «W» на дні ринку. Продавці двічі намагаються пробити ключовий рівень підтримки (Дно 1 та Дно 2), але обидва рази зустрічають потужний лімітний викуп. Пробій центральної вершини (Лінії шиї) вгору на високому обсязі підтверджує розворот тренду в лонг.',
            example: 'SOL/USDT двічі відскочив від зони підтримки $120 (Дно 1 і Дно 2) з лінією шиї на $135. Вхід у лонг на пробої $136, Стоп $127, Тейк-профіт на висоту «W» (+$15) = $151 (R:R 1:1.7 — або 1:3 при вході від ретесту шиї).',
            visualType: 'CHART_DOUBLE_BOTTOM'
        },
        {
            id: 'bullflag',
            term: '9. Бичачий Прапор (Bull Flag — Імпульс і продовження)',
            category: 'PATTERNS',
            definition: 'Найефективніший патерн продовження сильного тренду. Складається з двох фаз: 1) вертикального імпульсного росту на високих обсягах (Флагшток); 2) короткої похилої консолідації вниз у вузькому паралельному каналі (Полотно прапора), де фіксують прибуток короткострокові гравці. Пробій верхньої межі прапора запускає другий імпульс на висоту першого флагштока.',
            example: 'TON/USDT виріс із $5.00 до $6.20 (+$1.20 Флагшток), після чого 2 дні плавно спускався у прапорі до $5.85. Лонг на пробої прапора по $6.00, Стоп під прапор $5.78, Тейк-профіт = $5.85 + $1.20 = $7.05 (R:R 1:4.7!).',
            visualType: 'CHART_BULL_FLAG'
        },
        {
            id: 'cup_handle',
            term: '10. Чашка з Ручкою (Cup & Handle — Інституційне накопичення)',
            category: 'PATTERNS',
            definition: 'Потужний бичачий патерн середньострокового накопичення, відкритий Вільямом О\'Нілом. Спочатку формується плавне U-подібне дно («Чашка»), де великий капітал скуповує монети без різких стрибків ціни. Біля старого максимуму відбувається короткий фінальний відкат на 15–30% глибини чашки («Ручка») для струшування слабких рук, після чого — вибуховий пробій опору.',
            example: 'На 4H графіку BNB сформував Чашку від $580 до дна $510 і назад до $580, потім намалював Ручку до $560. Вхід на пробої $582, Стоп під Ручку $558, Ціль на глибину Чашки (+$70) = $652 (R:R 1:2.9).',
            visualType: 'CHART_CUP_HANDLE'
        },
        {
            id: 'asc_triangle',
            term: '11. Висхідний Трикутник (Ascending Triangle — Підтискання рівня)',
            category: 'PATTERNS',
            definition: 'Бичача структура стиснення волатильності: зверху розташований чіткий горизонтальний рівень опору, а знизу кожен наступний відкат покупці викуповують усе вище й вище (Higher Lows). Це свідчить про агресивне поглинання лімітних ордерів продавців. Коли пропозиція на рівні закінчується, відбувається різкий пробій угору.',
            example: 'BTC/USDT тричі бився в горизонтальну стелю $65,000, а мінімуми піднімалися: $61,500 → $62,800 → $63,900. Лонг на пробої $65,150 зі стопом за останній мінімум $63,800 дав імпульс до $68,800 (R:R 1:2.7).',
            visualType: 'CHART_ASC_TRIANGLE'
        },
        {
            id: 'desc_triangle',
            term: '12. Низхідний Трикутник (Descending Triangle — Пробій підтримки)',
            category: 'PATTERNS',
            definition: 'Ведмежа дзеркальна модель: знизу є горизонтальний рівень підтримки, але кожен відскок покупців стає все слабшим і нижчим (Lower Highs), формуючи похилу лінію тиску зверху. Постійні удари в один рівень виснажують лімітних покупців і завершуються каскадним пробоєм підтримки вниз.',
            example: 'Альткоїн утримував підтримку $1.00, але максимуми падали: $1.35 → $1.22 → $1.10 → $1.04. На пробої $0.98 вниз спрацював каскад стоп-лоссів, і ціна за годину впала до $0.72 (-26%).',
            visualType: 'CHART_DESC_TRIANGLE'
        },
        {
            id: 'wedge_bull',
            term: '13. Бичачий Спадний Клин (Falling Wedge — Пружина розвороту)',
            category: 'PATTERNS',
            definition: 'Розворотний бичачий патерн: ціна рухається вниз між двома збіжними лініями підтримки та опору. На відміну від трикутника, обидві лінії нахилені вниз, але лінія опору падає крутіше. Це означає, що імпульс продавців затухає з кожною хвилею. Пробій верхньої межі клину вивільняє стиснену пружину вгору.',
            example: 'Після корекції ETH/USDT у спадному клині з $2,800 до $2,380 амплітуда свічок звузилася до $35. Пробій верхньої межі клину на $2,420 зі стопом $2,365 повернув ціну до основи клину на $2,780 (R:R 1:6.5!).',
            visualType: 'CHART_WEDGE_BULL'
        },
        {
            id: 'wedge_bear',
            term: '14. Ведмежий Висхідний Клин (Rising Wedge — Виснаження покупців)',
            category: 'PATTERNS',
            definition: 'Підступний ведмежий патерн: ціна оновлює максимуми всередині двох збіжних ліній, спрямованих угору, але обсяги торгів падають, а кожен новий крок угору стає коротшим. Це ознака дефіциту нових покупців. Пробій нижньої лінії клину призводить до стрімкого вертикального зливу.',
            example: 'BTC/USDT повільно піднімався у висхідному клині з $64,000 до $66,400 на дивергенції RSI. Пробій нижньої межі клину на $65,800 зі стопом $66,500 дав швидкий шорт-рух назад до $63,600 (R:R 1:3.1).',
            visualType: 'CHART_WEDGE_BEAR'
        },
        {
            id: 'smc',
            term: '15. Smart Money Concepts (SMC): Збір Ліквідності (Sweep) та Злам (BOS)',
            category: 'PATTERNS',
            definition: 'Інституційна логіка ринку: щоб великому фонду купити актив на $50 млн без проковзування, йому потрібні зустрічні продажі. Де взяти стільки продавців? Під очевидним рівнем підтримки, де стоять стоп-лосси роздрібних лонгістів (Sell-Side Liquidity $$$). Маркет-мейкер робить хибний прокол рівня вниз (Liquidity Sweep), викуповує всі стопи і різко розвертає ринок угору зі зламом структури (BOS / CHoCH).',
            example: 'Під подвійним дном $60,000 накопичився пул стопів натовпу. Ціна різко проколола рівень до $59,350 (Sweep), за 15 хвилин повернулася вище $60,500 і зламала структуру (BOS) на $61,200. Вхід на відкаті до $60,400 зі стопом $59,300 дав рух до $66,000 (R:R 1:5.1).',
            visualType: 'CHART_SMC'
        },
        {
            id: 'orderblock',
            term: '16. Інституційний Ордер Блок (Order Block / OB)',
            category: 'PATTERNS',
            definition: 'Ордер Блок (OB) — це остання протилежна свічка (ведмежа перед ростом або бичача перед падінням), з якої почався потужний імпульсний рух, що зламав структуру ринку (BOS) та залишив після себе Імбаланс (FVG). У діапазоні цієї свічки залишаються незакриті лімітні ордери інституціоналів. Коли ціна вперше повертається в зону OB (Мітигація), відбувається високоточний реактивний відскок.',
            example: 'На 1H графіку SOL остання червона свічка перед імпульсом зі зламом структури мала діапазон $142.00–$144.00 (Bullish OB). Лімітний ордер на вхід виставлено на $144.00 (або 50% блоку $143.00), Стоп за мінімум блоку $141.60, Тейк-профіт $154.00 (R:R 1:4.2).',
            visualType: 'CHART_OB'
        },
        {
            id: 'fvg',
            term: '17. Імбаланс Ціни (Fair Value Gap / FVG · Рівень 50% CE)',
            category: 'PATTERNS',
            definition: 'Трисвічкова зона цінової неефективності (дисбалансу ліквідності). Виникає при агресивному імпульсі (свічка №2), коли верхня тінь свічки №1 та нижня тінь свічки №3 не перетинаються між собою. Цей порожній простір у стакані притягує ціну під час корекції. Найсильніша точка реакції всередині FVG — його рівна середина 50% (Consequent Encroachment / CE).',
            example: 'При імпульсі BTC на новинах між максимумом 1-ї свічки ($62,000) та мінімумом 3-ї свічки ($63,200) утворився FVG шириною $1,200. Середина FVG (50% CE) = $62,600. На відкаті ціна копійка в копійку торкнулася $62,600 і продовжила ріст до $65,800.',
            visualType: 'CHART_FVG'
        },

        // ==========================================
        // 4. ПСИХОЛОГІЯ ТА ЗАЛІЗНА ДИСЦИПЛІНА (PSYCHOLOGY)
        // ==========================================
        {
            id: 'onepercentrule',
            term: 'Золоте Правило 1% Ризику на Угоду (Захист від розорення)',
            category: 'PSYCHOLOGY',
            definition: 'Математичний закон виживання на ринку: сума, яку ви втратите при спрацюванні Stop-Loss в одній угоді, ніколи не повинна перевищувати 1–2% від вашого загального торгового капіталу. Плутанина між «розміром позиції» та «ризиком на угоду» — головна причина втрати депозитів новачками.',
            example: 'Ваш депозит $1,000. Ризик 1% = максимум $10 втрати при стопі. Якщо від точки входу до вашого Stop-Loss відстань становить 2% руху ціни, то безпечний розмір вашої позиції = $10 / 0.02 = $500 (тобто плече не більше 0.5x–1x!).',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'fomo_psychology',
            term: 'Як перемогти FOMO (Страх пропустити вигоду) та Паніку (FUD)',
            category: 'PSYCHOLOGY',
            definition: 'FOMO (Fear Of Missing Out) змушує людину купувати монету на самій вершині після того, як вона вже виросла на +150%, саме в той момент, коли розумні гроші фіксують прибуток об запізнілих покупців. FUD (Fear, Uncertainty, Doubt) — зворотна паніка на страшних новинах, коли натовп продає активи на самому дні перед розворотом.',
            example: 'Побачивши вертикальну зелену свічку +35% за годину, дисциплінований трейдер НЕ залітає по ринку, а креслить зону FVG / Order Block знизу і чекає спокійного відкату з коротким стопом.',
            visualType: 'NONE'
        },
        {
            id: 'revengetrading',
            term: 'Тильт та Торгівля з Помсти (Revenge Trading): Стоп-кран трейдера',
            category: 'PSYCHOLOGY',
            definition: 'Тильт — це стан емоційного затьмарення після отримання 1–2 стоп-лоссів, коли трейдер намагається «негайно відіграти свої гроші у ринку», подвоює плече і заходить без сетапу. Професійний протокол: після 2 стоп-лоссів за день термінал закривається на 24 години.',
            example: 'Отримавши два планові стопи по -1% (-$20), трейдер спрацював за правилом «2 стопи = перерва до завтра», зберіг 98% депозиту і наступного дня спокійно забрав трейд +4% (+$40).',
            visualType: 'NONE'
        }
    ],

    en: [
        {
            id: 'bitcoin_intro',
            term: 'What is Bitcoin (BTC) — Digital Gold & Halving Cycles',
            category: 'BASICS',
            definition: 'The world\'s first decentralized cryptocurrency created by Satoshi Nakamoto in 2009. Operating without central banks, Bitcoin enforces a strict mathematical supply cap of 21,000,000 BTC and an automated Halving every 210,000 blocks (~4 years) that cuts new supply issuance in half.',
            example: 'Following the 2024 Halving, block rewards dropped from 6.25 to 3.125 BTC while institutional Spot ETF demand pushed BTC above $70,000–$90,000.',
            visualType: 'CHART_BITCOIN_HALVING',
            videoData: {
                youtubeId: 'Wnf2vKG90w8',
                title: 'What is Bitcoin｜Explained For Beginners',
                duration: '6:15',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational course by Binance Academy. Not financial advice.',
                takeaways: [
                    'No central bank can dilute Bitcoin\'s hard-coded 21,000,000 supply limit (over 94% already mined).',
                    'Self-custody empowers holders with sovereign wealth protection.',
                    'Global 24/7 liquidity makes it an institutional hedge against monetary inflation.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-bitcoin', badge: '🟡 Binance Article' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/crypto/what-is-bitcoin-btc/', badge: '🟠 Bybit Learn' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/bitcoin', badge: '⚫ OKX Bitcoin' }
                ]
            }
        },
        {
            id: 'blockchain_basics',
            term: 'What is Blockchain and How It Works',
            category: 'BASICS',
            definition: 'A decentralized, immutable distributed ledger where transactions are grouped into cryptographically linked blocks verified by thousands of independent nodes worldwide.',
            example: 'Settling $50,000 cross-border on-chain takes seconds with under $1 in fees and zero bank intermediaries.',
            visualType: 'NONE',
            videoData: {
                youtubeId: '3rL0OIXbMio',
                title: 'How Does Blockchain Work｜Explained for Beginners',
                duration: '5:42',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational course by Binance Academy. Not financial advice.',
                takeaways: [
                    'Blockchain eliminates intermediaries, lowering settlement fees and counterparty risks.',
                    'Transactions are immutable: once confirmed on-chain, records cannot be altered.',
                    'Security is maintained by global decentralized validator consensus.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work', badge: '🟡 Binance Article' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/blockchain/what-is-blockchain-technology/', badge: '🟠 Bybit Learn' }
                ]
            }
        },
        {
            id: 'cryptocurrency_basics',
            term: 'What is Cryptocurrency, Altcoins & Tokenomics',
            category: 'BASICS',
            definition: 'Digital assets secured by cryptography. Beyond Bitcoin, the ecosystem includes Layer-1 smart contract networks (ETH, SOL, TON), DeFi protocols, and stablecoins. Traders always inspect Market Cap, liquidity, and token unlock schedules.',
            example: 'Checking a token\'s vesting schedule before buying prevents getting dumped on during a 20% VC unlock event.',
            visualType: 'NONE',
            videoData: {
                youtubeId: 'a5XfQWUUZM8',
                title: 'What is Cryptocurrency｜Explained For Beginners',
                duration: '4:45',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational material by Binance Academy.',
                takeaways: [
                    'Cryptocurrencies run on decentralized consensus (Proof-of-Work or Proof-of-Stake).',
                    'Holders control access via private cryptographic keys.',
                    'Market value is driven by real-time order book supply and demand.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-cryptocurrency', badge: '🟡 Official Article' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/blockchain/what-is-cryptocurrency/', badge: '🟠 Bybit Learn' }
                ]
            }
        },
        {
            id: 'mining_intro',
            term: 'Crypto Mining, Proof-of-Work (PoW) & Proof-of-Stake (PoS)',
            category: 'BASICS',
            definition: 'Proof-of-Work (Bitcoin) secures the ledger using computational ASIC hashpower. Proof-of-Stake (Ethereum, TON, Solana) secures the network through validators staking coins as economic collateral.',
            example: 'Staking TON or ETH in a PoS network earns ~3.5–5% APY for helping validate blocks.',
            visualType: 'NONE',
            videoData: {
                youtubeId: '2VtH-XAOjXw',
                title: 'What is Cryptocurrency Mining｜Explained For Beginners',
                duration: '5:30',
                sourceName: 'Binance Academy (Official Video)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-crypto-mining-and-how-does-it-work',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-crypto-mining-and-how-does-it-work',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational material by Binance Academy.',
                takeaways: [
                    'Mining prevents double-spending and secures Bitcoin against 51% attacks.',
                    'Difficulty auto-adjusts every 2016 blocks (~2 weeks).'
                ]
            }
        },
        {
            id: 'ethereum_contracts',
            term: 'Ethereum (ETH), TON, Solana & Smart Contracts',
            category: 'BASICS',
            definition: 'Self-executing code deployed on a blockchain that automatically settles agreements without banks or middlemen—powering DEXs, lending protocols, and Web3 apps.',
            example: 'When swapping TON for USDT on a DEX, the smart contract atomically delivers USDT the instant it receives TON.',
            visualType: 'NONE'
        },
        {
            id: 'stablecoins_intro',
            term: 'Stablecoins (USDT, USDC): The Trader\'s Digital Dollar',
            category: 'BASICS',
            definition: 'Cryptocurrencies pegged 1:1 to the US Dollar and backed by US Treasury bills and cash reserves. Traders use USDT/USDC to lock in profits and sit out market volatility safely.',
            example: 'Selling BTC into USDT at $68,000 target locks in USD gains during a -15% market correction.',
            visualType: 'NONE'
        },
        {
            id: 'wallets_storage',
            term: 'Wallet Security: Cold vs Hot Storage & Seed Phrases',
            category: 'SECURITY',
            definition: 'Hardware cold storage isolates your private keys in an offline enclave, preventing remote draining attacks. Never share or digitally store your 12–24 word seed phrase.',
            example: 'Keep 80% of long-term capital on a cold hardware wallet and 20% active trading margin on an exchange.',
            visualType: 'NONE',
            videoData: {
                youtubeId: 'd8IBpfs9bf4',
                title: 'What are Crypto Wallets — Explained for Beginners',
                duration: '5:12',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                fallbackUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational guide by Binance Academy. Not financial advice.',
                takeaways: [
                    'Never photograph or digitally store your 12-24 word seed phrase.',
                    'Keep your recovery phrase offline on paper or stainless steel.',
                    'Support staff will never ask for your recovery phrase or private keys.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained', badge: '🟡 Binance Guide' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/crypto/what-is-a-crypto-wallet/', badge: '🟠 Bybit Wallets' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/wallets', badge: '⚫ OKX Wallets' }
                ]
            }
        },
        {
            id: 'account_security_2fa',
            term: 'Account Security: Hardware 2FA, Whitelists & Anti-Phishing',
            category: 'SECURITY',
            definition: 'Essential trader hygiene: use Authenticator app or YubiKey 2FA (never SMS), enable withdrawal address whitelisting, and set an Anti-Phishing code on your exchange account.',
            example: 'Withdrawal whitelisting blocks hackers from moving funds even if an email password is leaked.',
            visualType: 'NONE'
        },
        {
            id: 'p2p_trading_guide',
            term: 'P2P Trading & Escrow Safety: Avoiding Fake Receipt Scams',
            category: 'SECURITY',
            definition: 'Peer-to-Peer escrow lets you buy/sell USDT directly for bank transfers. Golden Rule: never release crypto based on an SMS or chat screenshot—always verify settled funds inside your official banking app first.',
            example: 'A scammer sent a forged bank screenshot, but the seller checked their actual bank balance, saw $0 received, and filed an escrow dispute.',
            visualType: 'NONE'
        },
        {
            id: 'spot_vs_futures',
            term: 'What is Trading: Long vs Short, Spot vs Futures Mechanics',
            category: 'TRADING',
            definition: 'Trading is the systematic capture of price movements using statistical edge and strict risk control. You can profit in both directions: LONG (buying an asset to profit as price rises) and SHORT (profiting as price drops). On SPOT you own the actual coin 1:1 with zero liquidation risk. On FUTURES you trade leveraged contracts where a hard Stop-Loss is mandatory.',
            example: 'Spot Long: buy 10 SOL at $140 ($1,400) and sell at $168 for +$280 (+20%) with zero liquidation risk. Futures Short: short BTC at $66,000 resistance with a $66,800 stop-loss and take profit at $62,500.',
            visualType: 'CHART_TRADING_BASICS',
            videoData: {
                youtubeId: 'URZuENfa8tI',
                title: 'Online Course For Beginners: Trading Fundamentals',
                duration: '7:40',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                fallbackUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational course by Binance Academy. Not financial advice.',
                takeaways: [
                    'Beginners should master execution in the Demo Simulator and Spot market before using leverage.',
                    'Always define and place a hard Stop-Loss order at position inception.',
                    'Avoid reckless 25x–100x leverage; professional traders use conservative 2x–5x sizing.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners', badge: '🟡 Trading Guide' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/trading/crypto-trading-strategies/', badge: '🟠 Bybit Learn' }
                ]
            }
        },
        {
            id: 'orders_guide',
            term: 'Order Types: Market, Limit, Stop-Loss & Take-Profit',
            category: 'TRADING',
            definition: 'Market orders execute immediately at current book price. Limit orders rest in the order book at your exact chosen price with lower Maker fees. Stop-Loss caps downside risk automatically, while Take-Profit locks in gains at your target.',
            example: 'A Limit Buy at $61,500 filled overnight with a $60,700 Stop-Loss and hit the $64,000 Take-Profit by morning (+$2,500 per BTC).',
            visualType: 'CHART_ORDER_TYPES',
            videoData: {
                youtubeId: 'YqoJ_fOHoH8',
                title: 'Online Course For Beginners: Trading Strategies',
                duration: '8:15',
                sourceName: 'Binance Academy (Official Course)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners',
                fallbackUrl: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Official educational course by Binance Academy. Not financial advice.',
                takeaways: [
                    'Use Limit orders to avoid slippage and pay lower maker fees.',
                    'Calculate your risk parameter before opening any position.',
                    'Scale out profits systematically using staged Take-Profit targets.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/trading-strategies-for-beginners', badge: '🟡 Trading Strategies' },
                    { name: 'OKX Learn', url: 'https://www.okx.com/en-us/learn/tag/technical-analysis', badge: '⚫ OKX Learn' }
                ]
            }
        },
        {
            id: 'risk_reward_calc',
            term: 'Risk-to-Reward Mathematics (R:R 1:3) & Position Sizing',
            category: 'TRADING',
            definition: 'Profitable trading does not require a 90% win rate—it requires asymmetric Risk-to-Reward (R:R). With a 1:3 R:R setup (risking $1 to make $3), a single winning trade pays for three losses.',
            example: '$2,000 account risking 1% ($20) per trade for a 3R ($60) target: 5 losses (-$100) and 5 wins (+$300) nets +$200 (+10% account growth) at just a 50% win rate.',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'orderbook_depth',
            term: 'Order Book Depth, Liquidity Walls & Spoofing',
            category: 'TRADING',
            definition: 'The Order Book displays live limit buy orders (Bids) and limit sell orders (Asks). Large players sometimes place fake 500 BTC "spoof" walls to manipulate sentiment and pull them milliseconds before price reaches them.',
            example: 'Spotting a genuine 1,200 ETH institutional bid wall absorbing market sells at $2,400 provided a high-conviction long entry.',
            visualType: 'NONE'
        },
        {
            id: 'pinbar_hammer',
            term: '1. Bullish Hammer & Pin Bar Rejection',
            category: 'PATTERNS',
            definition: 'A premier single-candle reversal at support featuring a compact upper body and a long lower rejection tail (2.5x–3x body length), proving buyers aggressively absorbed all selling pressure.',
            example: 'BTC/USDT 4H swept support to $59,100 and closed as a Hammer at $60,350. Long at $60,400, Stop below wick at $58,950, Target $64,500 (R:R 1:2.8).',
            visualType: 'CANDLE_HAMMER'
        },
        {
            id: 'engulfing',
            term: '2. Bullish Engulfing Reversal',
            category: 'PATTERNS',
            definition: 'A two-candle bottom reversal where a full-bodied green candle completely engulfs the prior red candle\'s real body on rising volume, confirming buyers have seized control.',
            example: 'ETH/USDT 1H formed a Bullish Engulfing candle at $2,450 support, closing at $2,495. Long at $2,495, Stop at $2,435, Target $2,675 (R:R 1:3.0).',
            visualType: 'CANDLE_ENGULFING'
        },
        {
            id: 'morning_star',
            term: '3. Morning Star (3-Candle Bottom Reversal)',
            category: 'PATTERNS',
            definition: 'Classic 3-candle bottom pattern: 1) tall bearish sell-off candle, 2) small indecision star at support, 3) strong bullish impulse candle closing above the midpoint of candle #1.',
            example: 'SOL/USDT 4H printed a Morning Star at $125 support, confirming entry at $133 with a $123.50 stop and $162 target (R:R 1:3.0).',
            visualType: 'CANDLE_MORNING_STAR'
        },
        {
            id: 'shooting_star',
            term: '4. Shooting Star (Bearish Top Rejection)',
            category: 'PATTERNS',
            definition: 'The bearish mirror of the Hammer at resistance: a small lower body with a long upper rejection wick that traps late FOMO buyers above resistance before closing near the candle low.',
            example: 'BTC/USDT wicked to $70,400 above $69,500 resistance and closed at $68,900. Short below $68,750 with a $70,550 stop hit the $63,500 target (R:R 1:2.9).',
            visualType: 'CANDLE_SHOOTING_STAR'
        },
        {
            id: 'doji',
            term: '5. Doji Candle (Equilibrium & Trend Exhaustion)',
            category: 'PATTERNS',
            definition: 'A cross-shaped candle where Open and Close prices are virtually identical. When formed at major resistance after an extended rally, it signals buyer exhaustion ahead of a reversal.',
            example: 'After a +40% rally, TON printed a daily Doji at $7.20 resistance followed by a bearish close below $6.85, signaling profit-taking before a pullback to $5.60.',
            visualType: 'CANDLE_DOJI'
        },
        {
            id: 'hns',
            term: '6. Head & Shoulders (Major Trend Reversal)',
            category: 'PATTERNS',
            definition: 'A classic 3-peak reversal pattern (Left Shoulder, higher Head, lower Right Shoulder) resting on a common Neckline. Breaking below the Neckline confirms a structural trend shift from bullish to bearish.',
            example: 'BTC formed Left Shoulder at $67k, Head at $70k, Right Shoulder at $66.8k, and broke the $64k Neckline to reach the $58k measured target.',
            visualType: 'CHART_HEAD_SHOULDERS'
        },
        {
            id: 'double_top',
            term: '7. Double Top (Bearish "M" Reversal)',
            category: 'PATTERNS',
            definition: 'An M-shaped reversal where price fails twice at the same horizontal resistance ceiling on declining volume. A close below the central Neckline trough confirms the breakdown.',
            example: 'ETH rejected twice at $3,550 resistance and broke the $3,350 neckline, fulfilling the $200 measured move down to $3,150.',
            visualType: 'CHART_DOUBLE_TOP'
        },
        {
            id: 'double_bottom',
            term: '8. Double Bottom (Bullish "W" Reversal)',
            category: 'PATTERNS',
            definition: 'A W-shaped accumulation base where buyers defend a major support floor twice. Breaking above the central Neckline peak on expanding volume launches a new uptrend.',
            example: 'SOL defended $120 twice and broke above the $135 neckline on high volume, rallying straight to the $151 measured target.',
            visualType: 'CHART_DOUBLE_BOTTOM'
        },
        {
            id: 'bullflag',
            term: '9. Bull Flag (Impulse & Trend Continuation)',
            category: 'PATTERNS',
            definition: 'A high-momentum continuation setup: a steep vertical rally (Flagpole) followed by a tight, low-volume downward consolidation channel (Flag). Breakout above the upper flag line triggers a second rally equal to the flagpole.',
            example: 'TON rallied from $5.00 to $6.20 (+$1.20 pole), consolidated in a flag to $5.85, and broke out at $6.00 to hit $7.05 (R:R 1:4.7).',
            visualType: 'CHART_BULL_FLAG'
        },
        {
            id: 'cup_handle',
            term: '10. Cup & Handle (Institutional Accumulation)',
            category: 'PATTERNS',
            definition: 'A rounded U-shaped accumulation base (Cup) followed by a shallow final shakeout drift (Handle) right below resistance. Breaking the rim resistance on volume triggers a powerful trend expansion.',
            example: 'BNB formed a 4H Cup from $580 to $510 and back, printed a Handle at $560, and broke $582 to reach the $652 measured objective.',
            visualType: 'CHART_CUP_HANDLE'
        },
        {
            id: 'asc_triangle',
            term: '11. Ascending Triangle (Resistance Compression)',
            category: 'PATTERNS',
            definition: 'Flat horizontal overhead resistance met by rising higher swing lows. Buyers systematically absorb limit sell supply at the ceiling until an upside breakout occurs.',
            example: 'BTC tested $65,000 resistance three times while printing higher lows ($61.5k → $62.8k → $63.9k) before breaking out to $68,800.',
            visualType: 'CHART_ASC_TRIANGLE'
        },
        {
            id: 'desc_triangle',
            term: '12. Descending Triangle (Support Breakdown)',
            category: 'PATTERNS',
            definition: 'Flat horizontal support floor pressed by progressively lower swing highs. Seller pressure exhausts limit bids at the floor, resulting in a sharp breakdown.',
            example: 'Repeated lower highs pressing onto $1.00 horizontal support exhausted buyers and triggered a fast breakdown to $0.72.',
            visualType: 'CHART_DESC_TRIANGLE'
        },
        {
            id: 'wedge_bull',
            term: '13. Bullish Falling Wedge (Spring Reversal)',
            category: 'PATTERNS',
            definition: 'Price drifts down inside two converging trendlines as selling momentum compresses like a coiled spring. Breaking above the upper wedge line sparks a swift bullish reversal.',
            example: 'ETH compressed inside a falling wedge down to $2,380, broke the upper line at $2,420 with a $2,365 stop, and rallied to $2,780 (R:R 1:6.5).',
            visualType: 'CHART_WEDGE_BULL'
        },
        {
            id: 'wedge_bear',
            term: '14. Bearish Rising Wedge (Buyer Exhaustion)',
            category: 'PATTERNS',
            definition: 'Price grinds higher inside narrowing upward trendlines on fading volume and RSI divergence. Breaking the lower wedge support triggers a rapid sell-off back to the wedge base.',
            example: 'BTC ground up to $66,400 inside a rising wedge, broke support at $65,800, and dropped rapidly to the $63,600 origin.',
            visualType: 'CHART_WEDGE_BEAR'
        },
        {
            id: 'smc',
            term: '15. Smart Money Concepts (SMC): Liquidity Sweep & BOS',
            category: 'PATTERNS',
            definition: 'Institutional framework tracking how market makers engineer false breakdowns below equal lows to sweep retail stop-loss pools ($$$), fill large buy orders, and reverse with a Break of Structure (BOS).',
            example: 'Price swept retail stops below $60,000 down to $59,350, reclaimed $60,500, printed a BOS at $61,200, and offered a pullback entry at $60,400 targeting $66,000 (R:R 1:5.1).',
            visualType: 'CHART_SMC'
        },
        {
            id: 'orderblock',
            term: '16. Institutional Order Block (OB) & Mitigation',
            category: 'PATTERNS',
            definition: 'The final opposite-colored candle prior to an explosive displacement move that breaks market structure (BOS). Unfilled institutional orders sit inside this zone, providing a high-precision entry on first retest.',
            example: 'Price retested a 1H Bullish OB ($142–$144) on SOL with a limit entry at $143.50, stop at $141.60, and rallied to $154.00 (R:R 1:5.5).',
            visualType: 'CHART_OB'
        },
        {
            id: 'fvg',
            term: '17. Fair Value Gap (FVG) & 50% Equilibrium (CE)',
            category: 'PATTERNS',
            definition: 'A 3-candle liquidity imbalance where Candle 1\'s wick and Candle 3\'s wick do not overlap. Price acts like a magnet to rebalance at least 50% (Consequent Encroachment) of the gap before continuing the trend.',
            example: 'Limit buy placed at the 50% midpoint ($62,600) of a $62,000–$63,200 4H FVG filled to the dollar before continuing to $65,800.',
            visualType: 'CHART_FVG'
        },
        {
            id: 'onepercentrule',
            term: 'The 1% Risk Rule (Position Sizing Formula)',
            category: 'PSYCHOLOGY',
            definition: 'Never risk more than 1% to 2% of your total account equity on a single trade\'s Stop-Loss. Position Size = (Account Equity × 1%) ÷ Stop-Loss Distance %.',
            example: 'On a $10,000 account, 1% risk means losing at most $100 if stopped out—protecting you through any 10-trade losing streak.',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'fomo_psychology',
            term: 'Trading Psychology: Overcoming FOMO and Panic FUD',
            category: 'PSYCHOLOGY',
            definition: 'FOMO drives retail traders to chase parabolic green candles right at resistance where institutions take profit. Disciplined traders never chase—they wait for pullbacks into FVG/OB zones.',
            example: 'Instead of market-buying a +35% green candle, wait for a 50% pullback into structural support with a defined invalidation level.',
            visualType: 'NONE'
        },
        {
            id: 'revengetrading',
            term: 'Tilt & Revenge Trading: The 2-Loss Circuit Breaker',
            category: 'PSYCHOLOGY',
            definition: 'Revenge trading is doubling leverage impulsively to "win back" a recent loss—the fastest way to liquidate an account. Enforce a strict circuit breaker: after 2 consecutive stop-losses, close the terminal for 24 hours.',
            example: 'Stopping after two -1% losses preserved 98% of capital, allowing a clear-headed +4% winner the next morning.',
            visualType: 'NONE'
        }
    ],

    pl: [
        {
            id: 'bitcoin_intro',
            term: 'Czym jest Bitcoin (BTC) — Cyfrowe Złoto i Cykle Halvingu',
            category: 'BASICS',
            definition: 'Pierwsza zdecentralizowana kryptowaluta stworzona przez Satoshiego Nakamoto o twardym limicie podaży 21,000,000 BTC oraz automatycznym Halvingu co 210,000 bloków (~4 lata) zmniejszającym nową emisję o połowę.',
            example: 'Po Halvingu w 2024 r. nagroda za blok spadła z 6.25 do 3.125 BTC, a popyt z funduszy Spot ETF wyniósł cenę powyżej $70,000–$90,000.',
            visualType: 'CHART_BITCOIN_HALVING',
            videoData: {
                youtubeId: 'Wnf2vKG90w8',
                title: 'What is Bitcoin｜Explained For Beginners',
                duration: '6:15',
                sourceName: 'Binance Academy (Kurs oficjalny)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-bitcoin',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Oficjalny poradnik Binance Academy. Nie stanowi porady finansowej.',
                takeaways: [
                    'Żaden bank centralny nie może dodrukować monet Bitcoin ponad limit 21,000,000 BTC.',
                    'Ponad 94% wszystkich Bitcoinów zostało już wydobyte.',
                    'Przechowuj długoterminowy Bitcoin na własnym zimnym portfelu sprzętowym.'
                ],
                officialSources: [
                    { name: 'Binance Academy', url: 'https://academy.binance.com/uk/articles/what-is-bitcoin', badge: '🟡 Binance Article' },
                    { name: 'Bybit Learn', url: 'https://learn.bybit.com/crypto/what-is-bitcoin-btc/', badge: '🟠 Bybit Learn' }
                ]
            }
        },
        {
            id: 'blockchain_basics',
            term: 'Czym jest Blockchain i jak działa',
            category: 'BASICS',
            definition: 'Zdecentralizowany, niezmienny rejestr cyfrowy, w którym transakcje łączone są w kryptograficznie zabezpieczone bloki weryfikowane przez tysiące niezależnych węzłów.',
            example: 'Przelew $50,000 w sieci blockchain trwa kilka sekund przy prowizji poniżej $1 bez udziału banków.',
            visualType: 'NONE',
            videoData: {
                youtubeId: '3rL0OIXbMio',
                title: 'How Does Blockchain Work｜Explained for Beginners',
                duration: '5:42',
                sourceName: 'Binance Academy (Kurs oficjalny)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                fallbackUrl: 'https://academy.binance.com/uk/articles/what-is-blockchain-and-how-does-it-work',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Oficjalny poradnik Binance Academy.',
                takeaways: [
                    'Blockchain eliminuje pośredników, obniżając prowizje i przyspieszając rozliczenia.',
                    'Transakcje są publiczne i nieodwracalne.'
                ]
            }
        },
        {
            id: 'cryptocurrency_basics',
            term: 'Kryptowaluty, Altcoiny i Tokenomia',
            category: 'BASICS',
            definition: 'Aktywa cyfrowe zabezpieczone kryptografią: od Bitcoina po sieci smart-kontraktów (ETH, SOL, TON) i protokoły DeFi. Przed zakupem zawsze analizuj kapitalizację (Market Cap), płynność i harmonogram odblokowań (Vesting).',
            example: 'Sprawdzenie kalendarza unlocków chroni przed spadkiem ceny wywołanym odblokowaniem 20% podaży dla funduszy VC.',
            visualType: 'NONE'
        },
        {
            id: 'mining_intro',
            term: 'Mining, Proof-of-Work (PoW) oraz Proof-of-Stake (PoS)',
            category: 'BASICS',
            definition: 'Proof-of-Work (Bitcoin) zabezpiecza sieć mocą obliczeniową koparek ASIC. Proof-of-Stake (Ethereum, TON, Solana) opiera bezpieczeństwo na walidatorach blokujących monety w stakingu.',
            example: 'Staking TON lub ETH przynosi ~3.5–5% rocznie za wspieranie konsensusu sieci.',
            visualType: 'NONE'
        },
        {
            id: 'ethereum_contracts',
            term: 'Ethereum (ETH), TON, Solana i Smart Kontrakty',
            category: 'BASICS',
            definition: 'Autonomiczne programy na blockchainie wykonujące warunki umowy automatycznie bez pośredników — fundament giełd DEX i DeFi.',
            example: 'Podczas wymiany TON na USDT na DEX smart kontrakt rozlicza transakcję w ułamku sekundy.',
            visualType: 'NONE'
        },
        {
            id: 'stablecoins_intro',
            term: 'Stablecoiny (USDT, USDC): Cyfrowy Dolar Tradera',
            category: 'BASICS',
            definition: 'Kryptowaluty powiązane 1:1 z dolarem USA, zabezpieczone obligacjami skarbowymi i gotówką. Służą do bezpiecznej realizacji zysków i ochrony kapitału podczas spadków.',
            example: 'Sprzedaż BTC do USDT na poziomie $68,000 zabezpiecza zysk w dolarze przed korektą rynku.',
            visualType: 'NONE'
        },
        {
            id: 'wallets_storage',
            term: 'Portfele Krypto: Zimne vs Gorące i Ochrona Frazy Seed',
            category: 'SECURITY',
            definition: 'Fizyczne portfele sprzętowe (Ledger, Trezor) trzymają klucze prywatne całkowicie offline. Nigdy nie zapisuj 12–24 słów frazy seed w chmurze ani jako zdjęcia w telefonie.',
            example: '80% kapitału długoterminowego na portfelu sprzętowym, 20% depozytu roboczego na giełdzie.',
            visualType: 'NONE',
            videoData: {
                youtubeId: 'd8IBpfs9bf4',
                title: 'What are Crypto Wallets — Explained for Beginners',
                duration: '5:12',
                sourceName: 'Binance Academy (Kurs oficjalny)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                fallbackUrl: 'https://academy.binance.com/uk/articles/crypto-wallet-types-explained',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Oficjalny poradnik Binance Academy.',
                takeaways: [
                    'Nigdy nie rób zdjęć i nie zapisuj 12-24 słów w chmurze lub telefonie.',
                    'Zapisz frazę seed na papierze lub tytanie i schowaj w bezpiecznym miejscu.'
                ]
            }
        },
        {
            id: 'account_security_2fa',
            term: 'Bezpieczeństwo Konta: Sprzętowe 2FA, Whitelisty i Anti-Phishing',
            category: 'SECURITY',
            definition: 'Obowiązkowy standard ochrony: aplikacja Authenticator lub klucz YubiKey zamiast SMS, biała lista adresów wypłat (Whitelist) oraz kod antyphishingowy.',
            example: 'Biała lista adresów blokuje wypłatę środków przez hakera nawet po wycieku hasła.',
            visualType: 'NONE'
        },
        {
            id: 'p2p_trading_guide',
            term: 'Handel P2P i Bezpieczeństwo Escrow',
            category: 'SECURITY',
            definition: 'Kupno i sprzedaż krypto bezpośrednio za przelew bankowy pod ochroną Escrow giełdy. Złota zasada: zwalniaj krypto wyłącznie po sprawdzeniu zaksięgowanych pieniędzy w aplikacji swojego banku.',
            example: 'Oszust przesłał podrobione potwierdzenie PDF, lecz sprzedawca sprawdził saldo w aplikacji banku i zgłosił spór Escrow.',
            visualType: 'NONE'
        },
        {
            id: 'spot_vs_futures',
            term: 'Czym jest Trading: Long vs Short, Rynek Spot a Futures',
            category: 'TRADING',
            definition: 'Trading to systematyczne zarabianie na ruchach cenowych dzięki przewadze statystycznej i kontroli ryzyka. Możesz zarabiać w obie strony: LONG (kupno pod wzrost ceny) oraz SHORT (zarabianie na spadku ceny). Na rynku SPOT kupujesz fizyczną monetę 1:1 bez ryzyka likwidacji. Na FUTURES handlujesz kontraktami z dźwignią, gdzie Stop-Loss jest obowiązkowy.',
            example: 'Long na Spocie: zakup 10 SOL po $140 i sprzedaż po $168 daje +$280 (+20%) bez ryzyka likwidacji. Short na Futures: wejście od oporu $66,000 ze stopem $66,800 i realizacją zysku na $62,500.',
            visualType: 'CHART_TRADING_BASICS',
            videoData: {
                youtubeId: 'URZuENfa8tI',
                title: 'Online Course For Beginners: Trading Fundamentals',
                duration: '7:40',
                sourceName: 'Binance Academy (Kurs oficjalny)',
                provider: 'binance',
                spokenLanguage: 'en',
                subtitleLanguages: ['uk', 'en'],
                officialArticleUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                fallbackUrl: 'https://academy.binance.com/uk/articles/a-complete-guide-to-cryptocurrency-trading-for-beginners',
                sourceVerifiedAt: '2026-09-28',
                embedStatus: 'verified',
                disclaimer: 'Oficjalny kurs Binance Academy.',
                takeaways: [
                    'Początkujący powinni zaczynać od Symulatora Demo oraz rynku Spot.',
                    'Na kontraktach Futures bezwzględnie ustawiaj zlecenie Stop-Loss.',
                    'Unikaj wysokiej dźwigni (25x-100x) — profesjonaliści stosują 2x-5x.'
                ]
            }
        },
        {
            id: 'orders_guide',
            term: 'Typy Zleceń: Market, Limit, Stop-Loss i Take-Profit',
            category: 'TRADING',
            definition: 'Market realizuje transakcję natychmiast po cenie rynkowej. Limit czeka w arkuszu zleceń na wybraną przez Ciebie cenę z niższą prowizją. Stop-Loss automatycznie ucina stratę, a Take-Profit realizuje zysk na celu.',
            example: 'Zlecenie Limit Buy na BTC po $61,500 ze Stop-Lossem $60,700 i Take-Profitem $64,000 zrealizowało +$2,500 zysku.',
            visualType: 'CHART_ORDER_TYPES'
        },
        {
            id: 'risk_reward_calc',
            term: 'Matematyka Zysku: Stosunek Ryzyko/Zysk (R:R 1:3)',
            category: 'TRADING',
            definition: 'Kluczem do zyskownego tradingu jest asymetria R:R 1:3 (potencjalny zysk 3 razy większy niż ryzyko Stop-Loss). Jedna zyskowna transakcja pokrywa trzy straty i zostawia czysty zysk.',
            example: 'Przy ryzyku $20 i celu $60 (1:3), nawet przy 50% skuteczności na 10 transakcji zarabiasz netto +$200.',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'orderbook_depth',
            term: 'Arkusz Zleceń (Order Book), Płynność i Spoofing',
            category: 'TRADING',
            definition: 'Arkusz zleceń pokazuje aktualne oferty kupna (Bids) i sprzedaży (Asks). Duzi gracze czasem wystawiają fałszywe ściany zleceń (Spoofing), które znikają tuż przed podejściem ceny.',
            example: 'Prawdziwa ściana kupna 1,200 ETH na poziomie $2,400 potwierdziła silną obronę wsparcia.',
            visualType: 'NONE'
        },
        {
            id: 'pinbar_hammer',
            term: '1. Młot Byczy i Formacja Pin Bar (Odrzucenie Ceny)',
            category: 'PATTERNS',
            definition: 'Świeca odwrócenia na wsparciu z małym korpusem u góry i długim dolnym knotem (min. 2.5x długości korpusu), oznaczająca agresywne wykupienie dołka przez popyt.',
            example: 'Pin bar na wsparciu $60,000 BTC/USDT dał wejście po $60,400 ze stopem $58,950 i celem $64,500 (R:R 1:2.8).',
            visualType: 'CANDLE_HAMMER'
        },
        {
            id: 'engulfing',
            term: '2. Objęcie Bycze (Bullish Engulfing)',
            category: 'PATTERNS',
            definition: 'Dwuswiecowa formacja odwrócenia, w której pełna zielona świeca całkowicie pokrywa korpus poprzedniej czerwonej świecy na podwyższonym wolumenie.',
            example: 'Objęcie bycze na ETH/USDT przy wsparciu $2,450 dało ruch do $2,675 przy stopie pod $2,435 (R:R 1:3.0).',
            visualType: 'CANDLE_ENGULFING'
        },
        {
            id: 'morning_star',
            term: '3. Gwiazda Poranna (Morning Star — Odwrócenie z 3 świec)',
            category: 'PATTERNS',
            definition: 'Trzyświecowa formacja dna: 1) duża czerwona świeca spadkowa, 2) mała świeca zatrzymania na wsparciu, 3) silna zielona świeca zamykająca się powyżej połowy pierwszej.',
            example: 'Gwiazda Poranna na SOL przy $125 potwierdziła wejście po $133 z celem $162 (R:R 1:3.0).',
            visualType: 'CANDLE_MORNING_STAR'
        },
        {
            id: 'shooting_star',
            term: '4. Spadająca Gwiazda (Shooting Star — Odwrócenie na szczycie)',
            category: 'PATTERNS',
            definition: 'Spadkowy odpowiednik Młota na oporze: mały korpus u dołu i długi górny knot pokazujący pułapkę na kupujących i silne odrzucenie ceny w dół.',
            example: 'Spadająca Gwiazda na BTC przy oporze $70,000 dała sygnał short poniżej $68,750 z celem $63,500.',
            visualType: 'CANDLE_SHOOTING_STAR'
        },
        {
            id: 'doji',
            term: '5. Świeca Doji (Równowaga i Wyczerpanie Trendu)',
            category: 'PATTERNS',
            definition: 'Świeca, w której cena otwarcia i zamknięcia są niemal równe. Po silnym wzroście na oporze sygnalizuje wyczerpanie siły kupujących.',
            example: 'Doji na dziennym wykresie TON przy $7.20 ostrzegło przed korektą do $5.60.',
            visualType: 'CANDLE_DOJI'
        },
        {
            id: 'hns',
            term: '6. Głowa i Ramiona (Head & Shoulders)',
            category: 'PATTERNS',
            definition: 'Klasyczna formacja odwrócenia trendu z trzema szczytami (Lewe ramię, wyższa Głowa, Prawe ramię). Przebicie Linii szyi w dół potwierdza przejście w trend spadkowy.',
            example: 'Wybicie linii szyi $64,000 na BTC po uformowaniu Głowy na $70,000 zrealizowało cel spadkowy na $58,000.',
            visualType: 'CHART_HEAD_SHOULDERS'
        },
        {
            id: 'double_top',
            term: '7. Podwójny Szczyt (Double Top — Formacja «M»)',
            category: 'PATTERNS',
            definition: 'Formacja odwrócenia w kształcie litery «M», gdzie cena dwukrotnie odbija się od tego samego oporu, a następnie przebija linię szyi w dół.',
            example: 'Dwukrotne odrzucenie ETH od $3,550 i przebicie linii szyi $3,350 dało spadek do $3,150.',
            visualType: 'CHART_DOUBLE_TOP'
        },
        {
            id: 'double_bottom',
            term: '8. Podwójne Dno (Double Bottom — Formacja «W»)',
            category: 'PATTERNS',
            definition: 'Bycza formacja «W» na wsparciu: dwukrotna obrona dołka i wybicie linii szyi w górę na rosnącym wolumenie.',
            example: 'Podwójne dno SOL na $120 i wybicie linii szyi $135 uruchomiło wzrost do $151.',
            visualType: 'CHART_DOUBLE_BOTTOM'
        },
        {
            id: 'bullflag',
            term: '9. Flaga Byka (Bull Flag — Kontynuacja Wzrostu)',
            category: 'PATTERNS',
            definition: 'Formacja kontynuacji trendu: po stromym wzroście (Maszcie) następuje krótka korekta w nachylonym kanale (Fladze), zakończona wybiciem w górę o wysokość masztu.',
            example: 'Po wzroście TON z $5.00 do $6.20 i korekcie we fladze do $5.85, wybicie $6.00 dało ruch do $7.05.',
            visualType: 'CHART_BULL_FLAG'
        },
        {
            id: 'cup_handle',
            term: '10. Filiżanka z Uchem (Cup & Handle)',
            category: 'PATTERNS',
            definition: 'Zaokrąglona baza akumulacji (Filiżanka) oraz płytka korekta pod oporem (Ucho), po której następuje dynamiczne wybicie górą.',
            example: 'Wybicie z formacji Filiżanki z Uchem na BNB powyżej $582 zrealizowało cel $652.',
            visualType: 'CHART_CUP_HANDLE'
        },
        {
            id: 'asc_triangle',
            term: '11. Trójkąt Zwyżkujący (Ascending Triangle)',
            category: 'PATTERNS',
            definition: 'Płaski opór od góry oraz coraz wyższe dołki od dołu (Higher Lows) świadczące o presji kupujących prowadzącej do wybicia oporu w górę.',
            example: 'Podchodzące dołki pod oporem $65,000 na BTC doprowadziły do wybicia i rajdu na $68,800.',
            visualType: 'CHART_ASC_TRIANGLE'
        },
        {
            id: 'desc_triangle',
            term: '12. Trójkąt Zniżkujący (Descending Triangle)',
            category: 'PATTERNS',
            definition: 'Płaskie wsparcie od dołu i coraz niższe szczyty (Lower Highs) wywierające presję podażową aż do przebicia wsparcia w dół.',
            example: 'Seria niższych szczytów nad wsparciem $1.00 zakończyła się przebiciem poziomu i spadkiem do $0.72.',
            visualType: 'CHART_DESC_TRIANGLE'
        },
        {
            id: 'wedge_bull',
            term: '13. Byczy Klin Zniżkujący (Falling Wedge)',
            category: 'PATTERNS',
            definition: 'Cena opada w zwężającym się klinie, co oznacza wygasanie impetu sprzedających i sprężynę gotową do wybicia w górę.',
            example: 'Wybicie górą z klina zniżkującego na ETH przy $2,420 dało ruch powrotny do $2,780 (R:R 1:6.5).',
            visualType: 'CHART_WEDGE_BULL'
        },
        {
            id: 'wedge_bear',
            term: '14. Spadkowy Klin Zwyżkujący (Rising Wedge)',
            category: 'PATTERNS',
            definition: 'Cena rośnie w zwężającym się kanale przy malejącym wolumenie. Przebicie dolnej linii klina uruchamia gwałtowny spadek.',
            example: 'Przebicie dolnej krawędzi klina zwyżkującego na BTC przy $65,800 sprowadziło cenę do $63,600.',
            visualType: 'CHART_WEDGE_BEAR'
        },
        {
            id: 'smc',
            term: '15. Smart Money Concepts (SMC): Liquidity Sweep & BOS',
            category: 'PATTERNS',
            definition: 'Metodologia śledzenia instytucjonalnych polowań na płynność: fałszywe przebicie dołka zbiera stop-lossy detalistów (Sweep $$$), po czym następuje gwałtowny wzrost i przełamanie struktury (BOS).',
            example: 'Zebranie stopów poniżej $60,000 (do $59,350) i szybki BOS powyżej $61,200 dały wejście na korekcie z celem $66,000.',
            visualType: 'CHART_SMC'
        },
        {
            id: 'orderblock',
            term: '16. Instytucjonalny Order Block (OB)',
            category: 'PATTERNS',
            definition: 'Ostatnia świeca spadkowa przed silnym impulsem wzrostowym łamiącym strukturę (BOS). Przy pierwszym powrocie ceny w tę strefę następuje precyzyjna reakcja kupujących.',
            example: 'Retest strefy Bullish OB ($142–$144) na SOL ze stopem $141.60 przyniósł wzrost do $154.00 (R:R 1:5.5).',
            visualType: 'CHART_OB'
        },
        {
            id: 'fvg',
            term: '17. Luka Wartości Godziwej (Fair Value Gap / FVG)',
            category: 'PATTERNS',
            definition: 'Trzyświecowa luka płynności pomiędzy knotem 1. i 3. świecy. Cena wraca jak magnes, by wypełnić 50% tej strefy (CE) przed kontynuacją ruchu.',
            example: 'Wejście Limit na poziomie 50% strefy FVG ($62,600) na BTC idealnie złapało dołek korekty przed ruchem na $65,800.',
            visualType: 'CHART_FVG'
        },
        {
            id: 'onepercentrule',
            term: 'Zasada 1% Ryzyka na Transakcję',
            category: 'PSYCHOLOGY',
            definition: 'Maksymalna strata przy uderzeniu w Stop-Loss nigdy nie powinna przekraczać 1–2% całego kapitału inwestycyjnego.',
            example: 'Przy kapitale $10,000 maksymalna strata na jedną transakcję jest ściśle ograniczona do $100.',
            visualType: 'CHART_RISK_REWARD'
        },
        {
            id: 'fomo_psychology',
            term: 'Psychologia Rynku: Jak Opanować FOMO i Panikę (FUD)',
            category: 'PSYCHOLOGY',
            definition: 'FOMO to emocjonalne kupowanie na szczycie po wielkich zielonych świecach. Profesjonalny trader nigdy nie goni ceny — czeka na korektę do strefy OB/FVG.',
            example: 'Zamiast kupować po +35% wzroście, poczekaj na spokojny retest wsparcia z krótkim stopem.',
            visualType: 'NONE'
        },
        {
            id: 'revengetrading',
            term: 'Tilt i Handel z Zemsty (Revenge Trading)',
            category: 'PSYCHOLOGY',
            definition: 'Próba natychmiastowego odegrania się po stracie poprzez zwiększanie dźwigni. Zasada bezpieczeństwa: po 2 stop-lossach z rzędu zamknij terminal na 24 godziny.',
            example: 'Przerwa po dwóch stratach po -1% uchroniła kapitał przed emocjonalnym wyzerowaniem konta.',
            visualType: 'NONE'
        }
    ]
};
