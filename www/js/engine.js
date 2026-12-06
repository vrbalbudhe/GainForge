/* GainForge — calculation engine (pure functions, no DOM). */

const Engine = (() => {
  const DAY = 86400000;

  const getMeal = k => MEALS[k] || (typeof Recipes !== 'undefined' ? Recipes.meal(k) : null);
  function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function fmtDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function daysBetween(a, b) { return Math.round((parseDate(fmtDate(b)) - parseDate(fmtDate(a))) / DAY); }
  function weekdayIdx(d) { return (d.getDay() + 6) % 7; } // Monday = 0

  /* ---------- Energy & macro targets ---------- */
  function targets(profile, currentWeight) {
    const w = currentWeight || profile.weight;
    const bmr = 10 * w + 6.25 * profile.height - 5 * profile.age + 5; // Mifflin-St Jeor (male)
    const tdee = bmr * profile.activity;
    const totalDays = profile.weeks * 7;
    const toGain = Math.max(0, profile.goalWeight - profile.weight);
    const weeklyGain = toGain / profile.weeks;
    // 1 kg of mixed lean+fat tissue ≈ 7000–7700 kcal. Clamp to a lean-bulk range.
    let surplus = Math.round((weeklyGain * 7700) / 7);
    surplus = Math.min(650, Math.max(300, surplus));
    const kcal = Math.round((tdee + surplus) / 10) * 10;
    const protein = Math.round(w * 2.0);                  // 2.0 g/kg
    const fat = Math.round((kcal * 0.25) / 9);            // 25% of calories
    const carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);
    const waterL = Math.round((w * 0.04 + 0.75) * 10) / 10; // ~40 ml/kg + training
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), surplus, kcal, protein, fat, carbs, waterL, weeklyGain, toGain, totalDays };
  }

  /* ---------- Food math ---------- */
  function macros(foodId, qty) {
    const f = FOODS[foodId]; const k = qty / f.per;
    return { kcal: f.kcal * k, p: f.p * k, c: f.c * k, f: f.f * k };
  }
  function sum(list) {
    return list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  }
  function round(foodId, qty) {
    const s = FOODS[foodId].step; return Math.max(FOODS[foodId].unit === 'pc' || FOODS[foodId].unit === 'slice' ? 1 : s, Math.round(qty / s) * s);
  }

  function substitute(items, diet) {
    const out = [];
    for (const [id, qty] of items) {
      const sub = SUBS[id] && SUBS[id][diet];
      if (sub) sub.forEach(([nid, ratio]) => out.push([nid, qty * ratio]));
      else out.push([id, qty]);
    }
    // merge duplicates
    const m = new Map(); out.forEach(([id, q]) => m.set(id, (m.get(id) || 0) + q));
    return [...m.entries()].map(([id, q]) => [id, FOODS[id].unit === 'pc' ? Math.max(1, Math.round(q)) : q]);
  }

  /* Build one day's meals, scaled so total kcal ≈ target */
  /* Diet for a given weekday. Hybrid = non-veg on chosen days, veg (or egg) on the rest. */
  function dietFor(profile, dayIdx) {
    let d = profile.diet !== 'hybrid' ? profile.diet : (profile.nvDays || [0, 2, 4, 6]).includes(dayIdx) ? 'nonveg' : (profile.eggOnVeg === false ? 'veg' : 'egg');
    // budget mode: chicken → eggs + soya (≈ same protein, ~40% cheaper); keeps 1 chicken day a week
    if (profile.budget && d === 'nonveg' && dayIdx !== 6) d = 'egg';
    return d;
  }
  const NV = new Set(['chicken', 'fish']);
  function dayPlan(dayIdx, profile, t, ov) {
    const diet = dietFor(profile, dayIdx);
    const tpl = { ...WEEK_PLAN[dayIdx], ...(ov || {}) };
    // Hybrid non-veg day: make sure at least one meal actually uses chicken/fish
    if (profile.diet === 'hybrid' && diet === 'nonveg' && !SLOTS.some(s => (getMeal(tpl[s.id]) || { items: [] }).items.some(([id]) => NV.has(id)))) {
      if (!(ov && ov.dinner)) tpl.dinner = 'chickenRoti'; else if (!(ov && ov.lunch)) tpl.lunch = 'chickenRice';
    }
    const raw = SLOTS.map(s => { let meal = getMeal(tpl[s.id]) || MEALS[WEEK_PLAN[dayIdx][s.id]]; const alt = MEAL_ALT[tpl[s.id]]; if (alt && diet !== 'nonveg') { const v = alt[diet] || (diet === 'egg' ? null : alt.veg); if (v && (diet === 'veg' || meal.items.some(([id]) => id === 'chicken'))) meal = { ...meal, ...v }; } return { slot: s, meal, items: substitute(meal.items, diet) }; });
    let fixed = 0, scal = 0;
    raw.forEach(r => r.items.forEach(([id, q]) => { const k = macros(id, q).kcal; SCALABLE.has(id) ? scal += k : fixed += k; }));
    const base = Math.min(1.8, Math.max(0.6, (t.kcal - fixed) / scal));
    // rounding to practical portions drifts the total; search nearby factors for the closest fit
    const build = fct => raw.map(r => r.items.reduce((a, [id, q]) => a + macros(id, round(id, SCALABLE.has(id) ? q * fct : q)).kcal, 0)).reduce((a, b) => a + b, 0);
    let factor = base, best = Infinity;
    for (let k = -0.08; k <= 0.12; k += 0.01) { const d = Math.abs(build(base + k) - t.kcal); if (d < best) { best = d; factor = base + k; } }
    const meals = raw.map(r => {
      const items = r.items.map(([id, q]) => {
        const qty = round(id, SCALABLE.has(id) ? q * factor : q);
        return { id, qty, ...macros(id, qty) };
      });
      return { slot: r.slot, key: tpl[r.slot.id], swapped: !!(ov && ov[r.slot.id]), recipe: r.meal.recipe, name: r.meal.name, how: r.meal.how, items, total: sum(items) };
    });
    return { meals, total: sum(meals.map(m => m.total)), factor, diet };
  }

  /* ---------- Grocery aggregation ---------- */
  function groceries(dayIdxList, profile, t) { // entries: weekday index or {di, ov}
    const need = new Map();
    dayIdxList.forEach(d => dayPlan(typeof d === 'number' ? d : d.di, profile, t, d.ov).meals.forEach(m => m.items.forEach(it => need.set(it.id, (need.get(it.id) || 0) + it.qty))));
    const list = [...need.entries()].map(([id, qty]) => {
      const f = FOODS[id];
      const packs = Math.ceil(qty / f.buy.size - 0.05);
      return { id, name: f.name, cat: f.cat, qty, unit: f.unit, packs: Math.max(1, packs), packLabel: f.buy.label, cost: Math.max(1, packs) * f.buy.price, perishable: !!f.perishable };
    });
    const order = ['Protein', 'Dairy', 'Pulses', 'Grains', 'Fruits', 'Vegetables', 'Pantry'];
    list.sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.name.localeCompare(b.name));
    return list;
  }

  function fmtQty(id, q) {
    const u = FOODS[id].unit;
    if (u === 'g') return q >= 1000 ? `${(q / 1000).toFixed(q % 1000 ? 1 : 0)} kg` : `${q} g`;
    if (u === 'ml') return q >= 1000 ? `${(q / 1000).toFixed(q % 1000 ? 1 : 0)} L` : `${q} ml`;
    if (u === 'slice') return `${q} slice${q > 1 ? 's' : ''}`;
    return `${q}`;
  }
  function friendly(id, q) {
    if (id === 'atta') return `${fmtQty(id, q)} (≈${Math.round(q / 30)} roti)`;
    if (id === 'oil') return `${q} g (≈${Math.max(1, Math.round(q / 5))} tsp)`;
    if (id === 'milk') return `${q} ml (≈${(q / 250).toFixed(1).replace('.0', '')} glass)`;
    if (id === 'rice') return `${q} g raw (≈${Math.round(q / 100 * 3 * 10) / 10} cup cooked)`;
    return fmtQty(id, q);
  }

  /* Things to do the night before (soaking etc.) */
  function prepFor(dayIdx, profile, t, ov) {
    const tasks = [];
    dayPlan(dayIdx, profile, t, ov).meals.forEach(m => m.items.forEach(it => {
      if (FOODS[it.id].soak) tasks.push(`Soak ${it.qty} g ${FOODS[it.id].name.toLowerCase()} overnight (for ${m.slot.label.toLowerCase()})`);
      const nf = profile.noFridge;
      if (it.id === 'oats' && m.slot.id === 'breakfast') tasks.push(nf ? `Optional: soak ${it.qty} g oats in water overnight (add milk in the morning)` : `Optional: overnight oats — soak ${it.qty} g oats in milk`);
      if (it.id === 'chicken') tasks.push(nf ? `No fridge: buy ${it.qty} g fresh chicken tomorrow and cook it within 2 hours` : `Move ${it.qty} g chicken from freezer to fridge`);
      if (nf && (it.id === 'paneer' || it.id === 'fish' || it.id === 'tofu')) tasks.push(`No fridge: buy ${it.qty} g ${FOODS[it.id].name.toLowerCase()} fresh on the day and use it the same day`);
      if (nf && it.id === 'milk' && m.slot.id === 'breakfast') tasks.push('No fridge: buy a 500 ml milk packet in the morning and boil it straight away (boiled milk keeps ~12 h; re-boil in the evening), or use milk powder');
      if (it.id === 'soya') tasks.push(`Keep ${it.qty} g soya chunks ready (soak 10 min in hot water before cooking)`);
    }));
    return tasks;
  }

  /* ---------- Program timeline ---------- */
  function programDay(profile, date) {
    const start = parseDate(profile.startDate);
    const n = daysBetween(start, date); // 0-based
    const week = Math.min(profile.weeks, Math.max(1, Math.floor(n / 7) + 1));
    const phaseIdx = week <= 2 ? 0 : week <= 5 ? 1 : 2;
    return { n, dayNum: n + 1, week, phaseIdx, started: n >= 0, finished: n >= profile.weeks * 7 };
  }

  function workoutFor(profile, date) {
    const pd = programDay(profile, date);
    const w = WORKOUT_WEEK[weekdayIdx(date)];
    const ph = pd.phaseIdx;
    return {
      ...w, phase: PHASES[ph], phaseIdx: ph,
      list: w.ex.map(k => ({ key: k, name: EX[k].v[ph], base: EX[k].name, sets: EX[k].sets[ph], reps: EX[k].reps[ph], tip: EX[k].tip })),
    };
  }

  /* Expected weight on a given date (linear target line) */
  function targetWeightOn(profile, date) {
    const n = Math.min(profile.weeks * 7, Math.max(0, daysBetween(parseDate(profile.startDate), date)));
    return profile.weight + (profile.goalWeight - profile.weight) * (n / (profile.weeks * 7));
  }

  /* Meals that can replace the one in a slot */
  function alternatives(slotId) { return [...new Set(WEEK_PLAN.map(d => d[slotId]))]; }

  return { dietFor, alternatives, targets, dayPlan, groceries, prepFor, programDay, workoutFor, targetWeightOn, macros, fmtQty, friendly, parseDate, fmtDate, addDays, daysBetween, weekdayIdx };
})();

if (typeof module !== 'undefined') module.exports = Engine;
