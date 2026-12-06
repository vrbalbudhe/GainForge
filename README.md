# GainForge — personal muscle & weight-gain coach

An Android app (Capacitor + plain HTML/CSS/JS) built for one goal: **60 kg → 64 kg in 8 weeks** with home workouts and home-cooked food on a student budget. Everything is editable in the app (⚙️ → Edit profile).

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
- **⏰ Alarms**: wake-up (daily) and workout (Mon/Tue/Thu/Fri/Sat) are set in the phone's Clock app automatically; everything else is a high-priority notification (~160 for the next 7 days).
- **📈 Progressive overload**: every exercise has a level ladder (e.g. wall → knee → standard → decline → archer push-ups). Log reps in your last set; hit the top of the range twice → "Ready! Level up".
- **⚡ Calorie catch-up**: when you fall behind, suggests 3 quick combos from food you have (no-fridge aware) and logs them in one tap.
- **😴 Sleep log** (morning card), **📸 progress photos** with before/after slider (stored only on the phone), **🏆 XP, levels, 18 badges, confetti** and a **weekly report card** (A–F grades + one focus tip).
- **🧊 No-fridge mode**: 660+ recipes that need no fridge (incl. new milk-powder shakes, sattu, khichdi, upma, chikki, ladoos, trail-mix jars), daily small-pack shopping, no-fridge prep tips and batch plan.
- **💰 Pantry & budget**: tap 🏠 on items you already have; set a weekly budget — budget mode swaps chicken for eggs + soya. **🍲 Batch cooking** plan for the next 3 days.
- **📚 Exam / busy mode**: 7 days of 15-minute express workouts, 5-minute yoga and ≤10-minute meal swaps.
- **🧩 Home-screen widget** (long-press home screen → Widgets → GainForge): calories, protein, water, next item, and a +1 💧 button.
- **💾 Backups**: automatic daily backup on the phone (keeps 7) + Export file → Google Drive / Restore file. **💊 Supplements** guide (creatine, whey) with reminders.

## Build & install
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
- `www/js/app.js`: UI

*General fitness guidance for a healthy young adult, not medical advice.*
