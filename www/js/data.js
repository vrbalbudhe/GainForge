/* GainForge — static data: foods, meal templates, workouts.
   Nutrition values are approximate (raw/dry weight unless noted), based on
   common Indian food composition tables. Prices are rough INR estimates. */

// per = quantity the macros are for; unit = how the item is measured
// step = rounding step for the plan; buy = how it is sold (for the grocery list)
const FOODS = {
  oats:      { name: 'Rolled oats',            unit: 'g',  per: 100, kcal: 389, p: 16.9, c: 66,  f: 6.9, step: 10, cat: 'Grains',   buy: { size: 1000, label: '1 kg pack', price: 190 } },
  milk:      { name: 'Milk (full cream)',      unit: 'ml', per: 100, kcal: 62,  p: 3.2,  c: 4.8, f: 3.4, step: 50, cat: 'Dairy',    buy: { size: 500,  label: '500 ml packet', price: 34 }, perishable: true },
  banana:    { name: 'Banana',                 unit: 'pc', per: 1,   kcal: 105, p: 1.3,  c: 27,  f: 0.4, step: 1,  cat: 'Fruits',   buy: { size: 1,    label: 'piece', price: 6 }, perishable: true },
  pb:        { name: 'Peanut butter',          unit: 'g',  per: 100, kcal: 588, p: 25,   c: 20,  f: 50,  step: 5,  cat: 'Pantry',   buy: { size: 1000, label: '1 kg jar', price: 380 } },
  egg:       { name: 'Eggs',                   unit: 'pc', per: 1,   kcal: 72,  p: 6.3,  c: 0.4, f: 4.8, step: 1,  cat: 'Protein',  buy: { size: 6,    label: 'pack of 6', price: 42 }, protein: true },
  bread:     { name: 'Whole wheat bread',      unit: 'slice', per: 1, kcal: 75, p: 3,    c: 13,  f: 1,   step: 1,  cat: 'Grains',   buy: { size: 14,   label: 'loaf (≈14 slices)', price: 50 }, perishable: true },
  rice:      { name: 'Rice (raw)',             unit: 'g',  per: 100, kcal: 360, p: 7,    c: 79,  f: 0.6, step: 10, cat: 'Grains',   buy: { size: 1000, label: '1 kg', price: 65 } },
  atta:      { name: 'Wheat atta (for roti)',  unit: 'g',  per: 100, kcal: 340, p: 12,   c: 72,  f: 1.7, step: 10, cat: 'Grains',   buy: { size: 1000, label: '1 kg', price: 48 }, note: '30 g atta ≈ 1 roti' },
  dal:       { name: 'Toor / moong dal (raw)', unit: 'g',  per: 100, kcal: 340, p: 22,   c: 60,  f: 1.5, step: 10, cat: 'Pulses',   buy: { size: 1000, label: '1 kg', price: 150 }, protein: true },
  chana:     { name: 'Kabuli chana (dry)',     unit: 'g',  per: 100, kcal: 364, p: 19,   c: 61,  f: 6,   step: 10, cat: 'Pulses',   buy: { size: 1000, label: '1 kg', price: 110 }, protein: true, soak: true },
  rajma:     { name: 'Rajma (dry)',            unit: 'g',  per: 100, kcal: 333, p: 24,   c: 60,  f: 0.8, step: 10, cat: 'Pulses',   buy: { size: 1000, label: '1 kg', price: 160 }, protein: true, soak: true },
  rchana:    { name: 'Roasted chana',          unit: 'g',  per: 100, kcal: 370, p: 20,   c: 58,  f: 5,   step: 10, cat: 'Pulses',   buy: { size: 500,  label: '500 g', price: 70 }, protein: true },
  soya:      { name: 'Soya chunks',            unit: 'g',  per: 100, kcal: 345, p: 52,   c: 33,  f: 0.5, step: 10, cat: 'Protein',  buy: { size: 200,  label: '200 g pack', price: 45 }, protein: true },
  paneer:    { name: 'Paneer',                 unit: 'g',  per: 100, kcal: 265, p: 18,   c: 3.5, f: 20,  step: 10, cat: 'Dairy',    buy: { size: 200,  label: '200 g block', price: 90 }, protein: true, perishable: true },
  curd:      { name: 'Curd (dahi)',            unit: 'g',  per: 100, kcal: 60,  p: 3.5,  c: 4.7, f: 3.1, step: 50, cat: 'Dairy',    buy: { size: 400,  label: '400 g cup', price: 35 }, perishable: true },
  chicken:   { name: 'Chicken breast (raw)',   unit: 'g',  per: 100, kcal: 120, p: 23,   c: 0,   f: 2.6, step: 10, cat: 'Protein',  buy: { size: 500,  label: '500 g', price: 160 }, protein: true, perishable: true },
  poha:      { name: 'Poha',                   unit: 'g',  per: 100, kcal: 350, p: 6.6,  c: 77,  f: 1.2, step: 10, cat: 'Grains',   buy: { size: 500,  label: '500 g', price: 35 } },
  besan:     { name: 'Besan (gram flour)',     unit: 'g',  per: 100, kcal: 387, p: 22,   c: 58,  f: 6,   step: 10, cat: 'Pulses',   buy: { size: 500,  label: '500 g', price: 55 }, protein: true },
  peanuts:   { name: 'Peanuts',                unit: 'g',  per: 100, kcal: 567, p: 26,   c: 16,  f: 49,  step: 5,  cat: 'Pantry',   buy: { size: 500,  label: '500 g', price: 80 } },
  almonds:   { name: 'Almonds',                unit: 'g',  per: 100, kcal: 579, p: 21,   c: 22,  f: 50,  step: 5,  cat: 'Pantry',   buy: { size: 250,  label: '250 g', price: 230 } },
  dates:     { name: 'Dates (khajur)',         unit: 'pc', per: 1,   kcal: 23,  p: 0.2,  c: 6,   f: 0,   step: 1,  cat: 'Fruits',   buy: { size: 30,   label: '≈30 pcs pack', price: 120 } },
  potato:    { name: 'Potato',                 unit: 'g',  per: 100, kcal: 77,  p: 2,    c: 17,  f: 0.1, step: 10, cat: 'Vegetables', buy: { size: 1000, label: '1 kg', price: 30 } },
  veg:       { name: 'Mixed vegetables',       unit: 'g',  per: 100, kcal: 40,  p: 2,    c: 7,   f: 0.3, step: 10, cat: 'Vegetables', buy: { size: 1000, label: '1 kg (onion, tomato, seasonal)', price: 50 }, perishable: true },
  oil:       { name: 'Cooking oil / ghee',     unit: 'g',  per: 100, kcal: 900, p: 0,    c: 0,   f: 100, step: 5,  cat: 'Pantry',   buy: { size: 1000, label: '1 L', price: 170 } },

  tofu:      { name: 'Tofu (firm)',            unit: 'g',  per: 100, kcal: 144, p: 17,   c: 3,   f: 9,   step: 10, cat: 'Protein',  buy: { size: 200,  label: '200 g pack', price: 90 }, protein: true, perishable: true },
  fish:      { name: 'Fish (rohu / basa)',     unit: 'g',  per: 100, kcal: 105, p: 18,   c: 0,   f: 3,   step: 10, cat: 'Protein',  buy: { size: 500,  label: '500 g', price: 180 }, protein: true, perishable: true },
  sprouts:   { name: 'Moong sprouts',          unit: 'g',  per: 100, kcal: 62,  p: 6.5,  c: 11,  f: 0.4, step: 10, cat: 'Pulses',   buy: { size: 250,  label: '250 g', price: 30 }, protein: true, perishable: true },
  cheese:    { name: 'Cheese slice',           unit: 'pc', per: 1,   kcal: 62,  p: 4,    c: 1,   f: 5,   step: 1,  cat: 'Dairy',    buy: { size: 10,   label: 'pack of 10', price: 140 } },
  sattu:     { name: 'Sattu (roasted gram)',   unit: 'g',  per: 100, kcal: 406, p: 22,   c: 63,  f: 6,   step: 10, cat: 'Pulses',   buy: { size: 500,  label: '500 g', price: 80 }, protein: true },
  makhana:   { name: 'Makhana (fox nuts)',     unit: 'g',  per: 100, kcal: 350, p: 9.7,  c: 77,  f: 0.1, step: 5,  cat: 'Pantry',   buy: { size: 100,  label: '100 g', price: 90 } },
  sweetpot:  { name: 'Sweet potato',           unit: 'g',  per: 100, kcal: 86,  p: 1.6,  c: 20,  f: 0.1, step: 10, cat: 'Vegetables', buy: { size: 500, label: '500 g', price: 30 } },
  suji:      { name: 'Suji / rava',            unit: 'g',  per: 100, kcal: 360, p: 10.4, c: 73,  f: 1,   step: 10, cat: 'Grains',   buy: { size: 500,  label: '500 g', price: 30 } },
  dalia:     { name: 'Dalia (broken wheat)',   unit: 'g',  per: 100, kcal: 342, p: 12,   c: 76,  f: 1.5, step: 10, cat: 'Grains',   buy: { size: 500,  label: '500 g', price: 35 } },
  ragi:      { name: 'Ragi flour',             unit: 'g',  per: 100, kcal: 328, p: 7.3,  c: 72,  f: 1.3, step: 10, cat: 'Grains',   buy: { size: 500,  label: '500 g', price: 45 } },
  pasta:     { name: 'Pasta (dry)',            unit: 'g',  per: 100, kcal: 371, p: 13,   c: 75,  f: 1.5, step: 10, cat: 'Grains',   buy: { size: 500,  label: '500 g', price: 80 } },
  seviyan:   { name: 'Vermicelli (seviyan)',   unit: 'g',  per: 100, kcal: 350, p: 10,   c: 75,  f: 1,   step: 10, cat: 'Grains',   buy: { size: 400,  label: '400 g', price: 40 } },
  peas:      { name: 'Green peas',             unit: 'g',  per: 100, kcal: 81,  p: 5.4,  c: 14,  f: 0.4, step: 10, cat: 'Vegetables', buy: { size: 500, label: '500 g frozen', price: 70 } },
  spinach:   { name: 'Spinach (palak)',        unit: 'g',  per: 100, kcal: 23,  p: 2.9,  c: 3.6, f: 0.4, step: 10, cat: 'Vegetables', buy: { size: 250, label: 'bunch', price: 20 }, perishable: true },
  mushroom:  { name: 'Mushroom',               unit: 'g',  per: 100, kcal: 22,  p: 3.1,  c: 3.3, f: 0.3, step: 10, cat: 'Vegetables', buy: { size: 200, label: '200 g box', price: 50 }, perishable: true },
  corn:      { name: 'Sweet corn',             unit: 'g',  per: 100, kcal: 86,  p: 3.3,  c: 19,  f: 1.4, step: 10, cat: 'Vegetables', buy: { size: 500, label: '500 g frozen', price: 90 } },
  apple:     { name: 'Apple',                  unit: 'pc', per: 1,   kcal: 95,  p: 0.5,  c: 25,  f: 0.3, step: 1,  cat: 'Fruits',   buy: { size: 1,    label: 'piece', price: 25 }, perishable: true },
  mango:     { name: 'Mango pulp / mango',     unit: 'g',  per: 100, kcal: 60,  p: 0.8,  c: 15,  f: 0.4, step: 10, cat: 'Fruits',   buy: { size: 850,  label: 'pulp can / 3 mangoes', price: 150 } },
  jaggery:   { name: 'Jaggery (gud)',          unit: 'g',  per: 100, kcal: 383, p: 0.4,  c: 98,  f: 0.1, step: 5,  cat: 'Pantry',   buy: { size: 500,  label: '500 g', price: 50 } },
  honey:     { name: 'Honey',                  unit: 'g',  per: 100, kcal: 304, p: 0.3,  c: 82,  f: 0,   step: 5,  cat: 'Pantry',   buy: { size: 250,  label: '250 g', price: 120 } },
  seeds:     { name: 'Pumpkin / flax seeds',   unit: 'g',  per: 100, kcal: 559, p: 30,   c: 11,  f: 49,  step: 5,  cat: 'Pantry',   buy: { size: 200,  label: '200 g', price: 120 } },
  cocoa:     { name: 'Cocoa powder',           unit: 'g',  per: 100, kcal: 228, p: 20,   c: 58,  f: 14,  step: 5,  cat: 'Pantry',   buy: { size: 100,  label: '100 g', price: 90 } },
  milkpowder:{ name: 'Milk powder (full cream)', unit: 'g', per: 100, kcal: 496, p: 26,   c: 38,  f: 27,  step: 5,  cat: 'Dairy',    buy: { size: 500,  label: '500 g pack', price: 260 } },
  whey:      { name: 'Whey protein (optional)',unit: 'scoop', per: 1, kcal: 120, p: 24,  c: 3,   f: 1.5, step: 1,  cat: 'Protein',  buy: { size: 30,   label: '1 kg tub (≈30 scoops)', price: 2200 }, protein: true },
};

// Items that grow/shrink to hit the calorie target (protein items stay fixed)
const SCALABLE = new Set(['oats', 'milk', 'pb', 'bread', 'rice', 'atta', 'poha', 'peanuts', 'oil', 'potato', 'almonds', 'dates', 'suji', 'dalia', 'ragi', 'pasta', 'seviyan', 'sweetpot', 'makhana', 'jaggery', 'honey', 'mango']);

// Diet substitutions (applied before scaling)
// veg: no chicken, no eggs. egg: no chicken.
const SUBS = {
  chicken: { egg: [['egg', 1 / 37], ['soya', 0.15]], veg: [['soya', 0.25], ['paneer', 0.4]] }, // per g chicken
  egg:     { veg: [['paneer', 35]] },                                                        // per egg
};

const SLOTS = [
  { id: 'breakfast', label: 'Breakfast',          time: '08:00', icon: '🌅' },
  { id: 'mid',       label: 'Mid-morning',        time: '11:00', icon: '🥜' },
  { id: 'lunch',     label: 'Lunch',              time: '13:30', icon: '🍛' },
  { id: 'pre',       label: 'Pre-workout',        time: '17:00', icon: '⚡' },
  { id: 'shake',     label: 'Post-workout shake', time: '19:00', icon: '🥤' },
  { id: 'dinner',    label: 'Dinner',             time: '21:00', icon: '🍽️' },
];

// Meal library: items = [foodId, qty]
const MEALS = {
  oatsBowl:   { name: 'Peanut-butter oats bowl', items: [['oats', 60], ['milk', 250], ['banana', 1], ['pb', 20], ['almonds', 10]], how: 'Cook oats in milk 4–5 min (or soak overnight). Top with sliced banana, peanut butter and chopped almonds.' },
  eggBhurji:  { name: 'Egg bhurji + toast + milk', items: [['egg', 3], ['bread', 4], ['oil', 5], ['veg', 50], ['milk', 250]], how: 'Sauté onion/tomato/chilli in oil, scramble the eggs in, salt + haldi. Serve with toast, glass of milk.' },
  chilla:     { name: 'Besan chilla + curd', items: [['besan', 80], ['veg', 50], ['oil', 10], ['curd', 150], ['banana', 1]], how: 'Mix besan + water + chopped onion/tomato + spices to a batter. Make 3–4 thin chillas on a pan. Eat with curd.' },
  pohaEggs:   { name: 'Poha with peanuts + boiled eggs', items: [['poha', 80], ['peanuts', 20], ['oil', 10], ['veg', 50], ['egg', 2]], how: 'Rinse poha, temper mustard seeds, onion, peanuts in oil, add poha + haldi + salt. Boil eggs 9 min alongside.' },

  pbSandwich: { name: 'PB-banana sandwich', items: [['bread', 2], ['pb', 25], ['banana', 1]], how: 'Spread peanut butter, add banana slices. Takes 2 minutes — carry it to college.' },
  chanaSnack: { name: 'Roasted chana + banana + almonds', items: [['rchana', 50], ['banana', 1], ['almonds', 10]], how: 'No cooking. Keep a box of roasted chana in your bag.' },
  curdBowl:   { name: 'Curd bowl with peanuts & dates', items: [['curd', 200], ['peanuts', 25], ['dates', 3]], how: 'Mix curd with chopped dates and roasted peanuts.' },

  dalRice:    { name: 'Dal-rice + sabzi + curd', items: [['rice', 80], ['dal', 60], ['veg', 150], ['oil', 10], ['curd', 150]], how: 'Pressure cook dal (3 whistles) and rice. Quick sabzi with seasonal vegetables. Make double and keep half for dinner if short on time.' },
  rajmaRice:  { name: 'Rajma chawal + salad', items: [['rice', 80], ['rajma', 60], ['veg', 100], ['oil', 10], ['curd', 100]], how: 'Soak rajma overnight. Pressure cook 6–7 whistles, then cook in onion-tomato masala. Serve with rice.' },
  chanaRoti:  { name: 'Chana masala + roti', items: [['atta', 90], ['chana', 60], ['veg', 100], ['oil', 10], ['curd', 100]], how: 'Soak chana overnight, pressure cook 5–6 whistles, cook in onion-tomato masala.' },
  chickenRice:{ name: 'Chicken curry + rice', items: [['rice', 80], ['chicken', 150], ['veg', 100], ['oil', 10]], how: 'Marinate chicken in curd + masala 15 min, cook in onion-tomato gravy 15–20 min. Serve with rice.' },

  preBanana:  { name: 'Banana + peanut butter toast', items: [['banana', 1], ['bread', 2], ['pb', 15]], how: 'Eat 45–60 min before training so you have energy and no heaviness.' },
  prePoha:    { name: 'Bread-omelette', items: [['egg', 2], ['bread', 2], ['oil', 5]], how: 'Quick 2-egg omelette, sandwich between toast.' },

  shake:      { name: 'Homemade mass-gainer shake', items: [['milk', 400], ['oats', 40], ['banana', 1], ['pb', 20], ['dates', 3]], how: 'Blend everything (or mash banana + dates and shake in a bottle). This one shake ≈ 650–700 kcal — the single most important meal for weight gain.' },

  chickenRoti:{ name: 'Chicken sabzi + roti', items: [['atta', 90], ['chicken', 150], ['veg', 100], ['oil', 10]], how: 'Dry chicken masala with capsicum/onion.' },
  paneerRoti: { name: 'Paneer bhurji + roti', items: [['atta', 90], ['paneer', 100], ['veg', 100], ['oil', 5]], how: 'Crumble paneer into onion-tomato masala, 5 min.' },
  eggCurry:   { name: 'Egg curry + rice', items: [['rice', 75], ['egg', 3], ['veg', 100], ['oil', 10], ['curd', 100]], how: 'Boil eggs, add to onion-tomato gravy. Serve with rice and curd.' },
  soyaPulao:  { name: 'Soya-veg pulao + curd', items: [['rice', 75], ['soya', 50], ['veg', 150], ['oil', 10], ['curd', 150]], how: 'Soak soya chunks in hot water 10 min, squeeze. Cook with rice, vegetables and whole spices in a pressure cooker (2 whistles).' },
  dalRoti:    { name: 'Dal tadka + roti + potato sabzi', items: [['atta', 90], ['dal', 60], ['potato', 150], ['oil', 10]], how: 'Dal with jeera-garlic tadka. Simple aloo sabzi.' },
};

// Names/steps when a meal's eggs or chicken get substituted for the day's diet
const MEAL_ALT = {
  eggBhurji:   { veg: { name: 'Paneer bhurji + toast + milk', how: 'Sauté onion/tomato/chilli in oil, crumble in the paneer, salt + haldi, 3 min. Serve with toast and a glass of milk.' } },
  pohaEggs:    { veg: { name: 'Poha with peanuts + paneer', how: 'Rinse poha, temper mustard seeds, onion, peanuts in oil, add poha + haldi + salt. Add paneer cubes for the last 2 min.' } },
  prePoha:     { veg: { name: 'Paneer toast sandwich', how: 'Pan-toast bread with crumbled paneer, salt, pepper and chopped onion inside.' } },
  eggCurry:    { veg: { name: 'Paneer curry + rice', how: 'Cube paneer, add to onion-tomato gravy for 5 min. Serve with rice and curd.' } },
  chickenRice: { egg: { name: 'Egg & soya curry + rice', how: 'Boil eggs; soak soya 10 min and squeeze. Simmer both in onion-tomato gravy 10 min. Serve with rice.' },
                 veg: { name: 'Soya-paneer curry + rice', how: 'Soak soya 10 min and squeeze; cube paneer. Simmer in onion-tomato gravy 10 min. Serve with rice.' } },
  chickenRoti: { egg: { name: 'Egg & soya masala + roti', how: 'Boil eggs; soak soya 10 min and squeeze. Cook dry with onion, capsicum and masala.' },
                 veg: { name: 'Soya-paneer masala + roti', how: 'Soak soya 10 min and squeeze; cube paneer. Cook dry with onion, capsicum and masala.' } },
};

// Weekly rotation (index 0 = Monday)
const WEEK_PLAN = [
  { breakfast: 'oatsBowl',  mid: 'pbSandwich', lunch: 'dalRice',     pre: 'preBanana', shake: 'shake', dinner: 'chickenRoti' },
  { breakfast: 'eggBhurji', mid: 'chanaSnack', lunch: 'rajmaRice',   pre: 'preBanana', shake: 'shake', dinner: 'paneerRoti' },
  { breakfast: 'chilla',    mid: 'pbSandwich', lunch: 'chickenRice', pre: 'prePoha',   shake: 'shake', dinner: 'dalRoti' },
  { breakfast: 'oatsBowl',  mid: 'chanaSnack', lunch: 'chanaRoti',   pre: 'prePoha', shake: 'shake', dinner: 'eggCurry' },
  { breakfast: 'pohaEggs',  mid: 'pbSandwich', lunch: 'dalRice',     pre: 'preBanana', shake: 'shake', dinner: 'chickenRoti' },
  { breakfast: 'eggBhurji', mid: 'curdBowl',   lunch: 'dalRoti',     pre: 'prePoha',   shake: 'shake', dinner: 'paneerRoti' },
  { breakfast: 'chilla',    mid: 'pbSandwich', lunch: 'rajmaRice',   pre: 'preBanana', shake: 'shake', dinner: 'soyaPulao' },
];

/* ---------------- Workouts ----------------
   Equipment: floor, a sturdy chair, a backpack loaded with books/water bottles
   (≈5–10 kg), a towel and a door. A resistance band is optional.
   sets/reps arrays = [weeks 1–2, weeks 3–5, weeks 6–8]  */
const EX = {
  pushup:     { name: 'Push-ups', v: ['Incline/knee push-ups', 'Standard push-ups', 'Decline push-ups (feet on chair)'], sets: [3, 4, 4], reps: ['8–12', '10–15', '10–15'], tip: 'Body in a straight line, chest to 1 fist from floor, elbows at ~45°.' },
  pike:       { name: 'Pike push-ups', v: ['Pike push-ups', 'Pike push-ups', 'Feet-elevated pike push-ups'], sets: [3, 3, 4], reps: ['6–10', '8–12', '8–12'], tip: 'Hips high, lower your head between your hands. Builds shoulders.' },
  dips:       { name: 'Chair dips', v: ['Chair dips (knees bent)', 'Chair dips (legs straight)', 'Chair dips + backpack on lap'], sets: [3, 3, 4], reps: ['8–12', '10–15', '10–12'], tip: 'Shoulders down, go to ~90° at the elbow. Triceps.' },
  bpPress:    { name: 'Backpack overhead press', v: ['Backpack press (light)', 'Backpack press', 'Backpack press (heavier, 3s down)'], sets: [3, 3, 4], reps: ['10–12', '10–12', '8–10'], tip: 'Hold the backpack by its sides, press straight overhead, brace your core.' },
  diamond:    { name: 'Diamond push-ups', v: ['Knee diamond push-ups', 'Diamond push-ups', 'Diamond push-ups (3s down)'], sets: [2, 3, 3], reps: ['6–10', '8–12', '8–12'], tip: 'Hands together under the chest. Triceps + inner chest.' },
  plank:      { name: 'Plank', v: ['Plank', 'Plank', 'Plank with shoulder taps'], sets: [3, 3, 3], reps: ['30s', '45s', '60s'], tip: 'Squeeze glutes, ribs down, don\'t let hips sag.' },

  squat:      { name: 'Squats', v: ['Bodyweight squats', 'Backpack goblet squats', 'Backpack pause squats (2s at bottom)'], sets: [3, 4, 4], reps: ['15', '12–15', '10–12'], tip: 'Feet shoulder-width, knees track over toes, go to at least parallel.' },
  bss:        { name: 'Bulgarian split squats', v: ['Split squats', 'Bulgarian split squats (rear foot on chair)', 'Bulgarian split squats + backpack'], sets: [3, 3, 4], reps: ['8/leg', '10/leg', '10/leg'], tip: 'Front knee stable, torso slightly forward for more glutes.' },
  bridge:     { name: 'Glute bridges', v: ['Glute bridges', 'Backpack glute bridges', 'Single-leg glute bridges'], sets: [3, 3, 4], reps: ['15', '15', '12/leg'], tip: 'Drive through heels, squeeze glutes at the top for 1 second.' },
  calf:       { name: 'Calf raises', v: ['Calf raises', 'Single-leg calf raises', 'Single-leg calf raises on a step'], sets: [3, 3, 4], reps: ['20', '15/leg', '15/leg'], tip: 'Full stretch at the bottom, pause at the top.' },
  wallsit:    { name: 'Wall sit', v: ['Wall sit', 'Wall sit', 'Wall sit + backpack on thighs'], sets: [2, 3, 3], reps: ['30s', '45s', '60s'], tip: 'Thighs parallel to floor, back flat on the wall.' },
  legraise:   { name: 'Lying leg raises', v: ['Bent-knee leg raises', 'Lying leg raises', 'Lying leg raises (slow 3s down)'], sets: [3, 3, 3], reps: ['10', '12', '12–15'], tip: 'Lower back pressed into the floor.' },

  tableRow:   { name: 'Rows (table or towel-door)', v: ['Towel door rows', 'Under-table inverted rows (knees bent)', 'Under-table inverted rows (legs straight)'], sets: [3, 4, 4], reps: ['10–12', '8–12', '8–12'], tip: 'Use a STURDY table. Pull chest to the edge, squeeze shoulder blades. Main back builder.' },
  bpRow:      { name: 'Backpack bent-over rows', v: ['Backpack rows', 'Backpack rows', 'Single-arm backpack rows (heavier)'], sets: [3, 4, 4], reps: ['12', '10–12', '10/arm'], tip: 'Hinge at hips, flat back, pull the bag to your belly button.' },
  curl:       { name: 'Backpack bicep curls', v: ['Backpack curls', 'Backpack curls', 'Backpack curls (3s down)'], sets: [3, 3, 4], reps: ['12', '12–15', '10–12'], tip: 'Elbows pinned to your sides, no swinging.' },
  snowAngel:  { name: 'Reverse snow angels', v: ['Reverse snow angels', 'Reverse snow angels', 'Reverse snow angels (1 kg bottles)'], sets: [3, 3, 3], reps: ['10', '12', '12'], tip: 'Lie face down, arms sweep from hips to overhead. Rear delts + posture.' },
  superman:   { name: 'Superman hold', v: ['Superman hold', 'Superman hold', 'Superman hold'], sets: [3, 3, 3], reps: ['20s', '30s', '40s'], tip: 'Lift chest and legs together, squeeze lower back and glutes.' },

  lunge:      { name: 'Reverse lunges', v: ['Reverse lunges', 'Backpack reverse lunges', 'Backpack reverse lunges (slow)'], sets: [3, 3, 4], reps: ['10/leg', '10/leg', '10/leg'], tip: 'Step back, back knee nearly touches the floor.' },
  rdl:        { name: 'Backpack Romanian deadlift', v: ['Backpack RDL', 'Backpack RDL', 'Single-leg backpack RDL'], sets: [3, 4, 4], reps: ['12', '12', '10/leg'], tip: 'Push hips back, soft knees, feel the hamstring stretch, flat back.' },
  stepup:     { name: 'Step-ups', v: ['Step-ups (low step)', 'Chair step-ups', 'Chair step-ups + backpack'], sets: [3, 3, 3], reps: ['10/leg', '10/leg', '10/leg'], tip: 'Use a sturdy chair against a wall. Push through the top foot.' },
  sideplank:  { name: 'Side plank', v: ['Side plank (knees)', 'Side plank', 'Side plank with hip dips'], sets: [2, 3, 3], reps: ['20s/side', '30s/side', '40s/side'], tip: 'Body straight, hips stacked.' },
  climber:    { name: 'Mountain climbers', v: ['Mountain climbers', 'Mountain climbers', 'Mountain climbers'], sets: [3, 3, 3], reps: ['20', '30', '40'], tip: 'Fast but controlled, hips level.' },

  walk:       { name: 'Brisk walk', v: ['Brisk walk', 'Brisk walk', 'Brisk walk'], sets: [1, 1, 1], reps: ['20 min', '25 min', '30 min'], tip: 'About 100 steps/min (≈5 km/h): 20 min ≈ 2,000 steps, 25 min ≈ 2,500, 30 min ≈ 3,000. Recovery pace — never more than 40 min while bulking.' },
  stretch:    { name: 'Full-body stretching', v: ['Stretch routine', 'Stretch routine', 'Stretch routine'], sets: [1, 1, 1], reps: ['10 min', '10 min', '10 min'], tip: '6 stretches, 30–45 s each (both sides) — see the steps below.' },
};

const WORKOUT_WEEK = [
  { title: 'Upper A — Push',  focus: 'Chest · Shoulders · Triceps', ex: ['pushup', 'pike', 'dips', 'bpPress', 'diamond', 'plank'] },
  { title: 'Lower A',         focus: 'Quads · Glutes · Core',       ex: ['squat', 'bss', 'bridge', 'calf', 'wallsit', 'legraise'] },
  { title: 'Active Recovery', focus: 'Walk + mobility',             ex: ['walk', 'stretch'], rest: true },
  { title: 'Upper B — Pull',  focus: 'Back · Biceps · Rear delts',  ex: ['tableRow', 'bpRow', 'curl', 'snowAngel', 'superman', 'pushup'] },
  { title: 'Lower B',         focus: 'Hamstrings · Glutes · Core',  ex: ['lunge', 'rdl', 'stepup', 'bridge', 'sideplank', 'climber'] },
  { title: 'Full Body + Arms',focus: 'Pump day',                    ex: ['pushup', 'tableRow', 'squat', 'curl', 'dips', 'plank'] },
  { title: 'Rest Day',        focus: 'Sleep, eat, prep for the week', ex: ['walk', 'stretch'], rest: true },
];

const PHASES = [
  { name: 'Foundation', weeks: [1, 2], note: 'Learn form, build the eating habit. Stop each set 2–3 reps before failure.' },
  { name: 'Build',      weeks: [3, 5], note: 'Add a set, use the backpack. Last 1–2 reps of each set should be hard.' },
  { name: 'Peak',       weeks: [6, 8], note: 'Harder variations and slow negatives. Take most sets close to failure.' },
];
