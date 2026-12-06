/* GainForge — recipe library.
   ~60 hand-written base recipes for a student cooking alone (one pan, pressure cooker,
   no oven). Each base recipe has protein / base / add-on options; every combination
   is a separate recipe with its own ingredients, steps, nutrition and cost. */

const Recipes = (() => {
  /* ---------- reusable options ---------- */
  const P = {
    paneer:  { l: 'Paneer',      d: 'veg',    it: [['paneer', 100]], prep: 'Cut 100 g paneer into cubes.' },
    soya:    { l: 'Soya',        d: 'veg',    it: [['soya', 50]],    prep: 'Soak 50 g soya chunks in hot salted water for 10 min, squeeze out all the water.' },
    egg:     { l: 'Egg',         d: 'egg',    it: [['egg', 3]],      prep: 'Hard-boil 3 eggs (9 min), cool, peel and halve.' },
    chicken: { l: 'Chicken',     d: 'nonveg', it: [['chicken', 150]], prep: 'Cut 150 g chicken into bite-size pieces; marinate with 1 tbsp curd, salt, haldi, chilli (10 min or overnight).' },
    chana:   { l: 'Chole',       d: 'veg',    it: [['chana', 60]],   prep: 'Soak 60 g chana overnight, pressure cook with salt for 5–6 whistles.' },
    rajma:   { l: 'Rajma',       d: 'veg',    it: [['rajma', 60]],   prep: 'Soak 60 g rajma overnight, pressure cook with salt for 6–7 whistles until soft.' },
    tofu:    { l: 'Tofu',        d: 'veg',    it: [['tofu', 150]],   prep: 'Press 150 g tofu in a cloth to remove water, cut into cubes.' },
    fish:    { l: 'Fish',        d: 'nonveg', it: [['fish', 150]],   prep: 'Rub 150 g fish pieces with salt, haldi and lemon; rest 10 min.' },
    sprouts: { l: 'Sprouts',     d: 'veg',    it: [['sprouts', 120]], prep: 'Rinse 120 g moong sprouts (or soak moong 8 h, then tie in a wet cloth 12 h).' },
    dal:     { l: 'Moong dal',   d: 'veg',    it: [['dal', 60]],     prep: 'Rinse 60 g moong dal and soak 15 min.' },
    mushroom:{ l: 'Mushroom-paneer', d: 'veg', it: [['mushroom', 100], ['paneer', 60]], prep: 'Slice 100 g mushrooms, cube 60 g paneer.' },
  };
  const scramble = {
    egg:    { l: 'Egg',    d: 'egg', it: [['egg', 3]],      prep: 'Beat 3 eggs with salt and pepper.' },
    paneer: { l: 'Paneer', d: 'veg', it: [['paneer', 100]], prep: 'Crumble 100 g paneer by hand.' },
    soya:   { l: 'Soya',   d: 'veg', it: [['soya', 50]],    prep: 'Soak 50 g soya granules/chunks in hot water 10 min, squeeze and chop finely.' },
    tofu:   { l: 'Tofu',   d: 'veg', it: [['tofu', 150]],   prep: 'Crumble 150 g pressed tofu.' },
    chicken:{ l: 'Chicken',d: 'nonveg', it: [['chicken', 120]], prep: 'Finely chop or mince 120 g chicken.' },
  };
  const C = {
    rice:   { l: 'rice',        it: [['rice', 80]],                 step: 'Cook 80 g rice (1:2 water, or 3 whistles in the cooker).' },
    jeera:  { l: 'jeera rice',  it: [['rice', 80], ['oil', 5]],     step: 'Jeera rice: crackle 1 tsp jeera in ghee, add 80 g washed rice + 160 ml water, cook covered 12 min.' },
    roti:   { l: 'roti',        it: [['atta', 90]],                 step: 'Knead 90 g atta and make 3 rotis.' },
    paratha:{ l: 'paratha',     it: [['atta', 90], ['oil', 10]],    step: 'Make 3 layered parathas from 90 g atta with a little oil.' },
    ragi:   { l: 'ragi roti',   it: [['ragi', 40], ['atta', 50]],   step: 'Mix 40 g ragi + 50 g atta with warm water, make 3 rotis.' },
    bread:  { l: 'toast',       it: [['bread', 3]],                 step: 'Toast 3 slices of bread on a pan.' },
    dalia:  { l: 'dalia',       it: [['dalia', 70]],                step: 'Cook 70 g dalia with salt and 2.5x water (2 whistles).' },
    sweetpot:{ l: 'sweet potato', it: [['sweetpot', 200]],          step: 'Pressure cook 200 g sweet potato (2 whistles), peel and cube.' },
    none:   { l: '',            it: [] },
  };
  const pick = (src, keys) => keys.map(k => [k, src[k]]);

  /* ---------- base recipes ----------
     n: name pattern ({P} {C} {X}); ty: breakfast | main | snack | shake | sweet
     time: minutes; b: base ingredients; dims: option lists; s: steps */
  const T = [
    // ===== Breakfast =====
    { n: '{P} bhurji with {C}', ty: 'breakfast', e: '🍳', time: 12, onepot: true, b: [['veg', 80], ['oil', 8]],
      dims: { P: pick(scramble, ['egg', 'paneer', 'soya', 'tofu', 'chicken']), C: pick(C, ['bread', 'roti', 'paratha', 'ragi']) },
      s: ['Heat oil, sauté chopped onion, green chilli and tomato 3 min.', 'Add haldi, salt, a pinch of garam masala.', 'Add the {p} and stir-cook 3–5 min until cooked through. Finish with coriander.'] },
    { n: 'Masala oats with {P}', ty: 'breakfast', e: '🥣', time: 12, onepot: true, b: [['oats', 60], ['veg', 80], ['oil', 5]],
      dims: { P: pick({ ...P, egg: { ...scramble.egg, prep: 'Beat 2 eggs.', it: [['egg', 2]] } }, ['egg', 'paneer', 'soya', 'sprouts', 'tofu']) },
      s: ['Sauté onion, tomato, peas/carrot in oil 2 min.', 'Add the {p}, cook 2 min.', 'Add 60 g oats, salt, haldi, 250 ml water. Cook 4–5 min stirring until creamy.'] },
    { n: '{P} stuffed {C}', ty: 'breakfast', e: '🫓', time: 25, b: [['oil', 10], ['curd', 100]],
      dims: { P: [['aloo', { l: 'Aloo', d: 'veg', it: [['potato', 150]], prep: 'Boil and mash 150 g potato with salt, chilli, jeera.' }], ['paneer', { l: 'Paneer', d: 'veg', it: [['paneer', 80]], prep: 'Grate 80 g paneer, mix with chilli, coriander, salt.' }], ['soya', { l: 'Soya', d: 'veg', it: [['soya', 40]], prep: 'Soak 40 g soya, squeeze and mince; mix with chilli, salt, amchur.' }], ['sattu', { l: 'Sattu', d: 'veg', it: [['sattu', 50]], prep: 'Mix 50 g sattu with chopped onion, chilli, lemon, salt, a little mustard oil.' }], ['egg', { l: 'Egg', d: 'egg', it: [['egg', 2]], prep: 'Keep 2 beaten eggs ready (for egg paratha).' }], ['gobi', { l: 'Veg', d: 'veg', it: [['veg', 120]], prep: 'Grate 120 g cauliflower/mooli/carrot, squeeze water, add spices.' }]],
              C: [['atta', { l: 'paratha', it: [['atta', 90]] }], ['ragi', { l: 'ragi-paratha', it: [['atta', 60], ['ragi', 30]] }], ['besan', { l: 'besan-paratha', it: [['atta', 60], ['besan', 30]] }]] },
      s: ['Knead the flour into soft dough; make 3 balls.', 'Roll each slightly, put filling in the centre, seal and roll gently.', 'Cook on a hot tawa with a little oil until golden spots on both sides.', 'Eat with 100 g curd.'] },
    { n: '{C} chilla with {P}', ty: 'breakfast', e: '🥞', time: 15, b: [['veg', 60], ['oil', 10]],
      dims: { C: [['besan', { l: 'Besan', it: [['besan', 80]] }], ['moong', { l: 'Moong dal', it: [['dal', 80]], prep: 'Soak moong dal 4 h (or overnight) and grind to batter.' }], ['oats', { l: 'Oats-besan', it: [['oats', 40], ['besan', 40]] }], ['ragi', { l: 'Ragi-besan', it: [['ragi', 40], ['besan', 40]] }], ['suji', { l: 'Rava', it: [['suji', 60], ['curd', 60]] }]],
              P: pick({ ...P, paneer: { ...P.paneer, it: [['paneer', 60]], prep: 'Grate 60 g paneer for the filling.' }, egg: { l: 'Egg', d: 'egg', it: [['egg', 2]], prep: 'Beat 2 eggs to pour on top.' }, plain: { l: 'curd', d: 'veg', it: [['curd', 150]], prep: '' }, soya: { ...P.soya, it: [['soya', 30]], prep: 'Soak 30 g soya granules, squeeze.' } }, ['paneer', 'egg', 'plain', 'soya', 'sprouts']) },
      s: ['Make a pourable batter of the flour with water, chopped onion, tomato, chilli, ajwain and salt.', 'Spread thin on a hot oiled pan; add the {p} on top (or serve alongside).', 'Cook 2 min each side. Makes 3–4 chillas.'] },
    { n: 'Poha with {P}', ty: 'breakfast', e: '🍚', time: 12, onepot: true, b: [['poha', 80], ['veg', 60], ['oil', 8]],
      dims: { P: [['peanut', { l: 'peanuts', d: 'veg', it: [['peanuts', 30]] }], ['egg', { l: 'boiled eggs', d: 'egg', it: [['egg', 2]], prep: 'Boil 2 eggs (9 min).' }], ['soya', { l: 'soya', d: 'veg', it: [['soya', 30]], prep: 'Soak 30 g soya, squeeze.' }], ['sprouts', { l: 'sprouts', d: 'veg', it: [['sprouts', 100]] }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['chicken', { l: 'chicken', d: 'nonveg', it: [['chicken', 80]], prep: 'Use 80 g leftover/boiled shredded chicken.' }]] },
      s: ['Rinse poha in a sieve, let it soften 3 min.', 'Temper mustard seeds, curry leaves, onion, green chilli in oil; add {p} and cook 2–3 min.', 'Add poha, haldi, salt, a pinch of sugar; mix, cover 2 min. Squeeze lemon.'] },
    { n: '{C} upma with {P}', ty: 'breakfast', e: '🥘', time: 15, onepot: true, b: [['veg', 80], ['oil', 8]],
      dims: { C: [['suji', { l: 'Rava', it: [['suji', 70]] }], ['dalia', { l: 'Dalia', it: [['dalia', 70]] }], ['oats', { l: 'Oats', it: [['oats', 60]] }], ['seviyan', { l: 'Vermicelli', it: [['seviyan', 70]] }]],
              P: [['peanut', { l: 'peanuts', d: 'veg', it: [['peanuts', 25]] }], ['egg', { l: 'egg', d: 'egg', it: [['egg', 2]], prep: 'Scramble 2 eggs separately and fold in at the end.' }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['sprouts', { l: 'sprouts', d: 'veg', it: [['sprouts', 100]] }], ['soya', { l: 'soya', d: 'veg', it: [['soya', 30]], prep: 'Soak 30 g soya, squeeze, chop.' }]] },
      s: ['Dry-roast the grain 3 min, keep aside.', 'Temper mustard, urad dal, curry leaves, onion, veg in oil; add {p}.', 'Add 2x hot water and salt, boil, then stir in the grain. Cover and cook on low 3–5 min.'] },
    { n: 'Overnight oats — {X} ({C})', ty: 'breakfast', e: '🫙', time: 5, nocook: true, b: [['oats', 60], ['seeds', 10]],
      dims: { X: [['pbb', { l: 'PB-banana', it: [['pb', 20], ['banana', 1]] }], ['apple', { l: 'apple-cinnamon', it: [['apple', 1], ['honey', 10]] }], ['dates', { l: 'dates-almond', it: [['dates', 3], ['almonds', 15]] }], ['mango', { l: 'mango', it: [['mango', 120]] }], ['choco', { l: 'chocolate-peanut', it: [['cocoa', 10], ['peanuts', 20], ['honey', 10]] }]],
              C: [['milk', { l: 'milk', it: [['milk', 250]] }], ['curd', { l: 'curd', it: [['curd', 200], ['milk', 100]] }], ['whey', { l: 'milk + whey', it: [['milk', 250], ['whey', 1]], d: 'veg' }]] },
      s: ['In a jar mix oats, seeds and the {c}.', 'Top with {x}. Close and refrigerate overnight.', 'Eat cold in the morning — zero cooking.'] },
    { n: '{P} sandwich', ty: 'breakfast', e: '🥪', time: 8, b: [['bread', 4], ['veg', 50]],
      dims: { P: [['paneer', { l: 'Paneer-tikka', d: 'veg', it: [['paneer', 80], ['curd', 20]], prep: 'Toss 80 g paneer cubes with curd + masala, pan-fry 3 min.' }], ['egg', { l: 'Egg-mayo-style', d: 'egg', it: [['egg', 3], ['curd', 30]], prep: 'Boil 3 eggs, mash with hung curd, salt, pepper.' }], ['chicken', { l: 'Chicken', d: 'nonveg', it: [['chicken', 100], ['curd', 20]], prep: 'Boil 100 g chicken with salt, shred, mix with curd + pepper.' }], ['chana', { l: 'Chana-mash', d: 'veg', it: [['chana', 50]], prep: 'Mash 50 g boiled chana with onion, lemon, chaat masala.' }], ['pbb', { l: 'PB-banana', d: 'veg', it: [['pb', 30], ['banana', 1]] }], ['cheese', { l: 'Cheese-corn', d: 'veg', it: [['cheese', 2], ['corn', 50]] }], ['sprouts', { l: 'Sprouts', d: 'veg', it: [['sprouts', 80], ['cheese', 1]] }], ['soya', { l: 'Soya-keema', d: 'veg', it: [['soya', 40], ['oil', 5]], prep: 'Soak 40 g soya, mince, sauté with onion + masala 4 min.' }]] },
      s: ['Prepare the filling.', 'Layer onto bread with sliced onion, tomato, cucumber.', 'Toast on a pan with a little butter/oil, 2 min per side.'] },
    { n: '{X} omelette with {C}', ty: 'breakfast', e: '🍳', time: 8, b: [['egg', 3], ['oil', 5]],
      dims: { X: [['masala', { l: 'Masala', it: [['veg', 60]] }], ['spinach', { l: 'Palak', it: [['spinach', 60]] }], ['cheese', { l: 'Cheese', it: [['cheese', 1], ['veg', 30]] }], ['paneer', { l: 'Paneer', it: [['paneer', 50], ['veg', 30]] }], ['mushroom', { l: 'Mushroom', it: [['mushroom', 80]] }], ['chicken', { l: 'Chicken', it: [['chicken', 60]], d: 'nonveg' }]],
              C: pick(C, ['bread', 'roti', 'paratha', 'none']) },
      s: ['Beat 3 eggs with salt, pepper, chopped onion & chilli; mix in the {x} filling.', 'Pour into a hot oiled pan, cover, cook 2 min, flip, 1 min more.'] },
    { n: '{X} dalia', ty: 'breakfast', e: '🥣', time: 15, onepot: true, b: [['dalia', 70]],
      dims: { X: [['sweet', { l: 'Sweet milk', it: [['milk', 300], ['jaggery', 15], ['almonds', 10]] }], ['veg', { l: 'Vegetable', it: [['veg', 120], ['oil', 8], ['dal', 30]] }], ['egg', { l: 'Egg-veg', it: [['veg', 80], ['egg', 2], ['oil', 8]], d: 'egg' }], ['paneer', { l: 'Paneer-veg', it: [['veg', 80], ['paneer', 60], ['oil', 8]] }]] },
      s: ['Roast dalia in a cooker 2 min.', 'Add the {x} ingredients and 3x water/milk.', 'Pressure cook 2–3 whistles. Adjust thickness with water.'] },

    // ===== Mains =====
    { n: '{P} curry with {C}', ty: 'main', e: '🍛', time: 30, b: [['veg', 120], ['oil', 10]],
      dims: { P: pick(P, ['paneer', 'soya', 'egg', 'chicken', 'chana', 'rajma', 'tofu', 'fish', 'mushroom']), C: pick(C, ['rice', 'jeera', 'roti', 'ragi']) },
      s: ['Heat oil, add jeera, then 1 chopped onion; fry till golden (5 min).', 'Add ginger-garlic, 1 chopped tomato, haldi, chilli, dhania, salt; cook till oil separates.', 'Add the {p} with 150 ml water; simmer 8–15 min. Finish with garam masala.'] },
    { n: '{P} pulao', ty: 'main', e: '🍚', time: 25, onepot: true, b: [['rice', 90], ['veg', 120], ['oil', 10], ['curd', 100]],
      dims: { P: pick({ ...P, peas: { l: 'Matar-paneer', d: 'veg', it: [['peas', 80], ['paneer', 60]] } }, ['soya', 'chicken', 'egg', 'paneer', 'chana', 'peas', 'tofu']) },
      s: ['In the cooker heat oil with bay leaf, jeera, cloves; fry sliced onion.', 'Add vegetables and the {p}; sauté 3 min with salt & garam masala.', 'Add washed rice + 180 ml water. 2 whistles. Serve with curd.'] },
    { n: '{P} biryani (cooker)', ty: 'main', e: '🍲', time: 40, onepot: true, b: [['rice', 90], ['veg', 80], ['oil', 12], ['curd', 100]],
      dims: { P: pick(P, ['chicken', 'egg', 'soya', 'paneer', 'mushroom', 'fish']) },
      s: ['Marinate {p} in curd, biryani masala, ginger-garlic, salt (15 min).', 'Fry onions until brown in the cooker, add marinated {p}, cook 5 min.', 'Add soaked rice + 170 ml water, mint, coriander. 1 whistle, then rest 10 min.'] },
    { n: '{X} khichdi with {P}', ty: 'main', e: '🥘', time: 20, onepot: true, b: [['rice', 60], ['dal', 50], ['veg', 100], ['oil', 8], ['curd', 100]],
      dims: { X: [['moong', { l: 'Moong', it: [] }], ['masala', { l: 'Masala', it: [['peas', 40]] }], ['palak', { l: 'Palak', it: [['spinach', 80]] }], ['dalia', { l: 'Dalia', it: [['dalia', 30]] }]],
              P: [['plain', { l: 'ghee & curd', d: 'veg', it: [['oil', 5]] }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['soya', { l: 'soya', d: 'veg', it: [['soya', 30]], prep: 'Soak 30 g soya, squeeze.' }], ['egg', { l: 'boiled eggs', d: 'egg', it: [['egg', 2]], prep: 'Boil 2 eggs.' }]] },
      s: ['Wash rice + dal together.', 'In the cooker temper jeera, hing, ginger; add vegetables, rice, dal, haldi, salt and 4x water.', '3–4 whistles. Serve with {p}.'] },
    { n: '{X} with {C}', ty: 'main', e: '🍲', time: 25, b: [['oil', 8], ['veg', 60]],
      dims: { X: [['tadka', { l: 'Dal tadka', it: [['dal', 70]] }], ['palak', { l: 'Dal palak', it: [['dal', 70], ['spinach', 100]] }], ['makhani', { l: 'Dal makhani (quick)', it: [['rajma', 30], ['dal', 40], ['milk', 50]] }], ['sambar', { l: 'Sambar', it: [['dal', 70], ['veg', 100]] }], ['chana', { l: 'Chana dal', it: [['dal', 70]] }], ['panchmel', { l: 'Mixed dal + paneer', it: [['dal', 60], ['paneer', 50]] }]],
              C: pick(C, ['rice', 'jeera', 'roti', 'ragi']) },
      s: ['Pressure cook the dal with haldi and salt (3–4 whistles).', 'Tadka: ghee/oil, jeera, garlic, red chilli, onion-tomato; pour over dal and simmer 5 min.'] },
    { n: '{P} kathi roll', ty: 'main', e: '🌯', time: 20, b: [['atta', 90], ['veg', 80], ['oil', 10], ['curd', 30]],
      dims: { P: pick(P, ['paneer', 'chicken', 'egg', 'soya', 'chana', 'tofu']) },
      s: ['Make 3 rotis/parathas.', 'Pan-fry the {p} with onion, capsicum, tikka masala and salt (5–8 min).', 'Spread curd-mint chutney on roti, fill, roll tightly.'] },
    { n: '{P} fried rice', ty: 'main', e: '🍳', time: 15, onepot: true, b: [['rice', 90], ['veg', 120], ['oil', 10]],
      dims: { P: pick({ ...scramble, chana: P.chana }, ['egg', 'chicken', 'paneer', 'soya', 'tofu']) },
      s: ['Use cold leftover rice (or cook and cool).', 'On high heat fry garlic, the {p}, then chopped veggies 3 min.', 'Add rice, soy sauce/salt, pepper; toss 2 min.'] },
    { n: '{P} pasta — {X}', ty: 'main', e: '🍝', time: 20, b: [['pasta', 90], ['veg', 80], ['oil', 8]],
      dims: { P: pick(P, ['chicken', 'paneer', 'egg', 'soya', 'chana', 'mushroom']), X: [['red', { l: 'red masala', it: [['veg', 60]] }], ['white', { l: 'white sauce', it: [['milk', 150], ['cheese', 1], ['atta', 10]] }]] },
      s: ['Boil pasta in salted water 9–10 min, drain.', 'Cook the {p} in oil with garlic and onion.', 'For red: add tomato puree + chilli flakes. For white: stir 10 g atta in oil, whisk in milk + cheese till thick.', 'Toss pasta in the sauce.'] },
    { n: '{P} tikka with {C}', ty: 'main', e: '🍢', time: 25, b: [['curd', 60], ['veg', 80], ['oil', 10]],
      dims: { P: pick(P, ['paneer', 'chicken', 'tofu', 'fish', 'soya', 'mushroom']), C: pick(C, ['roti', 'rice', 'paratha', 'sweetpot']) },
      s: ['Marinate {p} with curd, ginger-garlic, kashmiri chilli, garam masala, salt, lemon (20 min+).', 'Thread with onion & capsicum (or not) and pan-grill on medium heat until charred.'] },
    { n: '{P} keema with {C}', ty: 'main', e: '🥘', time: 25, b: [['veg', 100], ['peas', 50], ['oil', 10]],
      dims: { P: [['soya', { ...P.soya, l: 'Soya', prep: 'Soak 60 g soya, squeeze and mince in a grinder.', it: [['soya', 60]] }], ['chicken', { l: 'Chicken', d: 'nonveg', it: [['chicken', 150]], prep: 'Mince 150 g chicken (ask the shop).' }], ['egg', { l: 'Egg', d: 'egg', it: [['egg', 3]], prep: 'Boil and grate 3 eggs.' }], ['paneer', { l: 'Paneer', d: 'veg', it: [['paneer', 100]], prep: 'Grate 100 g paneer.' }]],
              C: pick(C, ['roti', 'bread', 'rice', 'paratha']) },
      s: ['Fry onion till golden, add ginger-garlic, tomato and spices.', 'Add the {p} keema and peas; cook 8–10 min.', 'Finish with garam masala and coriander.'] },
    { n: 'Aloo-{P} sabzi with {C}', ty: 'main', e: '🥔', time: 25, b: [['potato', 150], ['oil', 10], ['veg', 60]],
      dims: { P: pick({ ...P, peas: { l: 'matar', d: 'veg', it: [['peas', 100]] } }, ['soya', 'paneer', 'egg', 'peas', 'chana', 'chicken']), C: pick(C, ['roti', 'paratha', 'rice']) },
      s: ['Cube potatoes, temper jeera in oil, add potatoes with haldi, chilli, salt.', 'Add the {p} and 100 ml water; cover and cook 12 min.'] },
    { n: '{P} rajma-style bowl with {C}', ty: 'main', e: '🍛', time: 35, b: [['veg', 100], ['oil', 10], ['curd', 100]],
      dims: { P: pick(P, ['rajma', 'chana']), C: pick(C, ['rice', 'jeera', 'roti']) },
      s: ['Cook onion-tomato masala with ginger-garlic, jeera, chole/rajma masala.', 'Add the boiled {p} with its water, mash a few, simmer 10–15 min.'] },
    { n: 'Curd rice with {P}', ty: 'main', e: '🍚', time: 15, b: [['rice', 80], ['curd', 200], ['oil', 5]],
      dims: { P: [['peanut', { l: 'peanuts', d: 'veg', it: [['peanuts', 25]] }], ['sprouts', { l: 'sprouts', d: 'veg', it: [['sprouts', 80]] }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['egg', { l: 'boiled egg', d: 'egg', it: [['egg', 2]] }], ['pomegranate', { l: 'fruit & seeds', d: 'veg', it: [['apple', 1], ['seeds', 10]] }]] },
      s: ['Mash soft-cooked rice, mix with curd, salt and a little milk.', 'Temper mustard, urad dal, curry leaves, chilli; pour over. Top with {p}.'] },
    { n: 'Lemon rice with {P}', ty: 'main', e: '🍋', time: 15, onepot: true, b: [['rice', 90], ['peanuts', 20], ['oil', 8]],
      dims: { P: [['egg', { l: 'eggs', d: 'egg', it: [['egg', 2]] }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 70]] }], ['chana', { l: 'chana', d: 'veg', it: [['chana', 40]] }], ['chicken', { l: 'chicken', d: 'nonveg', it: [['chicken', 100]] }], ['soya', { l: 'soya', d: 'veg', it: [['soya', 30]] }]] },
      s: ['Temper mustard, chana dal, peanuts, curry leaves, chilli, haldi in oil.', 'Add the {p} and cooked rice, salt and lemon juice; toss.'] },
    { n: '{P} salad bowl with {C}', ty: 'main', e: '🥗', time: 10, nocook: true, b: [['veg', 150], ['oil', 5], ['seeds', 10]],
      dims: { P: [['sprouts', { l: 'Sprouts', d: 'veg', it: [['sprouts', 150]] }], ['chana', { l: 'Chana', d: 'veg', it: [['chana', 60]], prep: 'Use boiled chana.' }], ['paneer', { l: 'Paneer', d: 'veg', it: [['paneer', 100]] }], ['chicken', { l: 'Chicken', d: 'nonveg', it: [['chicken', 120]], prep: 'Use boiled/grilled chicken.' }], ['egg', { l: 'Egg', d: 'egg', it: [['egg', 3]], prep: 'Use 3 boiled eggs.' }], ['rajma', { l: 'Rajma', d: 'veg', it: [['rajma', 50]], prep: 'Use boiled rajma.' }]],
              C: [['potato', { l: 'potato', it: [['potato', 150]] }], ['corn', { l: 'corn', it: [['corn', 100]] }], ['sweetpot', C.sweetpot], ['rice', C.rice]] },
      s: ['Chop onion, tomato, cucumber, carrot.', 'Mix with the {p}, {c}, lemon, chaat masala, salt, seeds and a drizzle of oil.'] },
    { n: '{X} seviyan with {P}', ty: 'main', e: '🍜', time: 15, onepot: true, b: [['seviyan', 80], ['veg', 100], ['oil', 8]],
      dims: { X: [['masala', { l: 'Masala', it: [] }], ['hakka', { l: 'Hakka', it: [['veg', 40]] }]], P: pick(scramble, ['egg', 'paneer', 'soya', 'chicken']) },
      s: ['Roast vermicelli in a little oil till light brown.', 'Sauté onion, veg and the {p}; add 2x water, salt, masala.', 'Add vermicelli, cook uncovered until water is absorbed.'] },
    { n: 'Palak {P} with {C}', ty: 'main', e: '🥬', time: 25, b: [['spinach', 200], ['veg', 60], ['oil', 10]],
      dims: { P: pick(P, ['paneer', 'chicken', 'tofu', 'egg', 'chana', 'mushroom']), C: pick(C, ['roti', 'rice', 'jeera']) },
      s: ['Blanch spinach 2 min, blend to puree.', 'Fry onion, garlic, tomato, spices; add the puree and the {p}.', 'Simmer 8–10 min; add a splash of milk for creaminess.'] },
    { n: '{P} veggie stir fry with {C}', ty: 'main', e: '🥡', time: 15, b: [['veg', 180], ['oil', 10]],
      dims: { P: pick(P, ['tofu', 'paneer', 'chicken', 'soya', 'mushroom']), C: pick(C, ['rice', 'roti', 'none']) },
      s: ['High heat: garlic, chilli, then the {p} for 3–4 min.', 'Add sliced capsicum, cabbage, carrot, onion; toss 2 min.', 'Season with soy sauce, pepper, vinegar.'] },
    { n: 'Kadai {P} with {C}', ty: 'main', e: '🫑', time: 25, b: [['veg', 150], ['oil', 12]],
      dims: { P: pick(P, ['paneer', 'chicken', 'soya', 'mushroom', 'tofu', 'egg']), C: pick(C, ['roti', 'paratha', 'rice']) },
      s: ['Dry-roast and crush coriander seeds + red chilli (kadai masala).', 'Fry onion-capsicum chunks, add tomato and kadai masala.', 'Add the {p}, cook 6–10 min till coated.'] },
    { n: 'Butter {P} with {C}', ty: 'main', e: '🧈', time: 30, b: [['veg', 100], ['oil', 12], ['milk', 80]],
      dims: { P: pick(P, ['chicken', 'paneer', 'soya', 'tofu', 'egg']), C: pick(C, ['roti', 'paratha', 'jeera']) },
      s: ['Cook tomato + onion + cashew/peanuts, blend smooth.', 'Heat butter/oil, add the puree, kashmiri chilli, kasuri methi, salt, a little sugar.', 'Add the {p}, simmer 10 min, finish with milk.'] },
    { n: 'Egg & {P} curry with {C}', ty: 'main', e: '🥚', time: 25, b: [['egg', 2], ['veg', 100], ['oil', 10]],
      dims: { P: pick({ ...P, potato: { l: 'Aloo', d: 'veg', it: [['potato', 120]] } }, ['potato', 'paneer', 'soya', 'chicken']), C: pick(C, ['rice', 'roti']) },
      s: ['Boil 2 eggs (9 min), peel and slit.', 'Make onion-tomato masala with ginger-garlic and spices; add 150 ml water.', 'Add the eggs and the {p}; simmer 8–10 min until the {p} is cooked.'] },
    { n: 'Chicken {X} with {C}', ty: 'main', e: '🍗', time: 30, b: [['chicken', 180], ['oil', 10], ['veg', 80]],
      dims: { X: [['pepper', { l: 'pepper fry', it: [] }], ['chettinad', { l: 'chettinad', it: [] }], ['lemon', { l: 'lemon-garlic', it: [] }], ['dahi', { l: 'dahi', it: [['curd', 100]] }], ['methi', { l: 'methi', it: [['spinach', 50]] }], ['handi', { l: 'handi', it: [['curd', 60]] }]], C: pick(C, ['rice', 'roti', 'paratha', 'sweetpot']) },
      s: ['Marinate chicken in salt, haldi, ginger-garlic (10 min).', 'Fry onions, add chicken and {x} spices; cook covered 15 min.', 'Uncover and roast till dry and coated.'] },
    { n: 'Fish {X} with {C}', ty: 'main', e: '🐟', time: 25, b: [['fish', 180], ['oil', 10], ['veg', 60]],
      dims: { X: [['curry', { l: 'curry', it: [] }], ['fry', { l: 'tawa fry', it: [['besan', 15]] }], ['mustard', { l: 'mustard', it: [] }], ['lemon', { l: 'lemon-pepper', it: [] }]], C: pick(C, ['rice', 'roti', 'sweetpot']) },
      s: ['Marinate fish with salt, haldi, chilli, lemon.', 'Make it {x}: pan-fry 3 min/side, or simmer 8 min in a light onion-tomato/mustard gravy.'] },
    { n: 'Egg {X} with {C}', ty: 'main', e: '🥚', time: 20, b: [['egg', 4], ['oil', 10], ['veg', 80]],
      dims: { X: [['curry', { l: 'curry', it: [] }], ['roast', { l: 'roast', it: [] }], ['bhurji', { l: 'bhurji masala', it: [['peas', 40]] }], ['keema', { l: 'keema', it: [['peas', 50]] }], ['malai', { l: 'malai', it: [['milk', 100]] }]], C: pick(C, ['rice', 'roti', 'paratha', 'bread']) },
      s: ['Boil (or beat) 4 eggs.', 'Cook onion-tomato masala.', 'Make it {x}: add eggs and simmer/roast 5–8 min.'] },


    // ===== Regional gravies (style × protein × base) =====
    { n: '{P} {X} with {C}', ty: 'main', e: '🍲', time: 30, b: [['veg', 120], ['oil', 12]],
      dims: { X: [
        ['korma', { l: 'korma', it: [['curd', 60], ['almonds', 10]], prep: 'Korma base: blend 10 almonds/cashews with 60 g curd.' }],
        ['dopyaza', { l: 'do pyaza', it: [['veg', 60]], prep: 'Do pyaza: use 2 onions — half chopped for the gravy, half in petals added at the end.' }],
        ['bhuna', { l: 'bhuna masala', it: [], prep: 'Bhuna: cook the masala on high, stirring, until very dry and dark before adding the protein.' }],
        ['jalfrezi', { l: 'jalfrezi', it: [['veg', 60]], prep: 'Jalfrezi: slice capsicum, onion, tomato into strips; keep it a semi-dry stir-fry.' }],
        ['kolhapuri', { l: 'Kolhapuri', it: [['peanuts', 10]], prep: 'Kolhapuri: dry-roast red chilli, coriander, sesame/peanuts and grind with garlic.' }],
        ['malvani', { l: 'Malvani', it: [], prep: 'Malvani: roast onion + dry coconut (optional) + Malvani/garam masala till dark, grind.' }],
        ['chettinad', { l: 'Chettinad', it: [], prep: 'Chettinad: dry-roast black pepper, fennel, red chilli, coriander and grind.' }],
        ['hyderabadi', { l: 'Hyderabadi', it: [['curd', 60]], prep: 'Hyderabadi: use curd, mint and coriander with green chillies for a green-tinged gravy.' }],
        ['goan', { l: 'Goan-style', it: [], prep: 'Goan-style: add a little vinegar, kashmiri chilli and a pinch of sugar to the masala.' }],
        ['achari', { l: 'achari', it: [['curd', 40]], prep: 'Achari: temper with saunf, methi seeds, kalonji, mustard; add 1 tsp pickle masala.' }],
        ['tawa', { l: 'tawa masala', it: [], prep: 'Tawa masala: cook on a flat pan with pav-bhaji masala and lots of onion-capsicum.' }],
        ['saag', { l: 'saag', it: [['spinach', 150]], prep: 'Saag: blanch spinach and blend to a puree.' }]],
        P: pick(P, ['paneer', 'chicken', 'soya', 'egg', 'chana', 'tofu', 'mushroom', 'fish']), C: pick(C, ['roti', 'rice', 'paratha']) },
      s: ['Heat oil, add whole spices and onion; cook till golden.', 'Add ginger-garlic, tomato, haldi, chilli and the {x} spices; cook till oil separates.', 'Add the {p} and 100–150 ml water; cook 8–15 min till done. Adjust salt.'] },
    { n: '{P} {X} rice bowl', ty: 'main', e: '🍱', time: 20, b: [['rice', 90], ['veg', 120], ['oil', 10]],
      dims: { X: [['soygarlic', { l: 'soy-garlic', it: [['honey', 5]] }], ['schezwan', { l: 'schezwan', it: [] }], ['peri', { l: 'peri-peri', it: [] }], ['tandoori', { l: 'tandoori', it: [['curd', 40]] }], ['lemonherb', { l: 'lemon-herb', it: [] }], ['butgarlic', { l: 'butter-garlic', it: [['oil', 5]] }]],
        P: pick(P, ['chicken', 'paneer', 'tofu', 'egg', 'soya', 'fish']) },
      s: ['Cook the rice.', 'Toss the {p} with {x} seasoning (soy+garlic+honey / schezwan sauce / peri-peri mix / tandoori masala+curd / lemon+oregano / butter+garlic).', 'Pan-sear on high heat 5–8 min, then quickly stir-fry the vegetables.', 'Bowl: rice, veg, {p} on top.'] },
    { n: '{X} {P} wrap', ty: 'main', e: '🌯', time: 15, b: [['atta', 90], ['veg', 80], ['oil', 8], ['curd', 40]],
      dims: { X: [['tandoori', { l: 'Tandoori', it: [] }], ['peri', { l: 'Peri-peri', it: [] }], ['schezwan', { l: 'Schezwan', it: [] }], ['mint', { l: 'Mint-curd', it: [['curd', 30]] }], ['cheese', { l: 'Cheesy', it: [['cheese', 1]] }]],
        P: pick(P, ['paneer', 'chicken', 'egg', 'soya', 'tofu', 'chana']) },
      s: ['Make 3 rotis.', 'Cook the {p} with {x} seasoning, onion and capsicum, 6–8 min.', 'Spread curd sauce, add filling + raw onion + lettuce/cabbage, roll and toast seam-side down.'] },
    { n: '{P} burrito bowl ({C})', ty: 'main', e: '🌮', time: 25, b: [['rajma', 30], ['corn', 60], ['veg', 100], ['oil', 8], ['curd', 60]],
      dims: { P: pick(P, ['chicken', 'paneer', 'soya', 'egg', 'tofu', 'chana']), C: pick(C, ['rice', 'jeera', 'sweetpot']) },
      s: ['Use boiled rajma (soaked overnight).', 'Season the {p} with jeera, chilli, garlic, lemon; pan-cook 6–8 min.', 'Bowl: {c}, rajma, corn, onion-tomato salsa, {p}, curd on top.'] },
    { n: '{X} soup with {P}', ty: 'snack', e: '🍵', time: 15, onepot: true, b: [['veg', 120], ['oil', 5]],
      dims: { X: [['tomato', { l: 'Tomato', it: [['veg', 80]] }], ['corn', { l: 'Sweet corn', it: [['corn', 60]] }], ['hotsour', { l: 'Hot & sour', it: [] }], ['lemon', { l: 'Lemon-coriander', it: [] }], ['palak', { l: 'Palak', it: [['spinach', 120]] }], ['dal', { l: 'Dal shorba', it: [['dal', 30]] }]],
        P: [['chicken', { l: 'chicken', d: 'nonveg', it: [['chicken', 100]] }], ['egg', { l: 'egg drop', d: 'egg', it: [['egg', 2]] }], ['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['tofu', { l: 'tofu', d: 'veg', it: [['tofu', 100]] }], ['soya', { l: 'soya', d: 'veg', it: [['soya', 30]] }], ['mushroom', { l: 'mushroom', d: 'veg', it: [['mushroom', 80]] }]] },
      s: ['Sauté garlic, ginger and vegetables 2 min.', 'Add 400 ml water, salt, pepper and the {x} base; boil 6–8 min (blend for tomato/palak).', 'Add the {p} (pour beaten egg in a thin stream while stirring) and cook 3–5 min. Thicken with 1 tsp cornflour/atta if you like.'] },
    { n: '{C} pancakes with {X}', ty: 'breakfast', e: '🥞', time: 15, b: [['milk', 150], ['oil', 5]],
      dims: { C: [['oats', { l: 'Oat', it: [['oats', 60]], prep: 'Blend 60 g oats into flour.' }], ['banana', { l: 'Banana-oat', it: [['oats', 50], ['banana', 1]] }], ['atta', { l: 'Atta', it: [['atta', 60]] }], ['ragi', { l: 'Ragi', it: [['ragi', 40], ['atta', 20]] }]],
        X: [['egghoney', { l: 'egg & honey', it: [['egg', 2], ['honey', 15]], d: 'egg' }], ['pb', { l: 'peanut butter', it: [['pb', 20], ['curd', 50]] }], ['fruit', { l: 'curd & fruit', it: [['curd', 100], ['apple', 1]] }], ['dates', { l: 'dates & nuts', it: [['dates', 3], ['almonds', 10], ['curd', 50]] }], ['choco', { l: 'cocoa & banana', it: [['cocoa', 10], ['banana', 1], ['honey', 10]] }]] },
      s: ['Whisk flour with milk (and egg if using), a pinch of baking soda/eno and salt into a thick batter.', 'Pour small rounds on a lightly oiled pan; flip when bubbles appear.', 'Serve with {x}.'] },
    { n: '{X} uttapam with {P}', ty: 'breakfast', e: '🥘', time: 20, b: [['suji', 70], ['curd', 80], ['oil', 8]],
      dims: { X: [['onion', { l: 'Onion-tomato', it: [['veg', 80]] }], ['veg', { l: 'Mixed veg', it: [['veg', 60], ['peas', 30]] }], ['cheese', { l: 'Cheese-corn', it: [['cheese', 1], ['corn', 50]] }]],
        P: [['paneer', { l: 'paneer', d: 'veg', it: [['paneer', 60]] }], ['egg', { l: 'egg', d: 'egg', it: [['egg', 2]] }], ['sprouts', { l: 'sprouts', d: 'veg', it: [['sprouts', 80]] }], ['peanut', { l: 'peanut chutney', d: 'veg', it: [['peanuts', 25]] }]] },
      s: ['Mix suji + curd + salt + water to a thick batter; rest 10 min, add a pinch of eno.', 'Spread thick on the pan, top with {x} and {p}.', 'Cover and cook 3 min, flip, 2 min.'] },
    { n: '{P} pav bhaji', ty: 'main', e: '🍞', time: 30, onepot: true, b: [['potato', 120], ['veg', 150], ['peas', 40], ['bread', 3], ['oil', 12]],
      dims: { P: [['paneer', { l: 'Paneer', d: 'veg', it: [['paneer', 70]] }], ['soya', { l: 'Soya', d: 'veg', it: [['soya', 40]] }], ['chana', { l: 'Chana', d: 'veg', it: [['chana', 40]] }], ['egg', { l: 'Egg (anda)', d: 'egg', it: [['egg', 3]] }], ['classic', { l: 'Classic', d: 'veg', it: [['cheese', 1]] }]] },
      s: ['Pressure cook potato, peas and vegetables (3 whistles); mash.', 'Cook onion, tomato, ginger-garlic and pav bhaji masala in butter/oil; add the mash and {p}.', 'Simmer 5 min. Toast bread with butter and serve.'] },
    { n: '{X} French toast', ty: 'breakfast', e: '🍞', time: 10, b: [['bread', 4], ['milk', 80], ['oil', 8]],
      dims: { X: [['sweet', { l: 'Sweet cinnamon', it: [['egg', 2], ['honey', 15]] }], ['masala', { l: 'Masala', it: [['egg', 2], ['veg', 40]] }], ['banana', { l: 'Banana-PB', it: [['egg', 2], ['banana', 1], ['pb', 15]] }], ['besan', { l: 'Eggless besan', it: [['besan', 40], ['veg', 40]] }], ['paneer', { l: 'Paneer-stuffed', it: [['egg', 2], ['paneer', 50]] }]] },
      s: ['Whisk the {x} batter (egg/besan + milk + flavourings).', 'Dip bread slices, cook on an oiled pan 2 min per side till golden.'] },
    { n: '{X} pulao with {P}', ty: 'main', e: '🍚', time: 25, onepot: true, b: [['rice', 90], ['veg', 100], ['oil', 10], ['curd', 100]],
      dims: { X: [['matar', { l: 'Matar', it: [['peas', 60]] }], ['kashmiri', { l: 'Kashmiri', it: [['dates', 2], ['almonds', 10]] }], ['tawa', { l: 'Tawa', it: [['veg', 40]] }], ['palak', { l: 'Palak', it: [['spinach', 100]] }], ['corn', { l: 'Corn-capsicum', it: [['corn', 60]] }]],
        P: pick(P, ['paneer', 'soya', 'chicken', 'egg', 'chana', 'tofu']) },
      s: ['Heat oil with bay leaf, jeera, cloves; fry onion.', 'Add the {x} ingredients, vegetables and the {p}; sauté 3 min with salt & garam masala.', 'Add washed rice + 180 ml water; 2 whistles. Serve with curd raita.'] },


    // ===== Room-friendly (no kitchen: electric kettle / no-cook) =====
    { n: 'Kettle-boiled eggs {X}', ty: 'snack', e: '🫖', time: 15, room: true, b: [['egg', 3]],
      dims: { X: [['pb', { l: '+ PB toast', it: [['bread', 2], ['pb', 20]] }], ['chaat', { l: 'chaat', it: [['veg', 60]] }], ['banana', { l: '+ banana & milk', it: [['banana', 1], ['milk', 250]] }], ['sandwich', { l: 'sandwich', it: [['bread', 3], ['veg', 40]] }], ['curd', { l: '+ curd & dates', it: [['curd', 150], ['dates', 3]] }]] },
      s: ['Put eggs in the electric kettle, cover with water, boil, then switch off and leave 12 min (re-boil once if the kettle cools fast).', 'Cool in tap water, peel.', 'Serve {x} — salt, pepper and chaat masala.'] },
    { n: 'Dahi poha with {X}', ty: 'breakfast', e: '🥣', time: 5, room: true, nocook: true, b: [['poha', 60], ['curd', 200]],
      dims: { X: [['peanut', { l: 'peanuts', it: [['peanuts', 25]] }], ['fruit', { l: 'apple & honey', it: [['apple', 1], ['honey', 10]] }], ['sprouts', { l: 'sprouts', it: [['sprouts', 80]] }], ['chana', { l: 'roasted chana', it: [['rchana', 40]] }], ['banana', { l: 'banana & jaggery', it: [['banana', 1], ['jaggery', 10]] }]] },
      s: ['Rinse thick poha and drain; it softens in 2 min.', 'Mix with curd, salt (or sugar for sweet), and the {x}. No stove needed.'] },
    { n: 'Kettle soya {X} salad', ty: 'main', e: '🥗', time: 15, room: true, b: [['soya', 50], ['veg', 120]],
      dims: { X: [['chaat', { l: 'lemon-chaat', it: [['peanuts', 15]] }], ['curd', { l: 'curd-mint', it: [['curd', 100]] }], ['corn', { l: 'corn', it: [['corn', 80]] }], ['chana', { l: 'chana', it: [['rchana', 30]] }]] },
      s: ['Pour kettle-boiling salted water over soya chunks, cover 10–12 min, squeeze dry.', 'Mix with chopped onion, tomato, cucumber and the {x} ingredients; season with lemon, chaat masala, chilli.'] },
    { n: '{X} instant oats (kettle)', ty: 'breakfast', e: '☕', time: 5, room: true, b: [['oats', 60], ['milk', 250]],
      dims: { X: [['pbb', { l: 'PB-banana', it: [['pb', 20], ['banana', 1]] }], ['dates', { l: 'Dates-almond', it: [['dates', 3], ['almonds', 15]] }], ['cocoa', { l: 'Choco', it: [['cocoa', 10], ['honey', 10], ['peanuts', 15]] }], ['sattu', { l: 'Sattu-jaggery', it: [['sattu', 30], ['jaggery', 15]] }], ['seeds', { l: 'Seeds-honey', it: [['seeds', 15], ['honey', 10]] }]] },
      s: ['Heat milk in the kettle (milk-safe kettle) or use hot water + milk powder.', 'Pour over oats in a mug, cover 5 min.', 'Stir in the {x} toppings.'] },
    { n: 'No-cook {P} roll', ty: 'snack', e: '🌯', time: 5, room: true, nocook: true, b: [['bread', 3], ['veg', 50]],
      dims: { P: [['paneer', { l: 'paneer-chutney', d: 'veg', it: [['paneer', 80]] }], ['pb', { l: 'PB-banana', d: 'veg', it: [['pb', 25], ['banana', 1]] }], ['egg', { l: 'boiled-egg', d: 'egg', it: [['egg', 2]] }], ['chana', { l: 'chana-mash', d: 'veg', it: [['rchana', 40], ['curd', 50]] }], ['cheese', { l: 'cheese-sprouts', d: 'veg', it: [['cheese', 2], ['sprouts', 60]] }]] },
      s: ['Flatten bread slices with a bottle.', 'Spread chutney/curd, add the {p} filling and veggies, roll tight. Eat as is.'] },

    // ===== No-fridge (shelf-stable staples; cook and eat fresh) =====
    { n: 'Milk-powder mass shake — {X}', ty: 'shake', e: '🥛', time: 5, room: true, nofridge: true, b: [['milkpowder', 50], ['oats', 40]],
      dims: { X: [['pbb', { l: 'PB-banana', it: [['pb', 25], ['banana', 1]] }], ['dates', { l: 'dates-almond', it: [['dates', 4], ['almonds', 15]] }], ['cocoa', { l: 'choco-peanut', it: [['cocoa', 10], ['peanuts', 20], ['jaggery', 15]] }], ['sattu', { l: 'sattu-jaggery', it: [['sattu', 30], ['jaggery', 15]] }], ['mango', { l: 'mango', it: [['mango', 150]] }]] },
      s: ['Put 50 g milk powder and 40 g oats in a shaker bottle with 350 ml water (warm water mixes faster).', 'Add the {x} ingredients (mash the banana/dates first).', 'Shake hard 30 s and drink. No fridge, no blender — milk powder keeps for months.'] },
    { n: 'Sattu {X}', ty: 'shake', e: '🥤', time: 3, room: true, nocook: true, nofridge: true, b: [['sattu', 50]],
      dims: { X: [['sweet', { l: 'sharbat with jaggery & banana', it: [['jaggery', 20], ['banana', 1]] }], ['namkeen', { l: 'namkeen drink + peanuts', it: [['peanuts', 25]] }], ['milk', { l: 'milk-powder shake', it: [['milkpowder', 30], ['jaggery', 15]] }], ['dates', { l: 'dates & almond shake', it: [['dates', 4], ['almonds', 15]] }]] },
      s: ['Mix 50 g sattu in 300 ml water until smooth (no lumps).', 'Add the {x} ingredients: jaggery for sweet, or salt, roasted jeera, lemon and chopped onion for namkeen.', 'Drink immediately. A Bihari classic — 11 g protein, no stove.'] },
    { n: 'Dal khichdi with {X}', ty: 'main', e: '🍲', time: 25, onepot: true, nofridge: true, b: [['rice', 60], ['dal', 50], ['oil', 10], ['veg', 60]],
      dims: { X: [['peanut', { l: 'roasted peanuts', it: [['peanuts', 25]] }], ['egg', { l: 'boiled eggs', it: [['egg', 2]] }], ['soya', { l: 'soya chunks', it: [['soya', 30]] }], ['aloo', { l: 'aloo', it: [['potato', 120]] }], ['ghee', { l: 'extra ghee & papad', it: [['oil', 10]] }]] },
      s: ['Wash rice and moong/toor dal together.', 'Heat ghee in the cooker, add jeera, onion, tomato, haldi, salt and the {x}.', 'Add rice + dal and 3× water. 3–4 whistles. Eat hot — cook only what you eat (no fridge).'] },
    { n: 'Upma with {X}', ty: 'breakfast', e: '🥣', time: 15, onepot: true, nofridge: true, b: [['suji', 70], ['oil', 10], ['veg', 60]],
      dims: { X: [['peanut', { l: 'peanuts', it: [['peanuts', 25]] }], ['egg', { l: '2 boiled eggs', it: [['egg', 2]] }], ['soya', { l: 'soya granules', it: [['soya', 30]] }], ['chana', { l: 'roasted chana', it: [['rchana', 30]] }]] },
      s: ['Dry-roast suji 3 min until fragrant; keep aside.', 'Temper mustard seeds, curry leaves, onion, chilli and the {x} in oil.', 'Add 220 ml water + salt, boil, rain in the suji while stirring. Cover 2 min.'] },
    { n: 'Sweet potato chaat with {X}', ty: 'snack', e: '🍠', time: 15, nofridge: true, b: [['sweetpot', 200]],
      dims: { X: [['peanut', { l: 'peanuts', it: [['peanuts', 25]] }], ['chana', { l: 'roasted chana', it: [['rchana', 40]] }], ['egg', { l: 'boiled eggs', it: [['egg', 2]] }], ['makhana', { l: 'makhana', it: [['makhana', 20], ['oil', 5]] }]] },
      s: ['Pressure cook sweet potato 2 whistles (or boil 15 min), peel, cube.', 'Toss with the {x}, lemon, chaat masala, salt and chilli.'] },
    { n: 'Peanut-jaggery chikki with {X}', ty: 'sweet', e: '🥜', time: 15, nofridge: true, b: [['peanuts', 40], ['jaggery', 30]],
      dims: { X: [['plain', { l: 'nothing else', it: [] }], ['seeds', { l: 'seeds', it: [['seeds', 15]] }], ['almond', { l: 'almonds', it: [['almonds', 15]] }], ['sattu', { l: 'sattu', it: [['sattu', 20]] }]] },
      s: ['Melt jaggery with 1 tbsp water until it turns thick and bubbly (2–3 min).', 'Stir in the roasted peanuts and {x}; spread on a greased plate.', 'Cut while warm. Makes a week of snacks — stores in a jar, no fridge.'] },
    { n: 'Dry-fruit ladoo — {X}', ty: 'sweet', e: '🟤', time: 10, nocook: true, nofridge: true, b: [['dates', 6]],
      dims: { X: [['almond', { l: 'almond-peanut', it: [['almonds', 15], ['peanuts', 15]] }], ['oats', { l: 'oats-PB', it: [['oats', 30], ['pb', 15]] }], ['seeds', { l: 'seeds-coconut', it: [['seeds', 20]] }], ['cocoa', { l: 'choco-peanut', it: [['cocoa', 8], ['peanuts', 20]] }]] },
      s: ['De-seed the dates and mash or chop finely.', 'Chop the nuts (or crush in a cloth with a bottle) and mix with the {x}.', 'Roll into 3–4 ladoos. Keeps 2 weeks in a dry jar.'] },
    { n: 'Besan ladoo with {X}', ty: 'sweet', e: '🟡', time: 20, nofridge: true, b: [['besan', 40], ['oil', 15], ['jaggery', 20]],
      dims: { X: [['almond', { l: 'almonds', it: [['almonds', 15]] }], ['peanut', { l: 'peanuts', it: [['peanuts', 20]] }], ['milkp', { l: 'milk powder', it: [['milkpowder', 20]] }]] },
      s: ['Roast besan in ghee on low heat 8–10 min, stirring, until nutty and golden.', 'Cool slightly, mix in powdered jaggery and the {x}.', 'Shape into ladoos. Stores 2 weeks in a jar.'] },
    { n: 'Aloo-{P} sabzi + roti', ty: 'main', e: '🥔', time: 25, nofridge: true, b: [['atta', 90], ['potato', 150], ['oil', 10]],
      dims: { P: [['soya', { l: 'soya', d: 'veg', it: [['soya', 50]], prep: 'Soak 50 g soya chunks in hot salted water 10 min, squeeze.' }], ['chana', { l: 'chana', d: 'veg', it: [['chana', 60]], prep: 'Soak 60 g chana overnight, pressure cook 5 whistles.' }], ['egg', { l: 'anda', d: 'egg', it: [['egg', 3]], prep: 'Boil 3 eggs, peel and halve.' }], ['rajma', { l: 'rajma', d: 'veg', it: [['rajma', 50]], prep: 'Soak 50 g rajma overnight, pressure cook 6 whistles.' }]] },
      s: ['Cube the potatoes. Temper jeera in oil, add onion, tomato, haldi, chilli, salt.', 'Add potatoes and the {p}, 150 ml water; cook covered 12 min (or 2 whistles).', 'Make 3 rotis. Cook fresh each meal — nothing to store.'] },
    { n: 'Trail-mix jar — {X}', ty: 'snack', e: '🫙', time: 5, nocook: true, nofridge: true, b: [['peanuts', 25], ['rchana', 30]],
      dims: { X: [['dates', { l: 'dates', it: [['dates', 3]] }], ['almond', { l: 'almonds', it: [['almonds', 15]] }], ['makhana', { l: 'makhana', it: [['makhana', 15]] }], ['seeds', { l: 'seeds & jaggery', it: [['seeds', 10], ['jaggery', 10]] }]] },
      s: ['Mix roasted peanuts, roasted chana and the {x} in a jar.', 'One handful-cup = this portion. Keep it in your bag for college.'] },
    { n: 'Egg {X} (no fridge)', ty: 'breakfast', e: '🥚', time: 12, nofridge: true, b: [['egg', 3], ['oil', 5]],
      dims: { X: [['poha', { l: 'poha', it: [['poha', 60], ['peanuts', 15]] }], ['roti', { l: 'roti roll', it: [['atta', 60], ['veg', 40]] }], ['upma', { l: 'upma', it: [['suji', 60], ['veg', 40]] }], ['sweetpot', { l: 'with sweet potato', it: [['sweetpot', 150]] }]] },
      s: ['Eggs keep 7–10 days at room temperature in a cool, dry shelf — buy a tray of 6–12.', 'Make an omelette/bhurji with onion and chilli.', 'Serve with the {x}.'] },

    // ===== Snacks =====
    { n: 'Roasted makhana — {X}', ty: 'snack', e: '🍿', time: 8, b: [['makhana', 30], ['oil', 5]],
      dims: { X: [['peanut', { l: 'peanut masala', it: [['peanuts', 25]] }], ['almond', { l: 'almond-salt', it: [['almonds', 20]] }], ['seeds', { l: 'seed mix', it: [['seeds', 20]] }], ['chana', { l: 'chana mix', it: [['rchana', 40]] }]] },
      s: ['Dry roast makhana on low heat 5 min till crisp.', 'Add oil/ghee, salt, chaat masala and the {x}; toss.'] },
    { n: 'Sattu drink — {X}', ty: 'shake', e: '🥤', time: 3, nocook: true, b: [['sattu', 50]],
      dims: { X: [['salty', { l: 'namkeen', it: [] }], ['sweet', { l: 'sweet milk', it: [['milk', 250], ['jaggery', 15]] }], ['banana', { l: 'banana milk', it: [['milk', 250], ['banana', 1]] }], ['chaas', { l: 'chaas', it: [['curd', 150]] }]] },
      s: ['Whisk sattu into 300 ml water/milk with the {x} ingredients.', 'Namkeen: add lemon, roasted jeera, black salt, onion. Drink immediately.'] },
    { n: '{P} chaat', ty: 'snack', e: '🥗', time: 10, nocook: true, b: [['veg', 80]],
      dims: { P: [['sprouts', { l: 'Sprouts', d: 'veg', it: [['sprouts', 150]] }], ['chana', { l: 'Chana', d: 'veg', it: [['chana', 50]] }], ['egg', { l: 'Boiled egg', d: 'egg', it: [['egg', 3]] }], ['corn', { l: 'Corn-paneer', d: 'veg', it: [['corn', 100], ['paneer', 50]] }], ['rajma', { l: 'Rajma', d: 'veg', it: [['rajma', 50]] }], ['sweetpot', { l: 'Shakarkandi-chana', d: 'veg', it: [['sweetpot', 150], ['rchana', 30]] }]] },
      s: ['Mix the {p} with chopped onion, tomato, cucumber.', 'Add lemon, chaat masala, green chutney/curd. Top with sev or peanuts if you like.'] },
    { n: 'Bhel with {P}', ty: 'snack', e: '🥙', time: 8, nocook: true, b: [['poha', 40], ['veg', 80], ['peanuts', 20]],
      dims: { P: [['sprouts', { l: 'sprouts', d: 'veg', it: [['sprouts', 100]] }], ['chana', { l: 'roasted chana', d: 'veg', it: [['rchana', 40]] }], ['egg', { l: 'egg', d: 'egg', it: [['egg', 2]] }], ['makhana', { l: 'makhana', d: 'veg', it: [['makhana', 20]] }]] },
      s: ['Dry roast thin poha 3 min (or use murmura).', 'Mix with {p}, onion, tomato, lemon, chutney and chaat masala. Eat immediately.'] },
    { n: 'Protein laddoo — {C} & {X}', ty: 'snack', e: '🟤', time: 15, nocook: true, b: [['seeds', 10]],
      dims: { C: [['oats', { l: 'Oats', it: [['oats', 40]] }], ['sattu', { l: 'Sattu', it: [['sattu', 40]] }], ['besan', { l: 'Besan', it: [['besan', 40], ['oil', 5]], prep: 'Roast besan in ghee 6 min till nutty.' }], ['peanut', { l: 'Peanut', it: [['peanuts', 40]] }]],
              X: [['dates', { l: 'dates', it: [['dates', 5], ['almonds', 10]] }], ['jaggery', { l: 'jaggery', it: [['jaggery', 20], ['peanuts', 15]] }], ['pb', { l: 'peanut butter', it: [['pb', 20], ['honey', 10]] }], ['whey', { l: 'whey', it: [['whey', 1], ['pb', 15], ['honey', 10]] }]] },
      s: ['Dry roast/grind the base.', 'Blend or mash with {x} into a sticky mix.', 'Roll into 4 laddoos. Keeps 5 days in a box — perfect between classes.'] },
    { n: '{P} tikki with curd', ty: 'snack', e: '🧆', time: 20, b: [['potato', 100], ['oil', 10], ['curd', 100]],
      dims: { P: [['soya', { l: 'Soya', d: 'veg', it: [['soya', 40]] }], ['paneer', { l: 'Paneer', d: 'veg', it: [['paneer', 60]] }], ['chana', { l: 'Chana', d: 'veg', it: [['chana', 50]] }], ['rajma', { l: 'Rajma', d: 'veg', it: [['rajma', 50]] }], ['chicken', { l: 'Chicken', d: 'nonveg', it: [['chicken', 100]] }], ['oats', { l: 'Oats-veg', d: 'veg', it: [['oats', 30], ['peas', 50]] }]] },
      s: ['Mash boiled potato with the {p}, onion, chilli, coriander, salt, garam masala.', 'Shape 4 tikkis, shallow fry 3 min per side. Eat with curd.'] },
    { n: 'Boiled eggs — {X}', ty: 'snack', e: '🥚', time: 12, b: [['egg', 4]],
      dims: { X: [['pepper', { l: 'salt & pepper', it: [] }], ['masala', { l: 'masala fry', it: [['oil', 5], ['veg', 30]] }], ['toast', { l: 'with toast', it: [['bread', 2]] }], ['banana', { l: 'with banana', it: [['banana', 1]] }]] },
      s: ['Boil eggs 9–10 min, cool and peel.', 'Serve {x}.'] },
    { n: 'Peanut butter {X}', ty: 'snack', e: '🥜', time: 3, nocook: true, b: [['pb', 30]],
      dims: { X: [['banana', { l: 'banana boats', it: [['banana', 2]] }], ['apple', { l: 'apple slices', it: [['apple', 1]] }], ['toast', { l: 'toast', it: [['bread', 2]] }], ['roti', { l: 'roti roll', it: [['atta', 60], ['honey', 10]] }]] },
      s: ['Spread peanut butter on the {x}. Done.'] },
    { n: 'Curd bowl with {X}', ty: 'snack', e: '🍨', time: 3, nocook: true, b: [['curd', 250]],
      dims: { X: [['fruit', { l: 'banana & honey', it: [['banana', 1], ['honey', 10]] }], ['nuts', { l: 'nuts & dates', it: [['almonds', 15], ['dates', 3]] }], ['oats', { l: 'oats & seeds', it: [['oats', 30], ['seeds', 10], ['honey', 10]] }], ['mango', { l: 'mango', it: [['mango', 100]] }], ['peanut', { l: 'peanuts & jaggery', it: [['peanuts', 25], ['jaggery', 10]] }], ['whey', { l: 'whey (protein bowl)', it: [['whey', 1], ['banana', 1]] }]] },
      s: ['Mix curd with the {x}. Use hung curd for a thicker bowl.'] },

    // ===== Shakes =====
    { n: '{X} {C} shake with {P}', ty: 'shake', e: '🥤', time: 5, nocook: true, b: [],
      dims: { C: [['milk', { l: 'milk', it: [['milk', 350]] }], ['lassi', { l: 'lassi', it: [['curd', 200], ['milk', 100]] }]],
              X: [['banana', { l: 'Banana', it: [['banana', 2]] }], ['mango', { l: 'Mango', it: [['mango', 150]] }], ['apple', { l: 'Apple', it: [['apple', 1], ['dates', 2]] }], ['dates', { l: 'Dates', it: [['dates', 5]] }], ['choco', { l: 'Chocolate-banana', it: [['cocoa', 10], ['banana', 1], ['honey', 10]] }], ['mangoban', { l: 'Mango-banana', it: [['mango', 100], ['banana', 1]] }], ['bandates', { l: 'Banana-dates', it: [['banana', 1], ['dates', 3]] }], ['cocoadates', { l: 'Choco-dates', it: [['cocoa', 10], ['dates', 4]] }]],
              P: [['oats', { l: 'oats', it: [['oats', 40]] }], ['pb', { l: 'peanut butter', it: [['pb', 25]] }], ['peanuts', { l: 'peanuts', it: [['peanuts', 30]] }], ['almonds', { l: 'almonds', it: [['almonds', 20]] }], ['makhana', { l: 'makhana', it: [['makhana', 20], ['seeds', 10]] }], ['sattu', { l: 'sattu', it: [['sattu', 40]] }], ['whey', { l: 'whey', it: [['whey', 1]] }], ['oatspb', { l: 'oats + PB (mass gainer)', it: [['oats', 40], ['pb', 20]] }]] },
      s: ['Add everything to a blender (or mash fruit and shake hard in a bottle).', 'Blend 30–40 s. Drink within 30 min of training for best recovery.'] },

    // ===== Sweets (calorie-dense) =====
    { n: '{C} kheer with {X}', ty: 'sweet', e: '🍮', time: 25, onepot: true, b: [['milk', 400]],
      dims: { C: [['rice', { l: 'Rice', it: [['rice', 30]] }], ['seviyan', { l: 'Seviyan', it: [['seviyan', 30]] }], ['makhana', { l: 'Makhana', it: [['makhana', 25]] }], ['dalia', { l: 'Dalia', it: [['dalia', 30]] }], ['sabu', { l: 'Oats', it: [['oats', 30]] }]],
              X: [['dates', { l: 'dates & almonds', it: [['dates', 4], ['almonds', 10]] }], ['jaggery', { l: 'jaggery', it: [['jaggery', 25]] }], ['mango', { l: 'mango', it: [['mango', 80], ['honey', 10]] }]] },
      s: ['Boil milk, add the {c}, simmer on low stirring often until thick (15–20 min).', 'Sweeten with {x}. Eat warm or chilled.'] },
    { n: '{C} sheera with {X}', ty: 'sweet', e: '🍯', time: 15, onepot: true, b: [['oil', 15], ['milk', 200]],
      dims: { C: [['suji', { l: 'Suji', it: [['suji', 50]] }], ['atta', { l: 'Atta', it: [['atta', 50]] }], ['besan', { l: 'Besan', it: [['besan', 50]] }], ['dalia', { l: 'Dalia', it: [['dalia', 50]] }]],
              X: [['banana', { l: 'banana', it: [['banana', 1], ['jaggery', 15]] }], ['nuts', { l: 'nuts', it: [['almonds', 15], ['jaggery', 20]] }], ['dates', { l: 'dates', it: [['dates', 5]] }]] },
      s: ['Roast the {c} in ghee till aromatic (5–7 min).', 'Add hot milk carefully, stir till thick.', 'Mix in {x}. ~500+ kcal of easy calories.'] },
  ];

  /* ---------- generation ---------- */
  const RANK = { veg: 0, egg: 1, nonveg: 2 };
  // items that spoil within hours without a fridge (milk/curd are fine: buy a small packet and use it the same day)
  const FRIDGE = new Set(['chicken', 'fish', 'paneer', 'tofu', 'mushroom', 'cheese', 'spinach', 'sprouts']);
  const meatOf = items => items.some(([id]) => id === 'chicken' || id === 'fish') ? 'nonveg' : items.some(([id]) => id === 'egg') ? 'egg' : 'veg';
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function cost(items) {
    return items.reduce((a, [id, q]) => a + FOODS[id].buy.price / FOODS[id].buy.size * q, 0);
  }

  let ALL = null;
  function build() {
    const out = [];
    T.forEach((t, ti) => {
      const dims = Object.entries(t.dims);
      const combos = dims.reduce((acc, [k, opts]) => acc.flatMap(c => opts.map(([ok, o]) => ({ ...c, [k]: { key: ok, ...o } }))), [{}]);
      combos.forEach(c => {
        const items = [...t.b]; Object.values(c).forEach(o => items.push(...o.it));
        // merge duplicates
        const m = new Map(); items.forEach(([id, q]) => m.set(id, (m.get(id) || 0) + q));
        const merged = [...m.entries()];
        const diet = meatOf(merged);
        const lab = k => (c[k] ? c[k].l : '');
        let name = t.n.replace('{P}', lab('P')).replace('{C}', lab('C')).replace('{X}', lab('X'));
        name = cap(name.replace(/ (with|\+) $/, '').replace(/ with \(\)/, '').replace(/\(\)/, '').replace(/\s+/g, ' ').replace(/ with$/, '').trim());
        const fill = s => s.replace(/\{p\}/g, lab('P').toLowerCase() || 'filling').replace(/\{c\}/g, lab('C').toLowerCase()).replace(/\{x\}/g, lab('X').toLowerCase());
        const steps = [c.P && c.P.prep, c.X && c.X.prep, c.C && c.C.prep, ...t.s.map(fill), c.C && c.C.step].filter(Boolean);
        const mac = merged.reduce((a, [id, q]) => { const x = Engine.macros(id, q); return { kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }; }, { kcal: 0, p: 0, c: 0, f: 0 });
        const id = 'r' + ti + '_' + Object.values(c).map(o => o.key).join('_');
        const tags = [];
        if (mac.p >= 25) tags.push('High protein');
        if (t.time <= 15) tags.push('Quick');
        if (t.nocook) tags.push('No-cook');
        if (t.onepot) tags.push('One-pot');
        if (t.nocook || t.room) tags.push('Room-friendly');
        const rs = Math.round(cost(merged));
        if (rs <= 45) tags.push('Budget');
        if (mac.kcal >= 650) tags.push('Calorie-dense');
        if (merged.some(([i]) => i === 'whey')) tags.push('Uses whey');
        if ((t.nofridge || !merged.some(([i]) => FRIDGE.has(i))) && !/overnight/i.test(t.n)) tags.push('No-fridge');
        out.push({ id, name, ty: t.ty, e: t.e, time: t.time, diet, items: merged, steps, mac, cost: rs, tags });
      });
    });
    // de-duplicate identical names
    const seen = new Set();
    ALL = out.filter(r => !seen.has(r.name) && seen.add(r.name));
    return ALL;
  }

  const all = () => ALL || build();
  const get = id => all().find(r => r.id === id);
  const allowed = (r, diet) => RANK[r.diet] <= RANK[diet === 'hybrid' ? 'nonveg' : diet];
  /* turn a recipe into a meal the planner can use (key prefix "r:") */
  const meal = key => { const r = key && key.startsWith('r:') && get(key.slice(2)); return r ? { name: r.name, items: r.items, how: r.steps.join(' '), recipe: r.id } : null; };
  const slotType = { breakfast: ['breakfast'], mid: ['snack', 'shake', 'breakfast'], lunch: ['main'], pre: ['snack', 'breakfast'], shake: ['shake'], dinner: ['main'] };

  return { all, get, allowed, meal, slotType, count: () => all().length };
})();

/* ---------- What to avoid / limit ---------- */
const AVOID = [
  { e: '🍜', t: 'Instant noodles (Maggi etc.) as a meal', why: 'Mostly refined flour + palm oil + ~1 g salt per pack, under 10 g protein. Fills you up without building muscle.', swap: 'Vermicelli upma with eggs/soya, or poha with peanuts — same 10 minutes.' },
  { e: '🥤', t: 'Soft drinks, packaged juices, energy drinks', why: 'Liquid sugar with zero protein; spikes and crashes energy, bad for teeth. Energy drinks wreck sleep (caffeine), and sleep is when muscle grows.', swap: 'Banana milkshake, lassi, sattu drink, nimbu-paani, or the post-workout shake.' },
  { e: '🍟', t: 'Deep-fried street food every day (samosa, pakoda, vada pav)', why: 'Re-used oil has trans fats; mostly refined carbs + fat, low protein. 2–3 a day adds fat, not muscle.', swap: 'Once a week is fine. Daily: roasted chana, makhana, peanut chikki, boiled egg chaat.' },
  { e: '🍪', t: 'Biscuits, namkeen, chips as main snacks', why: 'Easy calories but refined flour, sugar, salt and palm oil. No protein, no micronutrients.', swap: 'Peanuts, roasted chana, protein laddoos, PB-banana sandwich.' },
  { e: '🍕', t: 'Junk "bulking" (pizza, burgers, fries daily)', why: '"Dirty bulk" makes the scale go up faster but most of it is fat; it also hurts digestion, skin and energy for workouts.', swap: 'Eat more of the plan instead: extra roti, extra shake, more peanut butter.' },
  { e: '🍺', t: 'Alcohol', why: 'Directly reduces muscle protein synthesis, ruins sleep quality and adds empty calories. Even weekend binges slow your 2-month progress.', swap: 'If you go out, choose soda/lime and eat a protein-rich meal.' },
  { e: '🚬', t: 'Smoking / vaping', why: 'Reduces appetite (hard to eat enough), lung capacity and recovery.', swap: 'If you are trying to quit, ask a doctor — appetite usually improves a lot.' },
  { e: '☕', t: 'Too much tea/coffee (4+ cups), especially after 5 pm', why: 'Suppresses appetite and hurts sleep. Tea right with meals also reduces iron absorption.', swap: 'Max 2 cups, before 4 pm, between meals — not with them.' },
  { e: '🍬', t: 'Sugar-heavy sweets & mithai daily', why: 'Calories without protein; easy to overeat and gain fat.', swap: 'Homemade kheer / sheera with milk and nuts (protein + calories), or dates.' },
  { e: '💊', t: 'Unregulated "mass gainer" powders & steroids / "fat-burner" pills', why: 'Mass gainers are mostly sugar at high prices. Steroids and unknown pills can cause serious liver, hormone and heart damage.', swap: 'The homemade shake (≈₹35) beats any mass gainer. Only optional: plain whey or creatine monohydrate from a reputed brand.' },
  { e: '⏭️', t: 'Skipping breakfast or meals', why: 'You need ~2,900 kcal; every skipped meal is ~500 kcal you cannot easily make up. Biggest reason people fail to gain.', swap: 'If short on time: overnight oats, PB-banana sandwich or a shake in 3 minutes.' },
  { e: '🌙', t: 'Late-night scrolling instead of sleep', why: 'Less than 7 h sleep lowers testosterone and growth hormone and increases muscle loss.', swap: 'Phone away at 11:30 pm, sleep 7–9 h. Your bedtime milk helps.' },
];

const EAT_MORE = [
  '🥛 Milk & curd daily — cheapest complete protein + calories.',
  '🥚 Eggs (if you eat them) — 6 g protein each for ~₹7.',
  '🫘 Soya chunks — 52 g protein per 100 g; the best veg protein per rupee.',
  '🥜 Peanuts & peanut butter — dense calories for a small appetite.',
  '🍌 Bananas & dates — quick carbs before/after workouts.',
  '🥬 One bowl of vegetables + a fruit every day for vitamins, fibre and digestion.',
  '💧 3+ litres of water; more on workout days and in heat.',
];
