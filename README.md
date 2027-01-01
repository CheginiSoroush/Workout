<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="FST-7 Swim Physique Dashboard — personal PPL training"/>

# FST-7 Swim Physique Dashboard

**A personal, fully-RTL fitness dashboard — a 3-day Push / Pull / Legs split with FST-7 finishers, set-by-set logging, a science-backed knowledge base, and one-click exports to workout apps.**

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-GitHub_Pages-25c281?style=for-the-badge)](https://cheginisoroush.github.io/Workout/)
[![Deploy](https://github.com/CheginiSoroush/Workout/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/CheginiSoroush/Workout/actions/workflows/deploy-pages.yml)
[![Author](https://img.shields.io/badge/Author-Soroush_Chegini-0f1512?style=for-the-badge&logo=github)](https://github.com/CheginiSoroush)

![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-New_York-000000?logo=shadcnui&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-⚡_runtime-F472B6)
[![Tests](https://img.shields.io/badge/tests-22%20passing-2EA043)](#-tests)
[![License](https://img.shields.io/badge/license-All%20rights%20reserved-lightgrey)](LICENSE)

[🌐 Live Site](https://cheginisoroush.github.io/Workout/) · [Portfolio](https://imsoroush.ir) · [GitHub Profile](https://github.com/CheginiSoroush)

</div>

---

## ✨ What is this?

A self-hosted training companion built around the **FST-7** principle (Hany Rambod): a 3-day **Push / Pull / Legs** split, each session ending with a 7-set, 30–45-second rest-pause finisher. Every exercise ships with machine ↔ free-weight variants, form cues, common mistakes and video references. Everything is **Persian-first (RTL)**, works **100% offline**, and stores data **only on your own device** — no accounts, no servers.

## 📸 Screenshots

| Home | Weekly Program | Knowledge Base |
|:---:|:---:|:---:|
| ![Home](docs/screenshots/home.png) | ![Program](docs/screenshots/program.png) | ![Knowledge](docs/screenshots/knowledge.png) |
| **Mobile — Home** | **Mobile — Program** | |
| ![Mobile Home](docs/screenshots/mobile-home.png) | ![Mobile Program](docs/screenshots/mobile-program.png) | |

## 🏋️ The Program

| Session | Focus | Working Sets | FST-7 Finisher |
|:---:|:---|:---:|:---|
| **Sat** | Chest · Shoulders · Triceps | 23 sets | Dumbbell lateral raise — 7 × 30–45s |
| **Mon** | Back · Biceps | 26 sets | Straight-arm lat pulldown — 7 × 30–45s |
| **Wed** | Legs · Glutes · Abs | 27 sets | Cable crunch — 7 × 30–45s |

All 20 exercises include video/flipbook demos, form cues, common mistakes and a **machine ↔ free-weight switch** (machine-first for beginners, backed by a 2023 meta-analysis).

## 🚀 Features

- 📋 **Set-by-set session logging** — weight, reps, rest timer and RPE with quick-fill buttons
- 📈 **Real progress tracking** — weight charts, weekly consistency, personal records
- 🧠 **Knowledge library** — 31-term glossary, creatine research digest, linked scientific sources
- 🧘 **14-move stretching routine** + LISS bike cardio + nutrition guidance
- 📤 **Export to workout apps** — Hevy, Liftosaur, Lyfta, GymMane, OpenGym, FitBod and more, with exact per-app exercise names
- 🤖 **ChatGPT + Hevy prompt** — auto-build all 3 routines inside the app with a single prompt; every exercise note carries its form cue, top mistake (⚠️) and RPE target
- 🔒 **Privacy by design** — no server, no account; everything stays on your device
- 🌓 **Dark emerald theme** — mobile-first, Vazirmatn font, fully offline-capable

## 📤 Workout App Exports

Ready-made files in [`public/exports`](public/exports): `build-hevy*.txt` · `build-lyfta*.txt` · `build-gymmane*.txt` · `build-opengym*.txt` · `build-generic*.txt` · `opengym-plan*.json` · `chatgpt-hevy-prompt-*.txt` · `weekly-routine-full.md` — plus **Liftoscript** (Liftosaur format), generated in-app by the built-in guide.

## 🧠 Architecture

```mermaid
graph LR
  A([User]) --> B[Next.js 16 — App Router]
  B --> C[Home · Program · Workout · Progress · Knowledge]
  B --> D[(Local-first data — on device only)]
  B --> E[Exports: Hevy · Liftosaur · Lyfta · ChatGPT]
  C --> F[Science-backed knowledge library]
```

## 🛠️ Tech Stack

| Layer | Tools |
|:---|:---|
| Framework | Next.js 16 (App Router) · React 19 |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 4 · shadcn/ui · Lucide |
| Data | Prisma + SQLite · TanStack Query · Zustand |
| Runtime | Bun · GitHub Actions → GitHub Pages |

## ⚡ Getting Started

```bash
git clone https://github.com/CheginiSoroush/Workout.git
cd Workout
bun install
bun run dev            # develop → http://localhost:3000
bun run build:static   # static build for GitHub Pages
```

### 🔒 Standalone security — the `WORKOUT_TOKEN` model

The GitHub Pages build is static: it has no API routes and your data stays in
your browser. The standalone server (`bun run build && bun run start`) does
expose an API over your workout data, so every `/api/*` request is guarded by
middleware (`src/middleware.ts`):

- **No token configured (local-only mode):** the API only answers requests
  whose `Host` is loopback (`localhost`, `127.0.0.1`, `[::1]`). Exposing the
  server on a public host without a token returns `403` instead of your data —
  it fails closed rather than serving or deleting anything.
- **Token configured:** set a long random `WORKOUT_TOKEN` on the server, then
  open the app once with it in the URL. The middleware stores it as an
  `httpOnly`, `SameSite=strict` cookie (30 days) and redirects to a clean URL,
  so the web UI keeps working and the token does not linger in the address bar:

  ```bash
  WORKOUT_TOKEN="$(openssl rand -hex 32)" bun run start
  # then visit once: http://your-host:3000/?workout_token=<your-long-random-token>
  ```

- **API clients** can instead send the token as an `x-workout-token` header or
  as `Authorization: Bearer <token>`. Comparisons are constant-time; a missing
  or wrong token gets `401 Unauthorized`. Non-API pages stay reachable — only
  the data API is locked.
- Never commit the token, and treat anyone holding it as having full access to
  the workout data on that instance.

### 🧑 Neutral defaults — no personal data shipped

The profile values bundled with the app (age, height, start/target weight) are
**neutral placeholders, not the author's personal data**. On first run the
onboarding flow asks for your own goal, weight and height, and those values
replace the defaults from then on. Nothing personal needs to be scrubbed before
sharing or self-hosting a copy.

## 🧪 Tests

```bash
bun test        # 22 tests (also: bun run test)
```

- **15 auth/middleware tests** (`src/middleware.test.ts`) — loopback-only mode
  without a token (`403` on public hosts), token mode via header / Bearer /
  cookie (`401` on missing or wrong tokens), and the one-time cookie bootstrap.
- **6 API validation tests** (`src/app/api/weights/route.test.ts`) — zod input
  validation on `POST`/`DELETE /api/weights` (out-of-range or non-numeric
  weight, malformed date, empty body, missing `id` → `400`).
- **1 API smoke test** (`src/app/api/route.test.ts`) — `GET /api` responds `200`.

## 📄 License

**All rights reserved** — see [LICENSE](LICENSE). This repository is public
for viewing and reference only; it is **not** open source. No part of the code,
training-program content, text, images or other materials may be copied,
modified, redistributed or used in any way without the copyright holder's prior
express written permission.

## 👤 Author

| | |
|:---|:---|
| **Design, code, training program & content** | Soroush Chegini |
| **GitHub** | [@CheginiSoroush](https://github.com/CheginiSoroush) |
| **Email** | [imsorouschegini@gmail.com](mailto:imsorouschegini@gmail.com) |
| **Website** | [imsoroush.ir](https://imsoroush.ir) |

---

## 🇮🇷 نسخهٔ فارسی

<details>
<summary><b>مشاهدهٔ نسخهٔ فارسی — کلیک کنید</b></summary>

### ✨ این چیه؟

داشبورد شخصی تمرین بر پایهٔ اصل **FST-7** (هانی رامبد): برنامهٔ ۳ روزهٔ **Push / Pull / Legs** که هر جلسه با فینیشر ۷ ست × ۳۰–۴۵ ثانیه تمام می‌شود. هر ۲۰ حرکت نسخهٔ **دستگاه ↔ وزنهٔ آزاد**، نکات فرم، خطاهای رایج و ویدیو دارد. همه‌چیز فارسی و RTL، کاملاً آفلاین، و داده‌ها فقط روی دستگاه خودت — بدون سرور و حساب کاربری.

### 🏋️ برنامه

| جلسه | تمرکز | ست‌های کاری | فینیشر FST-7 |
|:---:|:---|:---:|:---|
| **شنبه** | سینه · سرشانه · پشت‌بازو | ۲۳ ست | نشر جانب دمبل — ۷ × ۳۰–۴۵ث |
| **دوشنبه** | زیربغل · جلوبازو | ۲۶ ست | پول‌اور سیم‌کش دست صاف — ۷ × ۳۰–۴۵ث |
| **چهارشنبه** | پا · باسن · شکم | ۲۷ ست | شکم سیم‌کش زانوزده — ۷ × ۳۰–۴۵ث |

### 🚀 قابلیت‌ها

- 📋 ثبت جلسه ست‌به‌ست — وزنه، تکرار، استراحت‌سنج و RPE
- 📈 نمودار وزنه‌ها، استمراری هفتگی و رکوردهای شخصی
- 🧠 کتابخانهٔ دانش — قاموس ۳۱ اصطلاح، تحقیق کراتین، منابع علمی لینک‌دار
- 🧘 روتین کشش ۱۴ حرکته + LISS دوچرخه + تغذیه
- 📤 خروجی برای Hevy، Liftosaur، Lyfta، GymMane و… با نام دقیق حرکت‌ها
- 🤖 پرامپت ChatGPT + Hevy برای ساخت خودکار هر ۳ روال
- 🔒 حریم خصوصی کامل — همه‌چیز روی دستگاه تو
- 🌓 تم تیرهٔ سبز، فونت وزیرمتن، mobile-first

### 🏃 اجرا

```bash
git clone https://github.com/CheginiSoroush/Workout.git
cd Workout
bun install
bun run dev            # توسعه → http://localhost:3000
bun run build:static   # خروجی استاتیک برای GitHub Pages
```

### 🔒 امنیت و تست‌ها

نسخهٔ GitHub Pages استاتیک است و API ندارد؛ داده‌ها در مرورگر خودت می‌ماند. در
حالت سرور مستقل، همهٔ درخواست‌های `/api/*` با میدل‌ور محافظت می‌شوند: بدون
`WORKOUT_TOKEN` فقط از `localhost` پاسخ می‌دهد و روی هاست عمومی `403` برمی‌گرداند؛
با تنظیم یک توکن تصادفیِ بلند، دسترسی فقط با هدر `x-workout-token`، هدر
`Authorization: Bearer` یا کوکی httpOnly ممکن است و توکن اشتباه/نبود توکن `401`
می‌گیرد. مقادیر پیش‌فرض پروفایل (سن، قد، وزن) خنثی و جای‌نگهدارند — دادهٔ شخصی
سازنده نیستند و در Onboarding با مقادیر خودت جایگزین می‌شوند.

تست‌ها: **۲۲ تست** با `bun test` — ۱۵ تست احراز هویت/میدل‌ور، ۶ تست اعتبارسنجی
API وزن‌ها و ۱ تست سلامت `GET /api`.

### 📄 لایسنس

**تمام حقوق محفوظ است (All rights reserved)** — [LICENSE](LICENSE) را ببین.
این ریپو فقط برای مشاهده و مرجع عمومی است و متن‌باز نیست؛ استفاده، کپی یا
بازنشر بدون اجازهٔ کتبی قبلی صاحب اثر مجاز نیست.

### 👤 سازنده

**سروش چگینی — Soroush Chegini** · [@CheginiSoroush](https://github.com/CheginiSoroush) · [imsorouschegini@gmail.com](mailto:imsorouschegini@gmail.com) · [imsoroush.ir](https://imsoroush.ir)

</details>

---

<div align="center">

© 2026 [Soroush Chegini](https://github.com/CheginiSoroush) — All rights reserved. / تمام حقوق محفوظ است.

⭐ If this project gave you an idea, give it a star!

</div>
