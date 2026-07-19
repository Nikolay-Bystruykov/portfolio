# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Одностраничный статический сайт-портфолио Николая Быстрюкова в тёмной dev-эстетике, готовый к деплою на VPS.

**Architecture:** Чистая статика без сборщиков: один `index.html` с семантичной разметкой, один `css/style.css` с дизайн-токенами в CSS-переменных, один `js/main.js` (эффект печати + fade-in при скролле). Шрифты self-hosted (woff2, latin+cyrillic).

**Tech Stack:** HTML5, CSS3 (custom properties, grid/flex), vanilla JS (IntersectionObserver). Шрифты: JetBrains Mono, Inter (@fontsource woff2).

## Global Constraints

- Спека: `docs/superpowers/specs/2026-07-19-portfolio-site-design.md` — контент берётся из неё.
- Без внешних CDN в рантайме: шрифты и все ассеты локальные.
- Контакты на странице: только email `bistrik000@gmail.com`, Telegram `https://t.me/Lemon4il`, GitHub `https://github.com/Nikolay-Bystruykov`. Телефон/дата рождения/зарплата — НЕ показывать (они остаются в PDF).
- Без фото. Язык — только русский.
- Уважать `prefers-reduced-motion: reduce` — при нём отключить typing-эффект и fade-in.
- Дизайн-токены (можно уточнять визуально, но стартовые значения):
  `--bg:#0b0e14; --surface:#111722; --border:#1e2633; --text:#e2e8f0; --muted:#8b95a7; --accent:#5eead4; --accent-dim:rgba(94,234,212,.12)`.
- Шрифты: заголовки/акценты — "JetBrains Mono", текст — "Inter", fallback `ui-monospace, monospace` / `system-ui, sans-serif`.
- Визуальную полировку на этапе вёрстки вести с использованием скилла `frontend-design:frontend-design`.

---

### Task 1: Каркас проекта, шрифты, ассеты

**Files:**
- Create: `.gitignore`, `assets/resume.pdf`, `assets/favicon.svg`, `assets/fonts/*.woff2` (10 файлов)

**Interfaces:**
- Produces: пути к шрифтам `assets/fonts/<family>-<subset>-<weight>-normal.woff2`, `assets/resume.pdf`, `assets/favicon.svg` — на них ссылаются Task 2 и Task 3.

- [ ] **Step 1: Создать структуру и .gitignore**

```bash
mkdir -p css js assets/fonts
printf '.DS_Store\n' > .gitignore
```

- [ ] **Step 2: Скопировать PDF резюме**

```bash
cp "/Users/nikolaibystryukov/Downloads/Резюме — Быстрюков Николай.pdf" assets/resume.pdf
```

- [ ] **Step 3: Скачать шрифты (latin + cyrillic)**

```bash
cd assets/fonts
for w in 400 600 700; do
  for s in latin cyrillic; do
    curl -fsSLO "https://cdn.jsdelivr.net/npm/@fontsource/inter/files/inter-$s-$w-normal.woff2"
  done
done
for w in 400 700; do
  for s in latin cyrillic; do
    curl -fsSLO "https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono/files/jetbrains-mono-$s-$w-normal.woff2"
  done
done
cd ../..
```

- [ ] **Step 4: Проверить, что всё на месте**

Run: `ls assets/fonts | wc -l && file assets/resume.pdf`
Expected: `10` файлов woff2; `assets/resume.pdf: PDF document`.

- [ ] **Step 5: Создать favicon.svg**

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#0b0e14"/>
  <text x="9" y="45" font-family="monospace" font-size="34" font-weight="bold" fill="#5eead4">&gt;_</text>
</svg>
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: scaffold project, add fonts, resume PDF, favicon"
```

### Task 2: index.html — полная разметка с контентом

**Files:**
- Create: `index.html`

**Interfaces:**
- Consumes: пути ассетов из Task 1.
- Produces: классы и id, на которые ссылаются CSS (Task 3) и JS (Task 4):
  секции `#skills #experience #projects #education`; классы `.terminal`, `.terminal-bar`, `.terminal-body`, `.prompt`, `.typing` (элемент с текстом для эффекта печати, атрибут `data-text`), `.cursor`, `.btn`, `.btn-primary`, `.badge`, `.skill-group`, `.card`, `.project-card`, `.tags`, `.tag`, `.timeline`, `.timeline-item`, `.reveal` (секции для fade-in), `.section-title`.

- [ ] **Step 1: Написать index.html**

Требования к разметке (полный контент — в спеке, раздел «Структура страницы»):

- `<head>`: `lang="ru"`, `<title>Николай Быстрюков — Backend-разработчик (PHP · Laravel)</title>`, meta description («Full-stack / Backend-разработчик. Laravel, платёжные интеграции, OAuth, Telegram Mini Apps. Портфолио и резюме.»), viewport, favicon, Open Graph (`og:title`, `og:description`, `og:type=website`, `og:locale=ru_RU`) + `twitter:card=summary`, подключение `css/style.css`, `js/main.js` с `defer`.
- Hero (`<header>`): окно `.terminal` — `.terminal-bar` с тремя точками и заголовком `nikolai@bystryukov:~`, `.terminal-body`: строка `.prompt` `$ whoami`, `<h1 class="typing" data-text="Николай Быстрюков"></h1><span class="cursor"></span>`, подзаголовок «Full-stack / Backend-разработчик · PHP · Laravel», абзац «обо мне» (3 предложения из спеки), ряд кнопок: Telegram, Email, GitHub (`.btn`) и «Скачать резюме (PDF)» (`.btn btn-primary`, `href="assets/resume.pdf"` с атрибутом `download`).
- `<main>` из четырёх `<section class="reveal">` с `.section-title` вида `## Навыки` (моноширинный, с `#` как в markdown):
  - `#skills`: 4 `.skill-group` (Backend / Frontend / Инфраструктура / Интеграции) с `.badge` по спеке.
  - `#experience`: шапка «API expert · Воронеж · июнь 2025 — настоящее время», 3 `.card` проекта; в каждой — `<h3>`, описание одной строкой, `.tags` со стеком, `<ul>` из 3–4 достижений по спеке.
  - `#projects`: сетка из 4 `.project-card`; у VibeShip — внешняя ссылка `https://vibeship.ru` (`target="_blank" rel="noopener"`), бейдж «в проде».
  - `#education`: `.timeline` из 5 `.timeline-item` (ВГЛТУ магистратура 2025—н.в.; ВГУ ФКН, выпуск 2025; практика DSR Corporation 2025; практикум ЭФКО 2024–2025; практика ГДАЕОН 2024) — год + название + одна строка.
- `<footer>`: повтор трёх контактов-ссылок + кнопка PDF, строка `© 2026 Николай Быстрюков`.

- [ ] **Step 2: Проверить валидность и отсутствие запрещённых данных**

Run: `python3 -m http.server 8080 &` затем `curl -s localhost:8080 | grep -cE '996 824|19\.12\.2003|100 000'`
Expected: `0` (телефона, даты рождения и зарплаты нет на странице). Открыть `http://localhost:8080` — весь контент виден даже без CSS.

- [ ] **Step 3: Commit**

```bash
git add index.html && git commit -m "feat: add semantic markup with full resume content"
```

### Task 3: style.css — дизайн-токены и вся вёрстка

**Files:**
- Create: `css/style.css`

**Interfaces:**
- Consumes: классы из Task 2, шрифты из Task 1.
- Produces: класс `.visible` (добавляется JS к `.reveal` при появлении в вьюпорте), стили `.cursor` (мигание через `@keyframes blink`).

- [ ] **Step 1: Написать style.css**

Обязательные блоки (визуальную полировку вести со скиллом frontend-design):

1. `@font-face` — 10 деклараций c `font-display: swap` и корректными `unicode-range` для latin/cyrillic субсетов.
2. `:root` с токенами из Global Constraints; reset (`box-sizing`, отступы); `body`: фон `--bg`, цвет `--text`, шрифт Inter, `line-height 1.6`; контейнер `max-width: 960px` по центру.
3. `.terminal`: фон `--surface`, рамка `--border`, скруглённые углы, тень; `.terminal-bar` с тремя цветными точками (красная/жёлтая/зелёная); `.cursor` — мигающий блок цвета `--accent`.
4. `.section-title` — JetBrains Mono, `#`-префикс цветом `--accent`.
5. `.badge`, `.tag` — моноширинные капсулы с фоном `--accent-dim`; `.card`, `.project-card` — фон `--surface`, рамка, при hover рамка/тень акцентом и лёгкий подъём; сетки `#skills` и `#projects` — `grid`, 2 колонки ≥720px, 1 колонка меньше.
6. `.timeline` — вертикальная линия слева, точки-маркеры цветом `--accent`.
7. `.reveal { opacity:0; transform: translateY(16px); transition: .5s }` и `.reveal.visible { opacity:1; transform:none }`.
8. `@media (prefers-reduced-motion: reduce)`: убрать transition/animation, `.reveal` всегда видим, `.cursor` не мигает.
9. Адаптив 360–1440px: паддинги, размер шрифта hero через `clamp()`.

- [ ] **Step 2: Визуальная проверка**

Открыть `http://localhost:8080` в браузере: тёмная тема, терминал в hero, карточки с hover-эффектом; в DevTools проверить ширины 360/768/1440 — без горизонтального скролла; в консоли нет 404 по шрифтам.

- [ ] **Step 3: Commit**

```bash
git add css/style.css && git commit -m "feat: dark dev-aesthetic styling with design tokens"
```

### Task 4: main.js — typing-эффект и fade-in

**Files:**
- Create: `js/main.js`

**Interfaces:**
- Consumes: `.typing[data-text]`, `.reveal`, класс `.visible` из Task 3.

- [ ] **Step 1: Написать main.js**

```js
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const typingEl = document.querySelector('.typing');
if (typingEl) {
  const text = typingEl.dataset.text;
  if (reduced) {
    typingEl.textContent = text;
  } else {
    let i = 0;
    (function type() {
      typingEl.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(type, 70);
    })();
  }
}

const reveals = document.querySelectorAll('.reveal');
if (reduced || !('IntersectionObserver' in window)) {
  reveals.forEach(el => el.classList.add('visible'));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}
```

- [ ] **Step 2: Проверить в браузере**

Обновить страницу: имя печатается с курсором, секции плавно появляются при скролле. В консоли ошибок нет. Включить в DevTools эмуляцию `prefers-reduced-motion` — всё видно сразу, без анимаций.

- [ ] **Step 3: Commit**

```bash
git add js/main.js && git commit -m "feat: typing effect and scroll reveal with reduced-motion support"
```

### Task 5: Финальная приёмка

**Files:** нет новых.

- [ ] **Step 1: Прогнать критерии готовности из спеки**

- Консоль браузера чистая (нет ошибок/404).
- Ссылки: `t.me/Lemon4il`, `mailto:`, GitHub (200), `vibeship.ru` открывается, PDF скачивается.
- 360–1440px: нет горизонтального скролла.

Run: `curl -s -o /dev/null -w '%{http_code}\n' https://github.com/Nikolay-Bystruykov https://vibeship.ru`
Expected: `200` и `200` (или 30x у vibeship).

- [ ] **Step 2: Скриншот-ревью пользователем**

Показать сайт пользователю (локальный адрес + скриншоты), собрать правки. Итерации правок — здесь же, мелкими коммитами.

- [ ] **Step 3: Финальный коммит**

```bash
git add -A && git commit -m "chore: final polish after review" # если были правки
```

---

## Деплой (отдельная фаза, после приёмки)

Блокируется на данных от пользователя: SSH-доступ к VPS, домен/поддомен. Шаги (детализировать, когда появятся данные): каталог `/var/www/portfolio`, `rsync -avz --delete ./ user@host:/var/www/portfolio --exclude .git --exclude docs`, server-блок nginx (root, index.html, gzip, кэш статики), сертификат через certbot, проверка по https.
