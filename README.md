# GainForge — personal muscle & weight-gain coach

An Android app (Capacitor + plain HTML/CSS/JS) built for one goal: **60 kg → 64 kg in 8 weeks** with home workouts and home-cooked food on a student budget. Everything is editable in the app (Settings → your profile).

## ⬇️ Download the app

**[Download GainForge.apk (v2.0, Android 8+)](https://github.com/vrbalbudhe/GainForge/raw/main/release/GainForge.apk)** · about 28 MB

1. Open the link above on your Android phone and download the file.
2. Tap the downloaded `GainForge.apk`. If Android asks, allow **Install unknown apps** for your browser or file manager.
3. Tap **Install**. Updating over an older GainForge keeps all your data.
4. Open GainForge and allow **notifications** and **alarms & reminders** when asked.

On Redmi / MIUI phones also set **App info → GainForge → Battery saver → No restrictions** and turn on **Autostart**, so reminders and alarms ring on time.

> This is a debug-signed build for personal use, not a Play Store release. Android may warn that it is from an unknown developer; that is expected for apps installed outside the Play Store.

## What's new in 2.0
- **Premium design system:** one set of spacing (4-pt grid), radius, type and colour tokens across every screen; a refined light and dark theme; 6 accent colours; a floating tab bar; and a glass-effect header.
- **Premium icons:** every emoji in the app is now a crisp Lucide line icon, tinted by meaning (water blue, protein orange, sleep violet…). Phone notifications keep their emojis.
- **Proper navigation:** every screen has its own tabs instead of one long page.
  - Today: Overview, Day pack, Meals, Tonight
  - Plan: Week plan, Supplements
  - Recipes: Recipes, Saved, Eat smart
  - Train: Workout, Program, Yoga (Flows, Pose library), Mind
  - Shop: Tomorrow, This week, Next week, Batch cook
  - Stats: Overview, Body, Photos, Report, Analysis
  - Android Back goes back one level.
- **Smart weekly schedule:** each weekday gets its own wake, workout and sleep time.
  - Weekends let you sleep in an hour, Saturday training moves earlier, and rest days have no workout.
  - The 6 meal times are calculated from each day: breakfast 1 h after waking, a pre-workout snack 1 h before training, a shake after it, and dinner 2 h before bed.
  - Walks, yoga, water reminders and alarms all follow the schedule. Edit any day in Settings → Weekly schedule; the rest re-plans itself.
- **Self-managing alarms:** GainForge rings its own wake-up, workout and (optional) wind-down alarms from the weekly schedule.
  - They ring on the alarm volume, even on silent, and show a full-screen Snooze / Dismiss screen over the lock screen.
  - They come back after a phone restart, and they update themselves when your times change: no Clock-app duplicates and nothing to do by hand.
- **More settings:**
  - Look: theme, accent colour, pure-black dark mode, colourful or accent-only icons, text size (4 steps), comfortable or compact density.
  - Feedback: animations, celebrations, haptic feedback, voice.
  - Behaviour: start screen, alarm choices and snooze length.
  - Settings is organised into pages instead of one long sheet.

## Your nutrition analysis (defaults: 21 y, 170 cm, 60 kg, moderately active)

| | Value | How |
|---|---|---|
| BMR | ~1,563 kcal | Mifflin-St Jeor |
| Maintenance (TDEE) | ~2,344 kcal | BMR × 1.5 |
| Surplus | +550 kcal | 0.5 kg/week × 7,700 kcal ÷ 7 |
| **Daily target** | **~2,890 kcal** | |
| Protein | 120 g (2 g/kg) | 17% |
| Fat | 80 g | 25% |
| Carbs | ~423 g | rest |
| Water | ~3.2 L | |

Realistic 8-week result: **+4 kg, of which ≈0.8–1.5 kg lean muscle** (beginner gains); the rest is glycogen, water and a little fat. The app's **Smart check** compares your weekly weigh-ins with the target and tells you to add 200 kcal or cut 150 kcal.

Estimated grocery cost: ≈ ₹3,000 per week (first week includes jars and packs that last longer).

## Diet modes
Non-veg · **Hybrid** · Eggetarian · Vegetarian. **Hybrid** lets you choose your non-veg weekdays (default Mon/Wed/Fri/Sun). On those days at least one meal uses chicken. The other days are vegetarian, with eggs optional. Meal names, steps, portions, groceries, swaps and reminders all follow each day's type. Every day still reaches about 120 g protein or more; veg days do it by pairing dal with grains and adding soya, paneer and curd. The analysis shows the average protein on each type of day.

## Features
- **Today**: calorie ring, protein/carbs/fat, 6 meals with exact quantities and steps, meal check-off, water tracker, extra-food log, today's workout, tonight's prep (soaking/defrosting) and the fresh items to have for tomorrow.
- **Plan**: 7-day rotating meal plan, auto-scaled to your calorie target; **⇄ Swap** any meal for a recipe and portions re-balance.
- **Recipes**: **1,198 recipes** built from about 60 hand-written base recipes × their protein, base and add-on options, each with its own nutrition, cost, time and steps. Filter by meal type, 🏠 Room (no kitchen: kettle or no-cook, 231 recipes), high protein, quick, budget, no-cook, one-pot or favourites; sort by protein, protein per ₹, calories, cost or time. Recipes follow your diet setting (non-veg / egg / veg).
- **Eat smart**: what not to eat regularly, why, and a cheap better swap for each.
- **Train**: 8-week home program (Upper/Lower split, 3 progressive phases) using bodyweight, a backpack, a chair and a table; set tracking and a rest timer.
- **Shop**: grocery lists for tomorrow (fresh items only), the rest of this week and next week, with pack sizes, estimated ₹ cost, check-off and copy-to-clipboard.
- **Stats**: weight trend against the target line, smart calorie adjustment, adherence, streak, body measurements and the full analysis.
- **Reminders** (native Android notifications, even when the app is closed): every meal with quantities, workout, **smart water reminders** (every 1/1.5/2 h between your wake and sleep times; each says how many of your ~13 glasses you should have had by then, is skipped automatically if you are already on track, and the rest of the day is rescheduled whenever you tap a glass), a bedtime wind-down meditation, a 21:30 "plan for tomorrow" reminder, a weekly grocery run and a Monday weigh-in.
- Dark/light theme (follows the phone by default); data backup and restore; offline.

- **Train → Mind**: 13 techniques (box breathing, 4-7-8, physiological sigh, bhramari, nadi shodhana, coherent breathing, breath counting, body scan, Yoga Nidra/NSDR, pre-workout visualization, walking meditation, metta, gratitude) with an animated breathing circle or step-by-step guidance, optional voice, minutes and streak tracking.
- **Train → Workout**: animated posture figures for every exercise, form steps and the common mistake, hold/walk timers with exact minutes.
- **Extra food lookup**: offline database of ~200 Indian/mess/street/packaged foods, online search of packaged foods (Open Food Facts), and a "Look it up on Google" button with manual entry. **📷 Barcode scan** of packaged food (ML Kit + Open Food Facts).
- **🎒 Today's pack**: one timeline for the whole day — wake-up, morning yoga, walks, all 6 meals, creatine/whey (optional), workout, Vajrasana after dinner, bedtime unwind and lights-off. Tap to tick, ▶ to start yoga or a walk timer.
- **🕉️ Train → Yoga**: 20 animated poses — Surya Namaskar (all 12 positions with a live caption), Tadasana, Vrikshasana, Virabhadrasana, Utkatasana, Bhujangasana, Dhanurasana, Paschimottanasana, Vajrasana, Balasana, cat-cow, downward dog, Naukasana, Malasana, Setu Bandhasana, Pawanmuktasana, Shavasana, Sukhasana + Anulom Vilom, and akhada Hindu push-ups (dand) and Hindu squats (baithak). Guided flows with countdown and voice: Sunrise, Leg-day, Recovery, Akhada finisher, After-meal, Bedtime.
- **🚶 Walk plan**: 10 min after lunch, 10–15 min after dinner, 25–35 min brisk morning walk on rest days (grows by phase), step goal per day; each walk has a timer that ticks itself off.
- **⏰ Alarms**: wake-up (every day), workout (training days) and an optional wind-down alarm, all rung by GainForge itself from your weekly schedule and kept in sync automatically. Everything else is a high-priority notification, scheduled 14 days ahead.
- **📈 Progressive overload**: every exercise has a level ladder (e.g. wall → knee → standard → decline → archer push-ups). Log reps in your last set; hit the top of the range twice → "Ready! Level up".
- **⚡ Calorie catch-up**: when you fall behind, suggests 3 quick combos from food you have (no-fridge aware) and logs them in one tap.
- **😴 Sleep log** (morning card), **📸 progress photos** with before/after slider (stored only on the phone), **🏆 XP, levels, 18 badges, confetti** and a **weekly report card** (A–F grades + one focus tip).
- **🧊 No-fridge mode**: 660+ recipes that need no fridge (incl. new milk-powder shakes, sattu, khichdi, upma, chikki, ladoos, trail-mix jars), daily small-pack shopping, no-fridge prep tips and batch plan.
- **💰 Pantry & budget**: tap 🏠 on items you already have; set a weekly budget — budget mode swaps chicken for eggs + soya. **🍲 Batch cooking** plan for the next 3 days.
- **📚 Exam / busy mode**: 7 days of 15-minute express workouts, 5-minute yoga and ≤10-minute meal swaps.
- **🧩 Home-screen widget** (long-press home screen → Widgets → GainForge): calories, protein, water, next item, and a +1 💧 button.
- **💾 Backups**: automatic daily backup on the phone (keeps 7) + Export file → Google Drive / Restore file. **💊 Supplements** guide (creatine, whey) with reminders.

## Build it yourself
```powershell
cd nutrition-app
npx cap sync android
cd android; .\gradlew.bat assembleDebug
adb install -r app\build\outputs\apk\debug\app-debug.apk
```
Notes for this PC/phone:
- Windows Controlled Folder Access blocks command-line tools (Gradle, adb) from writing inside `Documents`. Build from a copy outside `Documents`, or allow `java.exe` in Windows Security → Ransomware protection.
- Redmi/MIUI: turn on **Developer options → Install via USB**. For reliable reminders, set **App info → GainForge → Battery saver → No restrictions** and enable **Autostart**.

## Files
- `www/js/data.js`: foods (47 ingredients with nutrition and prices), meal plan, workouts
- `www/js/engine.js`: calorie/macro maths, portion scaling, groceries, program timeline
- `www/js/recipes.js`: recipe generator and the eat-smart guide
- `www/js/notify.js`: reminder scheduling
- `www/js/app.js`: UI, navigation, settings, weekly schedule, alarm sync
- `www/js/icons.js`: Lucide icons (ISC licence) and the emoji → icon swap
- `www/css/styles.css`: the design system (tokens, light/dark, accents)
- `android/app/src/main/java/com/varun/gainforge/`: native widget, alarm engine (`GainAlarms`, `AlarmReceiver`, `AlarmBootReceiver`) and the ring screen (`AlarmActivity`)
- `release/GainForge.apk`: the downloadable build

*General fitness guidance for a healthy young adult, not medical advice.*
