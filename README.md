# Second Visuals — сайт

Сайт для **Second Visuals**: клієнт для Minecraft Java Edition (лаунчер + візуальний Fabric-мод).
Поки що це заготовка, не опублікована.

Чистий HTML, CSS і JS, без фреймворків і без збірки, тож сайт можна викласти на GitHub Pages як є.

## Структура

```
index.html        — головна
features.html     — можливості
admin.html        — адмін-панель (тільки для адмінів, прихована від пошуку)
pricing.html      — тарифи (Безкоштовно / Преміум / Преміум на рік, оплата ще не підключена)
support.html      — FAQ, форма підтримки, контакти
css/
  base.css        — кольори (змінні), шрифти, загальні правила
  layout.css      — меню, низ сторінки, сітки, секції
  components.css  — кнопки, картки, форми, FAQ, тарифи
js/
  config.js       — налаштування (адреса й публічний ключ проєкту Supabase)
  sv-supabase.js  — спільне підключення Supabase: вхід, профіль, ролі, преміум, підтримка
  admin.js        — адмін-панель
  support-tickets.js — форма підтримки і «Мої звернення»
  auth.js         — вікно входу: email + пароль (на всіх сторінках)
  main.js         — меню на телефоні, рік у футері (на всіх сторінках)
  support.js      — FAQ і форма підтримки
  pricing.js      — місце під майбутню оплату
assets/
  logo/           — логотип (logo-4.svg: у меню і як іконка вкладки)
  icons/          — іконки Telegram, TikTok, Google, Microsoft
  images/         — картинки (зараз заглушки)
```

## Як відкрити

**Найпростіше:** двічі клацни `index.html` — він відкриється в браузері.

**Як справжній сайт (локальний сервер)** — якщо встановлено Python:

```
python -m http.server 8000
```

і відкрий http://localhost:8000.

## Що замінити перед публікацією

Усі місця позначені в коді коментарями `TODO` або `ЗАГЛУШКА`:

- тексти й картинки на `features.html` (картинки клади в `assets/images/`);
- логотип — див. розділ нижче;
- оплату — інструкція в коментарі в `js/pricing.js`;
- відправку форми підтримки — коментар у `js/support.js`.

Кольори змінюються в одному місці — на початку `css/base.css`.

## Кнопка «Завантажити»

Усі кнопки «Завантажити» ведуть на
`https://github.com/PhycsoProjects/SecondVisuals-Web/releases/latest/download/SecondVisuals-Setup.exe`
— це файл з **останнього релізу** цього репозиторію. Щоб випустити нову версію лаунчера:
запусти `build-exe.bat` у теці лаунчера (спершу збільш у ньому `VER`) і додай `build\SecondVisuals-Setup.exe` у новий реліз
(з тією самою назвою файлу). Правити сайт не треба.

## Публікація на GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → гілка `main`, тека `/ (root)`.

## Логотип

Логотип — `assets/logo/logo-4.svg`. Він стоїть у меню і як іконка вкладки на всіх сторінках
(2 місця в кожному з файлів `index.html`, `features.html`, `pricing.html`, `support.html`).
Щоб замінити логотип, найпростіше перезаписати сам файл `logo-4.svg` новим.

## Акаунти (Supabase Auth)

Бекенд — Supabase, проєкт `second-visuals` (https://supabase.com/dashboard/project/mtaupbtogkdptycitwgb).
Раніше це був Firebase, але Google призупинив проєкт, і сайт переїхав (01.12.2026).
Вхід: email + пароль, пошту треба підтвердити за листом. Вхід через Google вимкнено — він потребує
OAuth-клієнта в Google Cloud.

- Адреса проєкту й публічний ключ (`sb_publishable_…`) — у `js/config.js`. Вони не секретні, так задумано.
  Секретний ключ (`sb_secret_…`) у код не вставляти ніколи.
- Authentication → URL Configuration: Site URL і Redirect URLs мають містити адресу сайту
  (https://phycsoprojects.github.io/SecondVisuals-Web/). Новий домен — додати туди.
- Листи (підтвердження, новий пароль) шле вбудований Supabase; у нього ліміт кілька листів на годину.
  Для справжніх користувачів налаштуй власний SMTP: Authentication → Emails → SMTP Settings.
- Акаунти користувачів видно в Authentication → Users.

## Адмін-панель (`admin.html`)

Власник — `secondvisuals2@gmail.com`: довічний преміум, його не можна заблокувати,
лише він додає й видаляє адмінів. Email записаний у двох місцях: `js/sv-supabase.js`
(OWNER_EMAIL) і `supabase/schema.sql` (функція is_owner та guard_profile) — міняти в обох.

Розділи: Огляд, Користувачі (преміум, блокування, експорт CSV), Адміни, Підтримка
(звернення й відповіді), Журнал дій (записи не змінюються й не видаляються).

Дані — у Postgres (Supabase). **Захист — у правилах RLS у `supabase/schema.sql`**, а не в коді сайту.
Схема застосовується в SQL Editor: спочатку `schema.sql`, потім `schema-part2.sql`
(видалення акаунта і вхід у лаунчер). Змінив правила у файлі — виконай зміну і в SQL Editor.
