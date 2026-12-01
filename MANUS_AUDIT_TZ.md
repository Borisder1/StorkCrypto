# ТЗ для Manus-агента: Глобальний Live-аудит безпеки, платежів і UX (StorkCrypto на Cloudflare Pages)

**Роль і мета:**
Ти — Senior AppSec & QA інженер. Проведи повний black-box + browser/network аудит продакшн-застосунку **StorkCrypto** (Telegram Mini App + PWA), розгорнутого на **Cloudflare Pages + Cloudflare Pages Functions**.
URL проєкту: `[ВСТАВ СВІЙ CLOUDFLARE URL, напр. https://storkcrypto.pages.dev]`

**Правила аудиту:**
- Перевіряй реально через браузер (Desktop + Mobile `375×812` + емуляція Telegram WebApp) та HTTP-запити (`curl` / `fetch`).
- Нічого не вигадуй: для кожного бага додавай **кроки відтворення, HTTP статус / скріншот / Console-лог, рівень критичності (`P0` / `P1` / `P2`) і точну рекомендацію фіксу**.
- Окремо перевір, чи не ламається обов’язковий 6.5с `LoadingScreen`.

---

## Блок 1. Безпека Cloudflare Pages, Headers, CSP та витоки секретів (P0)

1. **Заголовки та CSP (`_headers`):**
   - Перевір реальні HTTP response headers на головній сторінці, `/assets/*`, `/sw.js` та `/api/*`.
   - Пройди всі екрани застосунку й збери всі **CSP violations** у Console. Особливо перевір, чи не блокується `https://fapi.binance.com` (Funding Rate / Open Interest), Binance WebSocket, TonAPI, TonConnect bridge, YouTube oEmbed/embeds.
   - Перевір `Cache-Control` для всіх `/api/*` ендпоінтів — жоден API-маршрут (особливо `/api/me/subscription` та `/api/payments/stars/status`) не має кешуватися Cloudflare Edge (`must be no-store`).
2. **CORS Bypass Audit:**
   - Надішли запити до `/api/payments/stars/create`, `/api/payments/stars/status`, `/api/payments/stars/webhook`, `/api/payment/verify`, `/api/payment/intent`, `/api/chat` із підробленими заголовками `Origin: https://evil-telegram.org`, `Origin: https://attacker.com`.
   - Перевір, чи не проходить перевірка через наївний суфікс `.endsWith('telegram.org')` та чи не повертається `Access-Control-Allow-Origin: *` разом із чутливими даними.
3. **Конфлікти роутів та legacy-ендпоінти на Cloudflare:**
   - Перевір поведінку всіх маршрутів:
     - `POST /api/chat` (чи не конфліктують `chat.js` і `chat.ts`, як обробляється невалідний JSON → має бути `400`, чи не витікають назви моделей/стектрейси/ключі при `503`).
     - `POST /api/payment/create-invoice` (legacy) vs `POST /api/payments/stars/create` і `POST /api/payments/stars/create-link`.
     - `GET /api/subscription/status` vs `GET /api/me/subscription`.
     - `POST /api/validate` — перевір, чи цей роут досі активний і чи не має дір авторизації.
4. **Скан клієнтського бандлу на секрети:**
   - Проскануй усі завантажені `.js` файли з `/assets/*` на наявність `TELEGRAM_BOT_TOKEN`, `SUPABASE_SERVICE_ROLE`, `NVIDIA_API_KEY`, `GEMINI_API_KEY`, `TONAPI_KEY`, особистих email або захардкоджених адмін-паролів.
5. **Клієнтська ескалація привілеїв (LocalStorage / DevTools):**
   - Зміни в `localStorage` (`stork-storage-v10`) поля `role: 'ADMIN'`, `subscriptionTier: 'WHALE'`, `isPro: true`, `demoBalance: 99999999` і перезавантаж сторінку.
   - Зафіксуй: чи скидається непідтверджена роль `ADMIN` та чи відкриваються платні PRO-сигнали/функції без підтвердження від `/api/me/subscription`.

---

## Блок 2. Глибокий аудит платежів: Telegram Stars (`XTR`) та TON / Gram (P0)

1. **Telegram Stars (`XTR`) — авторизація та цілісність ціни:**
   - Виклич `POST /api/payments/stars/create` **без** `Authorization: tma <initData>`, із простроченим або підробленим `initData` (змінений `user.id` або `hash`). Очікувано: суворий **`401`**, жодного fallback-користувача.
   - Спробуй підмінити ціну/тариф у тілі запиту (`amount: 1`, `plan: 'whale_monthly'`, `currency: 'USD'`). Перевір, що ціна формується **виключно на сервері** (`250 XTR` для PRO, `500 XTR` для WHALE).
   - Перевір `POST /api/payments/stars/create-link` (зовнішній браузер без TMA): чи генерується реальний робочий Telegram invoice link (`https://t.me/$...` від Bot API `createInvoiceLink`), а не фіктивна заглушка, та чи працює polling статусу.
2. **Webhook та ідемпотентність Stars (`/api/payments/stars/webhook`):**
   - Надішли підроблений `POST /api/payments/stars/webhook` із `successful_payment` **без** `X-Telegram-Bot-Api-Secret-Token` і з неправильним токеном. Перевір, чи відхиляється запит на проді (критично перевірити, що `TELEGRAM_WEBHOOK_SECRET` реально заданий у Cloudflare env).
   - Перевір обробку `pre_checkout_query` (час відповіді `< 10с`, перевірка `currency === 'XTR'` і збігу `amount`).
   - Перевір **IDOR** на `GET /api/payments/stars/status?orderId=...`: чи повертається `401` без авторизації, `403` при спробі прочитати чужий `orderId`, `404` для неіснуючого (і що це JSON, а не HTML SPA fallback!).
   - Перевір повторну відправку одного й того самого `telegram_payment_charge_id` (ідемпотентність — підписка не має подовжуватися двічі).
3. **Стійкість стану між Cloudflare Workers Isolates (Persistence):**
   - Створи ордер (`/api/payments/stars/create-link`) і платіжний інтент (`/api/payment/intent`), почекай 1–2 хвилини / відкрий з іншої локації і перевір статус ордера та валідацію інтенту.
   - Мета: виявити, чи ордери/інтенти реально пишуться в **Supabase / KV / D1**, чи губляться в оперативній пам’яті Worker-ізоляту (`Map`).
4. **TON Connect & On-chain оплата (та перевірка Gram):**
   - Перевір `GET /tonconnect-manifest.json` та `/icon-180.png`: статус `200`, `Content-Type: image/png` (не JPEG/HTML), наявність `Access-Control-Allow-Origin: *`, реальна доступність `termsOfUseUrl` і `privacyPolicyUrl` (не 404).
   - Перевір `POST /api/payment/intent`: чи повертає реальну адресу `ADMIN_TREASURY_WALLET`, коректну суму в наноТОНах і унікальний `comment` / `intentId`.
   - Перевір `POST /api/payment/verify`:
     - Чи можна просунути фейковий `txHash` / порожній `boc`?
     - **Replay Attack:** чи можна повторно відправити один і той самий старий підтверджений `txHash` (чужий або свій) для отримання нової підписки іншому акаунту?
     - Чи перевіряється на сервері саме **отримувач (treasury wallet), сума та коментар (`intentId`)**, а не лише факт існування транзакції в мережі TON?
   - Перевір у UI (`SubscriptionModal` + `PortfolioScreen`):
     - Автоматичне закриття TON Wallet Picker після підключення гаманця (без завислого оверлею).
     - Відновлення TON-сесії після перезавантаження сторінки.
     - Усі стани оплати (`preparing`, `waiting`, `verifying`, `canceled`, `failed`, таймаут 75с + `Retry`), блокування дабл-кліків.
     - Окремо зафіксуй, чи є у UI/API згадка або підтримка оплати жетоном **GRAM (Jetton)**, чи наразі працюють лише **TON** і **Telegram Stars**.
   - Перевір сумісність із **Telegram WebApp v6.0** (коли `openInvoice` недоступний — чи спрацьовує коректний fallback без JS crash).

---

## Блок 3. Критичні перевірки нового функціоналу та UX (P1–P2)

1. **Термінал Сигналів (`SignalsScreen`) та Honest Ledger:**
   - Перевір 4 вкладки (`Сигнали`, `Ринок`, `Скрінер`, `Replay`) на ширині `375px` — чи немає горизонтального скролу та обрізаного тексту.
   - Перемкни тогл **`Комісії + прослизання (-0.12R)`** — переконайся, що `Total R`, `Visible R` і `Profit Factor` чесно перераховуються.
   - Перевір заблоковані PRO-сигнали (`LOCKED`): чи не просочуються їхні рівні `Entry/SL/TP1-3` у DOM або при клавіатурному фокусі.
   - Відкрий `SignalDetailSheet`: перевір усі 3 вкладки (`План і MTF`, `Ризик-рушій`, `AI-розбір`), розрахунок позиції та ліквідації при граничних значеннях (`0`, від’ємні числа, плече `100x`), показ ліміту алертів (`5` для Free / `25` для PRO), відокремлення фактичних даних від AI-пояснення.
2. **Candle Replay («Приховати майбутнє»):**
   - Пройди покроково (`-1`, `+1`, `Play`, `Pause`, `1×–4×`, `У Live`).
   - Перевір, чи немає **look-ahead leak**: майбутні свічки та фактичні значення (`actual`) майбутніх макроподій США не повинні відображатися у DOM/SVG до досягнення відповідної свічки.
3. **Макро США (`NewsModal` + `CalendarModal`) та глобальні проксі:**
   - Перевір таймер зворотного відліку, коректну конвертацію в локальний часовий пояс браузера, фільтр `High-Impact Only`.
   - Перевір, чи майбутні релізи мають `Actual: Очікується / Pending` (без вигаданих цифр), а котирування `XAU`, `DXY`, `S&P 500` чесно показують статус джерела (`LIVE` vs `PROXY/ОРІЄНТИР`).
4. **Журнал Дисципліни (`PortfolioScreen → ЖУРНАЛ`):**
   - Відкрий демо-позицію в `SignalDetailSheet` або терміналі → закрий її в Портфелі → перевір, чи вона **автоматично з’явилася в Журналі** з тегом `AUTO-DEMO` та збереглася після `F5`.
   - Додай угоду вручну (перевір валідацію порожніх/від’ємних полів і **XSS-ін’єкцію** типу `<img src=x onerror=alert(1)>` у назву активу/нотатки).
   - Перевір фільтри періоду/стратегії, клік по дню в календарі PnL, криву капіталу та метрики дисципліни.
5. **Теми, 4 мови (`UK / EN / PL / RU`), Академія та PWA:**
   - Пройди всі основні екрани в **Daylight** та **Midnight** темах — знайди елементи з нечитабельним контрастом (білий текст на світлому фоні тощо).
   - Перемкни мову між `UK`, `EN`, `PL`, `RU` — зафіксуй усі неперекладені ключі (`signals.*`, `hub.*`) або змішані мови на одному екрані.
   - Перевір реєстрацію Service Worker (немає помилки `behind a redirect`), роботу `Escape` та `Telegram BackButton` на стеку модалок, і відсутність «залипання» скролу на iOS/мобільній емуляції.
   - Перевір, чи відкриваються відео/статті в Академії та чи не ламаються 17 патернів.
6. **Мережева стійкість (Offline / Throttling / Double-Click):**
   - Увімкни `Slow 3G` і `Offline` у DevTools: перевір, чи додаток чесно показує `STALE / OFFLINE` замість зеленого `LIVE`, чи не падає в білий екран (`ErrorBoundary`), і чи захищені кнопки оплати / відкриття позиції / AI-запиту від швидкого багаторазового натискання.

---

## Формат звіту, який очікую від Manus

1. **Executive Summary:** вердикт `GO / NO-GO` для продакшн-запуску монетизації.
2. **Таблиця знахідок** з пріоритетами `P0 (Блокери безпеки/оплат)`, `P1 (Критичні баги UX/даних)`, `P2 (Шліфування)`:
   - `ID` | `Блок` | `Серйозність` | `Що зламано` | `Кроки відтворення + доказ (HTTP/Console/Screenshot)` | `Точний фікс`.
3. **Окрема матриця платежів:** статус кожного ендпоінту (`Stars TMA`, `Stars Web`, `Stars Webhook`, `TON Intent`, `TON Verify`, `Subscription Sync`, `GRAM Jetton status`).
4. **Чеклист Cloudflare env-змінних**, яких бракує або які налаштовані небезпечно (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `ADMIN_TREASURY_WALLET`, `SUPABASE_*`, `TONAPI_KEY`).
