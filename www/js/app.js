/* GainForge — UI */

const App = (() => {
  const KEY = 'gainforge_v1';
  const VERSION = '2.0';
  const $ = s => document.querySelector(s);
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const r0 = n => Math.round(n);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayStr = () => Engine.fmtDate(new Date());

  const defaults = () => ({
    profile: null,
    logs: {},          // date -> { meals: {slotId:true}, sets: {exKey:n}, water: n, extras: [{name,kcal,p,c,f}] }
    weights: [],       // [{date, kg}]
    measures: [],      // [{date, arm, chest, waist}]
    swaps: {},         // date -> {slotId: mealKey}
    shop: {},          // listKey -> {foodId:true}
    favs: {},          // recipeId -> true
    kcalAdjust: 0,
    theme: 'system',
    mind: {},          // date -> minutes
    voice: true,
    supp: {},          // creatine / whey toggles
    sleep: {},         // date -> {bed, wake, h, q}
    reps: {},          // exKey -> {date: best reps/secs}
    lvl: {},           // exKey -> progression level index
    badges: {},        // badgeId -> date unlocked
    pantry: {},        // foodId -> true (already at home)
    budget: 0,         // weekly grocery budget in ₹ (0 = not set)
    busy: null,        // {until: 'YYYY-MM-DD'} exam / busy-week mode
    // look & feel: accent colour, pure-black dark, text size, density, icon colours, motion, celebrations, haptics, start screen
    alarm: { wake: true, workout: true, bed: false, snooze: 10 }, // GainForge rings these itself, from the weekly schedule
    week: [],          // per-weekday overrides [{wake, workout, sleep}] on top of the smart schedule
    ui: { accent: 'lime', black: false, text: 'm', density: 'comfy', icons: 'color', motion: true, celebrate: true, haptics: true, start: 'today' },
    reminders: { enabled: true, meals: true, workout: true, water: true, prep: true, shopping: true, weighin: true, workoutTime: '18:00', prepTime: '21:30', shopDay: 6, waterEvery: 90, wake: '07:00', sleep: '23:00', mind: true, mindTime: '22:30', pack: true },
  });

  let S = load();
  let tab = 'today';
  let mealDay = Engine.weekdayIdx(new Date());
  let shopMode = 'week';
  let recMode = 'recipes';
  const RF = { q: '', ty: 'all', tags: new Set(), sort: 'protein', limit: 30 };
  const openMeals = new Set();

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s) { const d = defaults(); return { ...d, ...s, ui: { ...d.ui, ...(s.ui || {}) }, alarm: { ...d.alarm, ...(s.alarm || {}) }, reminders: { ...d.reminders, ...(s.reminders || {}) } }; }
    } catch (e) { /* corrupted -> fresh */ }
    return defaults();
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); clearTimeout(save.t); save.t = setTimeout(() => { try { checkProgress(); widgetSync(); } catch (e) { console.warn(e); } }, 500); }
  function log(date = todayStr()) {
    const L = (S.logs[date] = S.logs[date] || {});
    L.meals = L.meals || {}; L.sets = L.sets || {}; L.water = L.water || 0; L.extras = L.extras || [];
    return L;
  }

  /* ---------- derived ---------- */
  function currentWeight() { return S.weights.length ? S.weights[S.weights.length - 1].kg : S.profile.weight; }
  function targetsNow() {
    const t = Engine.targets(S.profile, currentWeight());
    if (S.kcalAdjust) { t.kcal += S.kcalAdjust; t.carbs = r0((t.kcal - t.protein * 4 - t.fat * 9) / 4); }
    return t;
  }
  const DT = { nonveg: ['🍗', 'Non-veg day'], egg: ['🥚', 'Veg + egg day'], veg: ['🥦', 'Veg day'] };
  const dayBadge = di => { if (S.profile.diet !== 'hybrid') return ''; const [e, l] = DT[Engine.dietFor(S.profile, di)]; return `<span class="pill ${l === 'Non-veg day' ? 'amber' : 'green'}">${e} ${l}</span>`; };
  const swapsFor = date => S.swaps[Engine.fmtDate(date)];
  const planFor = date => withTimes(Engine.dayPlan(Engine.weekdayIdx(date), S.profile, targetsNow(), swapsFor(date)), date);
  function eatenOn(date) {
    const L = log(Engine.fmtDate(date)), plan = planFor(date);
    const z = { kcal: 0, p: 0, c: 0, f: 0 };
    plan.meals.filter(m => L.meals[m.slot.id]).forEach(m => { z.kcal += m.total.kcal; z.p += m.total.p; z.c += m.total.c; z.f += m.total.f; });
    L.extras.forEach(x => { z.kcal += x.kcal; z.p += x.p; z.c += x.c || 0; z.f += x.f || 0; });
    return z;
  }

  /* ---------- helpers ---------- */
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
  function reschedule() { Notify.scheduleAll(S).catch(e => console.warn('notify', e)); syncAlarms(); }
  function openSheet(html) { $('#sheet').innerHTML = html; $('#modal').classList.remove('hidden'); $('#sheet').scrollTop = 0; return $('#sheet'); }
  function closeSheet() { $('#modal').classList.add('hidden'); if (typeof ys !== 'undefined' && ys) stopYoga(); if (typeof ms !== 'undefined' && ms) { stopMind(true); render(); } }
  const sheetOpen = () => !$('#modal').classList.contains('hidden');

  function applyTheme() {
    const dark = S.theme === 'dark' || (S.theme === 'system' && !matchMedia('(prefers-color-scheme: light)').matches);
    const u = S.ui, de = document.documentElement.dataset;
    de.theme = dark ? 'dark' : 'light'; de.accent = u.accent; de.black = u.black ? '1' : '0'; de.text = u.text;
    de.density = u.density; de.icons = u.icons; de.motion = u.motion ? '1' : '0';
    const bar = dark ? (u.black ? '#000000' : '#0a0b0d') : '#f3f4f6';
    if (applyTheme.last === bar + de.theme) return; applyTheme.last = bar + de.theme;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = bar;
    try { const sb = window.Capacitor && window.Capacitor.Plugins.StatusBar; if (sb) { sb.setStyle({ style: dark ? 'DARK' : 'LIGHT' }); sb.setBackgroundColor({ color: bar }); } } catch (e) {}
  }
  /** Short vibration, if the user keeps haptics on. kind: 'tap' | 'ok' | 'done' or a pattern array. */
  function buzz(kind = 'tap') {
    if (!S.ui.haptics) return;
    try {
      const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
      if (H && Array.isArray(kind)) return navigator.vibrate && navigator.vibrate(kind);
      if (H) return kind === 'tap' ? H.impact({ style: 'LIGHT' }) : H.notification({ type: 'SUCCESS' });
      navigator.vibrate && navigator.vibrate(Array.isArray(kind) ? kind : kind === 'tap' ? 8 : [40, 30, 80]);
    } catch (e) {}
  }
  const IC = (n, c) => Icons.ic(n, c);

  /* ================= ONBOARDING / PROFILE ================= */
  function onboarding(edit = false) {
    const p = S.profile || { name: 'Varun', age: 21, height: 170, weight: 60, goalWeight: 64, weeks: 8, activity: 1.5, diet: 'nonveg', startDate: todayStr() };
    const nvDays = [...(p.nvDays || [0, 2, 4, 6])]; let eggOnVeg = p.eggOnVeg !== false;
    const html = `
      <div class="onboard">
        ${edit ? '<h2 style="margin:0 0 4px">Your profile</h2>' : `<div class="pill green">2-month lean bulk</div><h1>Let's build your plan 💪</h1><p class="muted">Confirm your details. Meals, portions, workouts and groceries are all calculated from these.</p>`}
        <label class="f">Name</label><input id="o_name" value="${esc(p.name)}">
        <div class="grid2">
          <div><label class="f">Age (years)</label><input id="o_age" type="number" inputmode="numeric" value="${p.age}"></div>
          <div><label class="f">Height (cm)</label><input id="o_height" type="number" inputmode="numeric" value="${p.height}"></div>
          <div><label class="f">Start weight (kg)</label><input id="o_weight" type="number" step="0.1" inputmode="decimal" value="${p.weight}"></div>
          <div><label class="f">Goal weight (kg)</label><input id="o_goal" type="number" step="0.1" inputmode="decimal" value="${p.goalWeight}"></div>
          <div><label class="f">Program length (weeks)</label><input id="o_weeks" type="number" inputmode="numeric" value="${p.weeks}"></div>
          <div><label class="f">Start date</label><input id="o_start" type="date" value="${p.startDate}"></div>
        </div>
        <label class="f">Daily activity outside workouts</label>
        <select id="o_act">
          <option value="1.4" ${p.activity == 1.4 ? 'selected' : ''}>Mostly sitting (classes, laptop)</option>
          <option value="1.5" ${p.activity == 1.5 ? 'selected' : ''}>Moderate (walk to college, stairs)</option>
          <option value="1.65" ${p.activity == 1.65 ? 'selected' : ''}>Very active (on your feet a lot)</option>
        </select>
        <label class="f">Food preference</label>
        <div class="diet-opts">
          ${[['nonveg', '🍗 Non-veg'], ['hybrid', '🔀 Hybrid'], ['egg', '🥚 Eggetarian'], ['veg', '🥦 Vegetarian']].map(([k, l]) => `<button data-diet="${k}" class="${p.diet === k ? 'active' : ''}">${l}</button>`).join('')}
        </div>
        <div id="hyb" class="card" style="margin-top:12px;${p.diet === 'hybrid' ? '' : 'display:none'}">
          <div style="font-weight:700">🔀 Hybrid: pick your non-veg days</div>
          <div class="small muted" style="margin:4px 0 12px">Chicken/fish on these days, vegetarian on the rest (e.g. skip non-veg on Tue/Thu/Sat). Every day still hits your protein target.</div>
          <div class="fchips" style="flex-wrap:wrap">${DAYS.map((d, i) => `<button class="fchip ${nvDays.includes(i) ? 'active' : ''}" data-nvd="${i}">${d}</button>`).join('')}</div>
          <div class="toggle" style="border:0;padding-bottom:0"><div><div>Eggs on veg days</div><div class="small muted">Off = pure vegetarian (paneer/soya) on veg days</div></div><button class="switch ${eggOnVeg ? 'on' : ''}" id="eggSw" aria-label="Eggs on veg days"></button></div>
        </div>
        <div style="height:20px"></div>
        <button class="btn" id="o_save">${edit ? 'Save changes' : 'Generate my plan →'}</button>
        ${edit ? '<div style="height:8px"></div><button class="btn ghost" id="o_cancel">Cancel</button>' : ''}
      </div>`;
    const host = edit ? openSheet(html) : ($('#view').innerHTML = html, $('#view'));
    let diet = p.diet;
    host.querySelectorAll('[data-diet]').forEach(b => b.onclick = () => { diet = b.dataset.diet; host.querySelectorAll('[data-diet]').forEach(x => x.classList.toggle('active', x === b)); host.querySelector('#hyb').style.display = diet === 'hybrid' ? '' : 'none'; });
    host.querySelectorAll('[data-nvd]').forEach(b => b.onclick = () => { const i = +b.dataset.nvd, k = nvDays.indexOf(i); k >= 0 ? nvDays.splice(k, 1) : nvDays.push(i); b.classList.toggle('active', k < 0); });
    host.querySelector('#eggSw').onclick = e => { eggOnVeg = !eggOnVeg; e.currentTarget.classList.toggle('on', eggOnVeg); };
    if (edit) host.querySelector('#o_cancel').onclick = closeSheet;
    host.querySelector('#o_save').onclick = async () => {
      const v = id => host.querySelector(id).value;
      const np = { name: v('#o_name').trim() || 'Friend', age: +v('#o_age'), height: +v('#o_height'), weight: +v('#o_weight'), goalWeight: +v('#o_goal'), weeks: Math.max(2, Math.min(52, +v('#o_weeks') || 8)), activity: +v('#o_act'), diet, nvDays: nvDays.sort(), eggOnVeg, startDate: v('#o_start') || todayStr() };
      if (diet === 'hybrid' && !nvDays.length) return toast('Pick at least one non-veg day');
      if (!(np.age >= 13 && np.age <= 90) || !(np.height >= 120 && np.height <= 230) || !(np.weight >= 30 && np.weight <= 200) || !(np.goalWeight >= 30 && np.goalWeight <= 200)) return toast('Please check age, height and weights');
      if (np.goalWeight <= np.weight) toast('Goal is not above start weight — plan uses a small surplus');
      S.profile = np;
      if (!S.weights.length) S.weights.push({ date: np.startDate, kg: np.weight });
      save();
      if (edit) { closeSheet(); render(); toast('Plan recalculated'); reschedule(); return; }
      render();
      const ok = await Notify.requestPermission().catch(() => false);
      if (ok) { reschedule(); toast('Reminders scheduled 🔔'); }
    };
  }

  /* ================= TODAY ================= */
  function viewToday() {
    const now = new Date(), di = Engine.weekdayIdx(now), t = targetsNow();
    const plan = planFor(now), L = log(), eaten = eatenOn(now);
    const pd = Engine.programDay(S.profile, now), w = wk(now);
    const glasses = Math.ceil(t.waterL * 1000 / 250);
    const hr = now.getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    const pct = Math.min(1, eaten.kcal / t.kcal), C = 2 * Math.PI * 50;
    const next = plan.meals.find(m => !L.meals[m.slot.id]);
    const tomorrow = Engine.addDays(now, 1), ti = Engine.weekdayIdx(tomorrow);
    const prep = Engine.prepFor(ti, S.profile, t, swapsFor(tomorrow));
    const perish = Engine.groceries([{ di: ti, ov: swapsFor(tomorrow) }], S.profile, t).filter(g => g.perishable);
    const setsDone = Object.values(L.sets).reduce((a, b) => a + b, 0), setsTotal = w.list.reduce((a, e) => a + e.sets, 0);
    const status = !pd.started ? `Program starts ${S.profile.startDate}` : pd.finished ? 'Program complete 🎉' : `Day ${pd.dayNum} of ${S.profile.weeks * 7} · Week ${pd.week} · ${w.phase.name}`;
    const left = Math.max(0, t.kcal - eaten.kcal), dc = dayCfg(now);
    const pack = packFor(now), packDone = pack.filter(x => x.done).length, mealsDone = plan.meals.filter(m => L.meals[m.slot.id]).length;
    const nav = subnav('today', [['home', 'house', 'Overview'], ['pack', 'sparkles', 'Day pack', `${packDone}/${pack.length}`], ['meals', 'utensils-crossed', 'Meals', `${mealsDone}/${plan.meals.length}`], ['tonight', 'moon', 'Tonight']], todayMode);

    if (todayMode === 'pack') return nav + packCard(now, true);
    if (todayMode === 'meals') return `${nav}
    <div class="section-title row between"><span>Today's meals · ${DAYS[di]}</span>${dayBadge(di)}</div>
    ${plan.meals.map(m => mealCard(m, L.meals[m.slot.id], true)).join('')}
    <div class="section-title">Outside the plan</div>
    <div class="card">
      <div class="row between"><h3 style="margin:0">➕ Extra food eaten</h3><button class="btn small" data-act="addExtra">Add</button></div>
      ${L.extras.length ? L.extras.map((x, i) => `<div class="extra"><span>${esc(x.name)}</span><span class="row"><span class="muted small">${r0(x.kcal)} kcal · ${r0(x.p)}g P</span><button class="x" data-delx="${i}" aria-label="remove">✕</button></span></div>`).join('') : '<p class="small muted" style="margin:8px 0 0">Ate something outside the plan (chai, samosa, mess food)? Log it so your totals stay honest.</p>'}
    </div>`;
    if (todayMode === 'tonight') return `${nav}
    <div class="section-title">Plan for tomorrow · ${DAYS_FULL[ti]}</div>
    <div class="card">
      ${prep.length ? `<h3>🌙 Prep tonight</h3><ul style="margin:0 0 12px;padding-left:20px;line-height:1.7">${prep.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '<h3>🌙 Prep tonight</h3><p class="muted small" style="margin-top:0">No soaking or defrosting needed for tomorrow.</p>'}
    </div>
    <div class="card">
      <h3>🧺 ${S.profile.noFridge ? 'Buy fresh tomorrow' : 'Fresh items to have'}</h3>
      ${S.profile.noFridge ? '<div class="small muted" style="margin:-4px 0 8px">Small packs, use the same day</div>' : ''}
      ${perish.length ? perish.map(g => `<div class="kv"><span>${g.name}</span><b>${Engine.friendly(g.id, g.qty)}</b></div>`).join('') : '<p class="small muted" style="margin:0">Nothing perishable needed.</p>'}
    </div>
    <button class="btn ghost" data-go="shop" data-shopmode="tomorrow">🛒 Open the shopping list</button>`;

    const tile = (mode, icon, title, sub, pct, go) => `<button class="tile" ${go ? `data-go="${go}"` : `data-today="${mode}"`}><span class="ti">${IC(icon)}</span><b>${title}</b><span class="small muted">${sub}</span>${pct == null ? '' : `<span class="tbar"><i style="width:${Math.round(Math.min(1, pct) * 100)}%"></i></span>`}</button>`;
    return `${nav}
    <div class="card hero">
      <div class="row between"><div class="greet">${greet}, ${esc(S.profile.name)} 👋</div>${levelChip()}</div>
      <div class="muted small">${status}${S.profile.noFridge ? ' · 🧊 no-fridge mode' : ''}${S.profile.budget ? ' · 💰 budget mode' : ''}</div>
      <div class="ring-wrap">
        <div class="ring">
          <svg width="116" height="116"><circle cx="58" cy="58" r="50" style="stroke:var(--line)" stroke-width="11" fill="none"/>
          <circle cx="58" cy="58" r="50" stroke="url(#g)" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" style="transition:stroke-dashoffset .5s"/>
          <defs><linearGradient id="g"><stop offset="0" style="stop-color:var(--ring1)"/><stop offset="1" style="stop-color:var(--ring2)"/></linearGradient></defs></svg>
          <div class="center"><b>${r0(eaten.kcal)}</b><span class="small muted">/ ${t.kcal} kcal</span></div>
        </div>
        <div class="macros">
          ${macroBar('Protein', eaten.p, t.protein, 'var(--p)')}
          ${macroBar('Carbs', eaten.c, t.carbs, 'var(--c)')}
          ${macroBar('Fat', eaten.f, t.fat, 'var(--f)')}
        </div>
      </div>
      ${next ? `<div class="callout" style="margin-top:16px">Next · <b>${next.slot.time}</b> — ${next.slot.icon} ${esc(next.name)} <span class="muted">· ${r0(left)} kcal to go</span></div>` : `<div class="callout" style="margin-top:16px">🎉 All planned meals done today. That's how you grow.</div>`}
    </div>
    <button class="card slim day-strip" data-act="week"><span>☀️ ${dc.wake}</span><span>${dc.workout ? `💪 ${dc.workout}` : '🚶 Rest day'}</span><span>🌙 ${dc.sleep}</span><span class="small muted">${S.alarm.wake || S.alarm.workout ? '⏰ alarms on' : 'Edit'}</span></button>
    ${busyCard(now)}
    ${catchUp(now, eaten, plan, t)}
    ${sleepCard(now)}

    <div class="card">
      <div class="row between"><h3 style="margin:0">💧 Water <small>${+(L.water * 0.25).toFixed(2)} / ${t.waterL} L</small></h3><span class="small muted">tap a glass</span></div>
      <div class="water">${Array.from({ length: glasses }, (_, i) => `<button aria-label="glass ${i + 1}" data-water="${i + 1}" class="${i < L.water ? 'on' : ''}"></button>`).join('')}</div>
    </div>

    <div class="tiles">
      ${tile('pack', 'sparkles', 'Day pack', `${packDone} of ${pack.length} done`, packDone / pack.length)}
      ${tile('meals', 'utensils-crossed', 'Meals', `${mealsDone} of ${plan.meals.length} eaten`, mealsDone / plan.meals.length)}
      ${tile('', w.rest ? 'footprints' : 'dumbbell', w.rest ? 'Rest day' : 'Workout', w.rest ? 'Walk + yoga' : `${setsDone}/${setsTotal} sets · ${dayCfg(now).workout}`, w.rest ? null : setsDone / setsTotal, 'train')}
      ${tile('tonight', 'moon', 'Tonight', prep.length ? `${prep.length} prep step${prep.length > 1 ? 's' : ''} for ${DAYS[ti]}` : `Ready for ${DAYS[ti]}`, null)}
    </div>`;
  }

  /* sub-navigation shared by every screen: [key, icon, label, count?] */
  let todayMode = 'home', planMode = 'plan', statsMode = 'overview';
  function subnav(attr, items, cur) {
    return `<nav class="subnav" role="tablist">${items.map(([k, ic, l, n]) => `<button role="tab" data-sub="${attr}:${k}" class="${cur === k ? 'active' : ''}" aria-selected="${cur === k}">${IC(ic)}${l}${n != null ? `<span class="count">${n}</span>` : ''}</button>`).join('')}</nav>`;
  }
  const SUBDEF = { today: 'home', meals: 'plan', recipes: 'recipes', train: 'workout', shop: 'week', progress: 'overview' };
  function getSub(t) { return { today: todayMode, meals: planMode, recipes: recMode, train: trainMode, shop: shopMode, progress: statsMode }[t]; }
  function setSub(t, v) {
    if (t === 'today') todayMode = v; else if (t === 'meals') planMode = v; else if (t === 'recipes') recMode = v;
    else if (t === 'train') trainMode = v; else if (t === 'shop') shopMode = v; else if (t === 'progress') statsMode = v;
  }

  function macroBar(label, v, max, color) {
    return `<div><div class="row between small"><span>${label}</span><span class="muted">${r0(v)} / ${max} g</span></div>
      <div class="bar"><i style="width:${Math.min(100, v / max * 100)}%;background:${color}"></i></div></div>`;
  }

  function mealCard(m, done, checkable, dateStr) {
    const id = m.slot.id;
    return `<div class="meal ${done ? 'done' : ''} ${openMeals.has(id) ? 'open' : ''}" data-meal="${id}">
      <div class="meal-head" data-toggle="${id}">
        <div class="ico">${m.slot.icon}</div>
        <div class="info"><div class="t">${m.slot.time} · ${m.slot.label}${m.swapped ? '<span class="mtag">SWAPPED</span>' : ''} · ${r0(m.total.kcal)} kcal · ${r0(m.total.p)}g P</div><div class="n">${esc(m.name)}</div></div>
        ${checkable ? `<button class="check ${done ? 'on' : ''}" data-check="${id}" aria-label="mark eaten">${done ? '✓' : ''}</button>` : ''}
      </div>
      <div class="meal-body">
        <div class="items">${m.items.map(it => `<div class="item"><span>${FOODS[it.id].name}</span><b>${Engine.friendly(it.id, it.qty)}</b></div>`).join('')}</div>
        <div class="how">👨‍🍳 ${esc(m.how)}</div>
        <div class="row between" style="margin-top:8px">
          <div class="mac" style="margin:0"><span>🔥 ${r0(m.total.kcal)}</span><span class="p">P ${r0(m.total.p)}g</span><span class="c">C ${r0(m.total.c)}g</span><span class="f">F ${r0(m.total.f)}g</span></div>
          <button class="swap" data-swap="${id}" data-date="${dateStr || todayStr()}">⇄ Swap</button>
        </div>
      </div>
    </div>`;
  }

  /* ================= MEALS ================= */
  function viewMeals() {
    const t = targetsNow(), today = new Date(), ti = Engine.weekdayIdx(today);
    const monday = Engine.addDays(today, -ti), date = Engine.addDays(monday, mealDay);
    const plan = planFor(date);
    const ds = Engine.fmtDate(date);
    const nav = subnav('meals', [['plan', 'calendar', 'Week plan'], ['supp', 'sparkles', 'Supplements']], planMode);
    if (planMode === 'supp') return nav + suppCard();
    return `${nav}
    <div class="chips">${DAYS.map((d, i) => `<button class="chip ${i === mealDay ? 'active' : ''} ${i === ti ? 'today' : ''}" data-day="${i}"><small>${d}</small><b>${Engine.addDays(monday, i).getDate()}</b>${S.profile.diet === 'hybrid' ? `<small>${DT[Engine.dietFor(S.profile, i)][0]}</small>` : ''}</button>`).join('')}</div>
    <div class="card">
      <div class="row between"><h3 style="margin:0">${DAYS_FULL[mealDay]} total</h3>${dayBadge(mealDay) || `<span class="pill green">Target ${t.kcal} kcal</span>`}</div>
      <div class="grid3" style="margin-top:12px">
        <div class="stat"><b>${r0(plan.total.kcal)}</b><span>kcal</span></div>
        <div class="stat"><b style="color:var(--p)">${r0(plan.total.p)}g</b><span>protein / ${t.protein}</span></div>
        <div class="stat"><b style="color:var(--c)">${r0(plan.total.c)}g</b><span>carbs · ${r0(plan.total.f)}g fat</span></div>
      </div>
      <p class="small muted" style="margin:12px 0 0">Tap a meal for exact quantities and steps. <b>⇄ Swap</b> any meal for one of ${Recipes.count()} recipes — portions re-balance automatically.</p>
      ${S.swaps[ds] && Object.keys(S.swaps[ds]).length ? `<button class="btn small ghost" style="margin-top:12px" data-resetday="${ds}">Reset ${DAYS[mealDay]} to the original plan</button>` : ''}
    </div>
    ${plan.meals.map(m => mealCard(m, false, false, ds)).join('')}
    <div class="callout amber small" style="margin-top:12px" data-go="shop" data-shopmode="batch">💡 <b>Batch-cook:</b> ${S.profile.noFridge ? 'no fridge? Make jar snacks (chikki, ladoo, roasted peanuts) and cook meals fresh.' : 'cook dal/rajma/chana for 2 days and refrigerate. Boil 6 eggs at once.'} Open Shop → 🍲 Batch for the exact plan →</div>`;
  }

  function swapSheet(slotId, dateStr) {
    const slot = SLOTS.find(s => s.id === slotId);
    const date = Engine.parseDate(dateStr);
    const cur = (S.swaps[dateStr] || {})[slotId];
    let q = '';
    const draw = () => {
      const plain = Engine.alternatives(slotId).map(k => ({ key: k, name: MEALS[k].name }));
      const types = Recipes.slotType[slotId];
      const dayDiet = Engine.dietFor(S.profile, Engine.weekdayIdx(date));
      let recs = Recipes.all().filter(r => types.includes(r.ty) && Recipes.allowed(r, dayDiet));
      if (q) recs = recs.filter(r => r.name.toLowerCase().includes(q));
      recs = recs.sort((a, b) => (S.favs[b.id] ? 1 : 0) - (S.favs[a.id] ? 1 : 0) || b.mac.p - a.mac.p).slice(0, 40);
      const list = sh.querySelector('#swList');
      list.innerHTML = `
        <div class="section-title">From your plan</div>
        ${plain.map(m => `<button class="alt ${cur === m.key || (!cur && WEEK_PLAN[Engine.weekdayIdx(date)][slotId] === m.key) ? 'active' : ''}" data-pick="${m.key}"><b>${esc(m.name)}</b></button>`).join('')}
        <div class="section-title">Recipes ${q ? `matching “${esc(q)}”` : '(favourites first, then highest protein)'}</div>
        ${recs.map(r => `<button class="alt ${cur === 'r:' + r.id ? 'active' : ''}" data-pick="r:${r.id}">${S.favs[r.id] ? '❤️ ' : ''}${r.e} <b>${esc(r.name)}</b><div class="small muted">${r0(r.mac.kcal)} kcal · ${r0(r.mac.p)}g protein · ${r.time} min · ₹${r.cost}</div></button>`).join('') || '<p class="muted small">No matches.</p>'}`;
      list.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
        const k = b.dataset.pick;
        S.swaps[dateStr] = S.swaps[dateStr] || {};
        if (k === WEEK_PLAN[Engine.weekdayIdx(date)][slotId]) delete S.swaps[dateStr][slotId]; else S.swaps[dateStr][slotId] = k;
        save(); closeSheet(); render(); reschedule(); toast('Meal swapped — portions re-balanced');
      });
    };
    const sh = openSheet(`
      <div class="row between"><h2 style="margin:0">Swap ${slot.label.toLowerCase()}</h2><button class="icon-btn" data-close>✕</button></div>
      <p class="small muted">${DAYS_FULL[Engine.weekdayIdx(date)]}${S.profile.diet === 'hybrid' ? ' (' + DT[Engine.dietFor(S.profile, Engine.weekdayIdx(date))][1].toLowerCase() + ')' : ''} · quantities are re-scaled so the day still hits your calorie target.</p>
      <div class="search"><input id="swQ" placeholder="Search recipes (e.g. paneer, eggs, oats)"></div>
      <div id="swList"></div>`);
    sh.querySelector('[data-close]').onclick = closeSheet;
    sh.querySelector('#swQ').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
    draw();
  }

  /* ================= RECIPES ================= */
  const TAGS = ['❤️ Favourites', 'No-fridge', 'Room-friendly', 'High protein', 'Quick', 'Budget', 'No-cook', 'One-pot', 'Calorie-dense'];
  const TYPES = [['all', 'All'], ['breakfast', 'Breakfast'], ['main', 'Lunch / Dinner'], ['snack', 'Snacks'], ['shake', 'Shakes'], ['sweet', 'Sweets']];

  function filteredRecipes() {
    const q = RF.q.toLowerCase().split(/\s+/).filter(Boolean);
    let list = Recipes.all().filter(r => Recipes.allowed(r, S.profile.diet));
    if (RF.ty !== 'all') list = list.filter(r => r.ty === RF.ty);
    RF.tags.forEach(t => { list = t === '❤️ Favourites' ? list.filter(r => S.favs[r.id]) : list.filter(r => r.tags.includes(t)); });
    if (q.length) list = list.filter(r => { const hay = (r.name + ' ' + r.items.map(([id]) => FOODS[id].name).join(' ') + ' ' + r.tags.join(' ')).toLowerCase(); return q.every(w => hay.includes(w)); });
    const sorters = { protein: (a, b) => b.mac.p - a.mac.p, kcal: (a, b) => b.mac.kcal - a.mac.kcal, cost: (a, b) => a.cost - b.cost, time: (a, b) => a.time - b.time, ratio: (a, b) => b.mac.p / b.cost - a.mac.p / a.cost };
    return list.sort(sorters[RF.sort]);
  }

  function viewRecipes() {
    const favN = Object.keys(S.favs).length;
    const seg = subnav('recipes', [['recipes', 'book-open', 'Recipes'], ['favs', 'heart', 'Saved', favN], ['smart', 'shield-check', 'Eat smart']], recMode);
    if (recMode === 'smart') return seg + viewSmart();
    if (recMode === 'favs') {
      const fl = Recipes.all().filter(r => S.favs[r.id]);
      return seg + (fl.length ? `<div class="section-title">${fl.length} saved recipe${fl.length > 1 ? 's' : ''}</div>${fl.map(recipeCard).join('')}` : `<div class="card" style="text-align:center;padding:32px 16px"><div style="font-size:32px">🤍</div><h3 style="justify-content:center;margin:8px 0 4px">No saved recipes yet</h3><p class="small muted" style="margin:0">Open any recipe and tap the heart to keep it here.</p></div>`);
    }
    const list = filteredRecipes();
    return `${seg}
    <div class="search">${IC('search')}<input id="rQ" placeholder="Search ${Recipes.count()} recipes or ingredients…" value="${esc(RF.q)}"></div>
    <div class="fchips">${TYPES.map(([k, l]) => `<button class="fchip ${RF.ty === k ? 'active' : ''}" data-rty="${k}">${l}</button>`).join('')}</div>
    <div class="fchips">${TAGS.map(t => `<button class="fchip ${RF.tags.has(t) ? 'active' : ''}" data-rtag="${t}">${t === 'Room-friendly' ? '🏠 Room (no kitchen)' : t === 'No-fridge' ? '🧊 No fridge' : t}</button>`).join('')}</div>
    <div class="row between" style="margin:4px 4px 12px">
      <span class="small muted"><b style="color:var(--text)">${list.length}</b> recipes · ${{ nonveg: 'all diets', hybrid: 'hybrid (all)', egg: 'veg + egg', veg: 'vegetarian' }[S.profile.diet]}</span>
      <select id="rSort" style="width:auto;padding:8px 12px;font-size:12.5px">
        ${[['protein', 'Most protein'], ['ratio', 'Protein per ₹'], ['kcal', 'Most calories'], ['cost', 'Cheapest'], ['time', 'Fastest']].map(([k, l]) => `<option value="${k}" ${RF.sort === k ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
    </div>
    ${list.slice(0, RF.limit).map(recipeCard).join('') || '<div class="card muted small">No recipes match. Clear some filters.</div>'}
    ${list.length > RF.limit ? `<button class="btn ghost" data-act="more">Show more (${list.length - RF.limit} left)</button>` : ''}`;
  }

  function recipeCard(r) {
    return `<button class="rcard" data-recipe="${r.id}">
      <div class="emo">${r.e}</div>
      <div style="flex:1;min-width:0">
        <div class="nm">${S.favs[r.id] ? '❤️ ' : ''}${esc(r.name)}</div>
        <div class="meta"><b>${r0(r.mac.kcal)}</b> kcal · <b style="color:var(--p)">${r0(r.mac.p)}g</b> protein · ${r.time} min · ₹${r.cost}</div>
        <div class="tagrow">${r.tags.filter(t => t !== 'Uses whey').slice(0, 4).map(t => `<span class="tag ${t === 'High protein' ? 'hp' : ''}">${t === 'Room-friendly' ? '🏠 Room' : t}</span>`).join('')}</div>
      </div></button>`;
  }

  function recipeSheet(id) {
    const r = Recipes.get(id); if (!r) return;
    const sh = openSheet(`
      <div class="row between"><div style="font-size:40px">${r.e}</div><div class="row"><button class="icon-btn" data-fav>${S.favs[id] ? '❤️' : '🤍'}</button><button class="icon-btn" data-close>✕</button></div></div>
      <h2 style="margin:8px 0 4px;letter-spacing:-.5px">${esc(r.name)}</h2>
      <div class="tagrow">${r.tags.map(t => `<span class="tag ${t === 'High protein' ? 'hp' : ''}">${t}</span>`).join('')}</div>
      <div class="grid3" style="margin-top:16px">
        <div class="stat"><b>${r0(r.mac.kcal)}</b><span>kcal</span></div>
        <div class="stat"><b style="color:var(--p)">${r0(r.mac.p)}g</b><span>protein</span></div>
        <div class="stat"><b>₹${r.cost}</b><span>${r.time} min</span></div>
      </div>
      <div class="mac"><span class="c">Carbs ${r0(r.mac.c)}g</span><span class="f">Fat ${r0(r.mac.f)}g</span><span>Diet: ${{ veg: 'Vegetarian', egg: 'Contains egg', nonveg: 'Non-veg' }[r.diet]}</span></div>
      <div class="section-title">Ingredients (1 serving)</div>
      <div class="items">${r.items.map(([fid, q]) => `<div class="item"><span>${FOODS[fid].name}</span><b>${Engine.friendly(fid, q)}</b></div>`).join('')}</div>
      <p class="small muted">+ salt, spices, onion/tomato/garlic as needed.</p>
      <div class="section-title">Steps</div>
      <ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="section-title">Use it</div>
      <div class="grid2">
        <select id="rSlot">${SLOTS.map(s => `<option value="${s.id}" ${Recipes.slotType[s.id][0] === r.ty ? 'selected' : ''}>${s.label}</option>`).join('')}</select>
        <button class="btn" data-use>Use today</button>
      </div>
      <div style="height:8px"></div>
      <button class="btn ghost" data-ate>✓ I ate this (log as extra)</button>`);
    sh.querySelector('[data-close]').onclick = closeSheet;
    sh.querySelector('[data-fav]').onclick = e => { S.favs[id] ? delete S.favs[id] : (S.favs[id] = true); save(); e.currentTarget.textContent = S.favs[id] ? '❤️' : '🤍'; render(); };
    sh.querySelector('[data-use]').onclick = () => {
      const slot = sh.querySelector('#rSlot').value, ds = todayStr();
      if (!Recipes.allowed(r, Engine.dietFor(S.profile, Engine.weekdayIdx(new Date())))) return toast(`Today is a ${DT[Engine.dietFor(S.profile, Engine.weekdayIdx(new Date()))][1].toLowerCase()} — pick a recipe that fits`);
      S.swaps[ds] = S.swaps[ds] || {}; S.swaps[ds][slot] = 'r:' + id; save(); closeSheet(); tab = 'today'; openMeals.add(slot); render(); reschedule();
      toast(`Added as today's ${SLOTS.find(s => s.id === slot).label.toLowerCase()} — scaled to your target`);
    };
    sh.querySelector('[data-ate]').onclick = () => { log().extras.push({ name: r.name, kcal: r.mac.kcal, p: r.mac.p, c: r.mac.c, f: r.mac.f }); save(); closeSheet(); render(); toast('Logged ✓'); };
  }

  function viewSmart() {
    return `
    <div class="card hero"><div style="font-size:20px;font-weight:800">What NOT to eat regularly</div>
      <p class="small" style="color:var(--text2);margin-bottom:0">You need calories to gain — but the <i>source</i> decides whether you add muscle or just fat. Occasional treats are fine (1–2 times a week). These are the habits to avoid <b>daily</b>.</p></div>
    ${AVOID.map(a => `<div class="card avoid"><div style="font-weight:700">${a.e} ${a.t}</div><div class="small" style="color:var(--text2);margin-top:8px;line-height:1.5">${a.why}</div><div class="sw">✅ <b>Instead:</b> ${a.swap}</div></div>`).join('')}
    <div class="section-title">Eat more of these</div>
    <div class="card">${EAT_MORE.map(e => `<div class="kv" style="justify-content:flex-start">${e}</div>`).join('')}</div>
    <div class="card small muted">🏠 <b>No kitchen in your room?</b> Turn on the <b>🏠 Room</b> filter in Recipes — ${Recipes.all().filter(r => r.tags.includes('Room-friendly') && Recipes.allowed(r, S.profile.diet)).length} recipes need only an electric kettle or no cooking at all.</div>`;
  }

  /* ================= TRAIN ================= */
  let timer = { end: 0, id: null };
  function startTimer(sec, label = 'Rest', onDone) {
    clearInterval(timer.id); timer.onDone = onDone;
    timer.end = Date.now() + sec * 1000; timer.label = label;
    const el = $('#timer'); el.classList.remove('hidden'); el.querySelector('.tl').textContent = label;
    if (sec > 90) Notify.at(sec, label === 'Rest' ? 'Rest over' : `✅ ${label} done`, label.includes('walk') ? 'Great — log your water and stretch for 5 min.' : 'Nice work. Tick it off in the app.').catch(() => {});
    const tick = () => {
      const left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
      el.querySelector('b').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (!left) { clearInterval(timer.id); el.classList.add('hidden'); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} toast(timer.label === 'Rest' ? 'Rest over — next set 💪' : `${timer.label} done ✓`); if (timer.onDone) { const f = timer.onDone; timer.onDone = null; f(); } }
    };
    tick(); timer.id = setInterval(tick, 250);
  }

  const openForm = new Set(['walk', 'stretch']);
  // '30s' -> 30, '20s/side' -> 20, '25 min' -> 1500, '10 min' -> 600
  function secs(reps) { const m = /^(\d+)s/.exec(reps); if (m) return +m[1]; const n = /^(\d+) min$/.exec(reps); return n ? +n[1] * 60 : 0; }
  let trainMode = 'workout';
  function viewTrain() {
    const seg = subnav('train', [['workout', 'dumbbell', 'Workout'], ['program', 'calendar', 'Program'], ['yoga', 'sparkles', 'Yoga'], ['mind', 'brain', 'Mind']], trainMode);
    if (trainMode === 'mind') return seg + viewMind();
    if (trainMode === 'yoga') return seg + viewYoga();
    if (trainMode === 'program') return seg + viewProgram();
    return seg + viewWorkout();
  }
  function viewProgram() {
    const w = wk(new Date()), ti = Engine.weekdayIdx(new Date());
    return `
    <div class="section-title row between"><span>Your week</span><button class="linkbtn" style="padding:0" data-act="week">Edit</button></div>
    <div class="card">${DAYS.map((d, i) => { const c = dayCfg(i); return `<div class="kv"><span>${i === ti ? '👉 ' : ''}<b>${d}</b> <span class="muted small">${c.custom ? '· custom' : ''}</span></span><span class="small">☀️ ${c.wake} · ${c.workout ? `💪 ${c.workout}` : '🚶 rest'} · 🌙 ${c.sleep}</span></div>`; }).join('')}</div>
    <div class="section-title">Weekly split</div>
    <div class="card">${WORKOUT_WEEK.map((d, i) => `<div class="kv"><span>${i === ti ? '👉 ' : ''}<b>${DAYS[i]}</b> · ${d.title}</span><span class="muted small">${d.focus}</span></div>`).join('')}</div>
    <div class="section-title">8-week progression</div>
    <div class="card">${PHASES.map((p, i) => `<div class="kv" style="display:block"><b>${i === w.phaseIdx ? '👉 ' : ''}${p.name}</b> <span class="muted small">(weeks ${p.weeks[0]}–${p.weeks[1]})</span><div class="small muted" style="margin-top:4px">${p.note}</div></div>`).join('')}</div>
    <div class="section-title">Equipment</div>
    <div class="card small muted">🎒 <b>Equipment:</b> backpack filled with books / water bottles (5–10 kg), a sturdy chair, a towel, a door, a solid table. A ₹300–500 resistance band is a good optional upgrade.</div>`;
  }
  function viewWorkout() {
    const now = new Date(), w = wk(now), L = log();
    const pd = Engine.programDay(S.profile, now), ti = Engine.weekdayIdx(now);
    const rest = [60, 75, 90][w.phaseIdx];
    return `
    <div class="card hero">
      <div class="pill green">${w.phase.name} phase · Week ${pd.started ? pd.week : 1}</div>
      <div style="font-size:24px;font-weight:800;margin-top:12px;letter-spacing:-.5px">${w.title}</div>
      <div class="muted">${w.focus}</div>
      <p class="small" style="color:var(--text2);margin-bottom:0">${w.phase.note}</p>
    </div>
    ${w.rest ? '' : `<div class="callout small" style="margin-bottom:12px">🔥 <b>Warm-up (5 min):</b> arm circles, 20 jumping jacks, 10 squats, 10 hip hinges, 5 slow push-ups. A <b>${rest}s rest timer</b> starts when you tick a set.</div>`}
    ${w.list.map(e => {
      const done = L.sets[e.key] || 0;
      return `<div class="ex">
        <div class="row between"><div class="name">${e.name}</div><span class="pill">${e.sets} × ${e.reps}</span></div>
        <div class="small muted" style="margin-top:4px">${e.tip}</div>
        <div class="figwrap"><span class="lbl">${e.key === 'plank' || e.key === 'wallsit' ? 'Hold this position' : 'Copy this movement'}</span>${Fig.svg(e.key)}</div>
        <div class="ex-actions">
          <button class="exbtn" data-form="${e.key}">${openForm.has(e.key) ? '▴ Hide steps' : '📋 How to do it'}</button>
          ${secs(e.reps) ? `<button class="exbtn" data-hold="${secs(e.reps)}" data-label="${e.name}">▶ Start ${e.reps.replace('/side', ' (each side)')} timer</button>` : ''}
        </div>
        ${openForm.has(e.key) ? `<div class="form"><ol>${Fig.FORM[e.key].s.map(x => `<li>${x}</li>`).join('')}</ol><div class="mist">⚠️ <b>Common mistake:</b> ${Fig.FORM[e.key].x}</div></div>` : ''}
        ${overloadBox(e, w.phaseIdx)}
        <div class="sets">${Array.from({ length: e.sets }, (_, i) => `<button class="${i < done ? 'on' : ''}" data-set="${e.key}" data-n="${i + 1}" data-rest="${w.rest ? 0 : rest}">${i < done ? '✓' : 'Set ' + (i + 1)}</button>`).join('')}</div>
      </div>`;
    }).join('')}
    ${w.rest ? '' : `<div class="card"><h3>🚶 Daily movement (also on training days)</h3><div class="small" style="color:var(--text2);line-height:1.6">Easy <b>10–15 min walk after lunch or dinner</b> (≈1,000–1,500 steps) — helps digest the big meals and recovery. Total target: <b>6,000–8,000 steps/day</b>. Skip extra cardio — you need the calories for muscle.</div><button class="exbtn" style="margin-top:12px" data-hold="600" data-label="10-min walk">▶ Start 10-min walk timer</button></div>`}
    ${w.rest ? '' : `<div class="card" data-tmode="yoga"><div class="row between"><div><div style="font-weight:700">🤸 Akhada finisher (optional)</div><div class="small muted">Hindu push-ups (dand) + Hindu squats (baithak) — 4 min</div></div><span class="pill">Yoga →</span></div></div>`}`;
  }

  /* ================= SHOP ================= */
  function shopDays() {
    const now = new Date(), ti = Engine.weekdayIdx(now);
    const mk = d => ({ di: Engine.weekdayIdx(d), ov: swapsFor(d) });
    if (shopMode === 'tomorrow') return { days: [mk(Engine.addDays(now, 1))], key: 'd' + Engine.fmtDate(Engine.addDays(now, 1)), label: `Tomorrow (${DAYS[(ti + 1) % 7]})` };
    if (shopMode === 'week') { const days = []; for (let i = 0; i < 7 - ti; i++) days.push(mk(Engine.addDays(now, i))); return { days, key: 'w' + Engine.fmtDate(Engine.addDays(now, -ti)), label: `Rest of this week (${DAYS[ti]}–Sun)` }; }
    const mon = Engine.addDays(now, 7 - ti), days = [];
    for (let i = 0; i < 7; i++) days.push(mk(Engine.addDays(mon, i)));
    return { days, key: 'w' + Engine.fmtDate(mon), label: 'Next week (Mon–Sun)' };
  }
  function viewShop() {
    const segH = subnav('shop', [['tomorrow', 'sunrise', S.profile.noFridge ? 'Daily fresh' : 'Tomorrow'], ['week', 'shopping-cart', 'This week'], ['next', 'calendar', 'Next week'], ['batch', 'cooking-pot', 'Batch cook']], shopMode);
    if (shopMode === 'batch') return segH + viewBatch();
    const t = targetsNow(), { days, key, label } = shopDays();
    const list = Engine.groceries(days, S.profile, t).filter(g => shopMode !== 'tomorrow' || g.perishable), got = S.shop[key] || {};
    const home = g => S.pantry[g.id] && !g.perishable;
    const cost = list.filter(g => !home(g)).reduce((a, g) => a + g.cost, 0), left = list.filter(g => !got[g.id] && !home(g)).reduce((a, g) => a + g.cost, 0);
    const weekly = shopMode !== 'tomorrow', over = weekly && S.budget && cost > S.budget * (shopMode === 'week' ? days.length / 7 : 1);
    let saving = 0; if (over && !S.profile.budget) { const alt = Engine.groceries(days, { ...S.profile, budget: true }, t).filter(g => !(S.pantry[g.id] && !g.perishable)).reduce((a, g) => a + g.cost, 0); saving = cost - alt; }
    const cats = [...new Set(list.map(g => g.cat))];
    return `
    ${segH}
    <div class="card hero">
      <div class="muted small">${label}</div>
      <div class="row between" style="margin-top:8px"><div class="big">≈ ₹${cost}</div><span class="pill ${left ? 'amber' : 'green'}">${left ? `₹${left} left to buy` : 'All bought ✓'}</span></div>
      <div class="small muted" style="margin-top:8px">${shopMode === 'tomorrow' ? 'Fresh items only (dry stock comes from the weekly list) · ' : ''}${list.length} items · estimated local prices · reminder ${DAYS_FULL[S.reminders.shopDay]} 10:00</div>
      <div class="row" style="margin-top:12px"><button class="btn small ghost" data-act="shareList">📋 Copy list</button><button class="btn small ghost" data-act="clearShop">Uncheck all</button></div>
      ${weekly ? `<div class="row" style="margin-top:12px;gap:8px"><span class="small muted" style="white-space:nowrap">💰 Weekly budget ₹</span><input id="bud" type="number" inputmode="numeric" placeholder="e.g. 1200" value="${S.budget || ''}" style="padding:8px 12px"><button class="btn small ghost" data-act="setBudget" style="width:auto">Set</button></div>` : ''}
    </div>
    ${over ? `<div class="callout amber small">💸 This list (₹${cost}) is over your budget (₹${r0(S.budget * (shopMode === 'week' ? days.length / 7 : 1))}).${S.profile.budget ? ' Budget mode is already on — mark items you have at home with 🏠, or skip almonds/whey.' : ` <b>Budget mode</b> swaps most chicken for eggs + soya (same protein) and saves ≈ ₹${saving}. <button class="btn small" data-act="budgetOn" style="margin-top:8px">Turn on budget mode</button>`}</div>` : ''}
    ${S.profile.budget ? '<div class="callout small">💰 Budget mode on: eggs + soya replace chicken except Sunday. <button class="linkbtn" data-act="budgetOff">Turn off</button></div>' : ''}
    ${cats.map(c => `<div class="section-title">${c}</div><div class="card" style="padding:4px 12px">${list.filter(g => g.cat === c).map(g => `
      <div class="shop-item ${got[g.id] || home(g) ? 'got' : ''}" data-got="${g.id}">
        <button class="box ${got[g.id] ? 'on' : ''}" aria-label="bought">${got[g.id] ? '✓' : ''}</button>
        <div class="info"><div style="font-weight:600">${g.name} ${g.perishable ? '<span class="tag">fresh</span>' : ''}</div>
        <div class="small muted">${home(g) ? '🏠 Already at home' : S.profile.noFridge && g.perishable ? `Buy ${Engine.fmtQty(g.id, g.qty)} in small packs, on the day` : `Need ${Engine.fmtQty(g.id, g.qty)} → buy ${g.packs} × ${g.packLabel}`}</div></div>
        ${g.perishable ? '' : `<button class="mini ${S.pantry[g.id] ? 'on' : ''}" data-pantry="${g.id}" aria-label="have at home">🏠</button>`}<div class="small muted">${home(g) ? '₹0' : '₹' + g.cost}</div>
      </div>`).join('')}</div>`).join('')}
    <div class="callout amber small">${S.profile.noFridge ? '🧊 <b>No fridge:</b> buy dry staples weekly (they keep fine). Buy milk, curd, paneer, chicken and bread daily in small packs — check <b>Daily fresh</b> each evening. Tap 🏠 on items you already have.' : '🧊 Buy dry items (oats, rice, atta, dal, peanut butter) weekly. Buy milk, curd, paneer, bread, bananas and chicken every 2–3 days — check the <b>Tomorrow</b> list each evening. Tap 🏠 on items you already have.'}</div>`;
  }

  /* ================= PROGRESS & ANALYSIS ================= */
  function viewProgress() {
    const p = S.profile, t = targetsNow(), now = new Date(), pd = Engine.programDay(p, now);
    const cw = currentWeight(), gained = cw - p.weight, need = Math.max(0.1, p.goalWeight - p.weight);
    const prog = Math.max(0, Math.min(1, gained / need));
    const end = Engine.addDays(Engine.parseDate(p.startDate), p.weeks * 7 - 1);
    const daysLeft = Math.max(0, Engine.daysBetween(now, end));
    const expected = Engine.targetWeightOn(p, now);

    let mealsDone = 0, mealsAll = 0, wDone = 0, wAll = 0, streak = 0;
    for (let i = 0; i <= Math.min(pd.n, p.weeks * 7 - 1); i++) {
      const dd = Engine.addDays(Engine.parseDate(p.startDate), i), L = S.logs[Engine.fmtDate(dd)];
      mealsDone += L && L.meals ? Object.values(L.meals).filter(Boolean).length : 0; mealsAll += SLOTS.length;
      if (!WORKOUT_WEEK[Engine.weekdayIdx(dd)].rest) { wAll++; if (L && L.sets && Object.values(L.sets).reduce((a, b) => a + b, 0) >= 3) wDone++; }
    }
    for (let i = 0; i < 400; i++) { const L = S.logs[Engine.fmtDate(Engine.addDays(now, -i))]; const md = L && L.meals ? Object.values(L.meals).filter(Boolean).length : 0; if (md >= 5) streak++; else if (i > 0) break; }

    const sugg = suggestion();
    const m0 = S.measures[0], m1 = S.measures[S.measures.length - 1];
    const diff = (k) => m0 && m1 && m0 !== m1 && m0[k] && m1[k] ? ` <span class="small" style="color:var(--accent)">${m1[k] - m0[k] >= 0 ? '+' : ''}${(m1[k] - m0[k]).toFixed(1)}</span>` : '';
    const nav = subnav('progress', [['overview', 'layout-grid', 'Overview'], ['weight', 'scale', 'Body'], ['photos', 'camera', 'Photos', photosLoad().length || null], ['report', 'trophy', 'Report'], ['analysis', 'file-text', 'Analysis']], statsMode);
    if (statsMode === 'report') return `${nav}<div class="section-title">Weekly report card</div>${reportCard()}<button class="card trophy-cta" data-act="trophies"><span>🏆</span><div style="flex:1;text-align:left"><b>Level ${levelInfo().n + 1} · ${levelInfo().name}</b><div class="small muted">${Object.keys(S.badges || {}).length}/${BADGES.length} badges · tap for trophies</div></div>${IC('chevron-right')}</button>`;
    if (statsMode === 'photos') return nav + photoCard();
    if (statsMode === 'analysis') return `${nav}<div class="section-title">Your nutrition analysis</div>${analysis(t)}`;
    if (statsMode === 'weight') return `${nav}
    <div class="card"><h3>Weight trend <small>· dashed = target line</small></h3>${chart()}
      <div class="row" style="margin-top:12px"><input id="wIn" type="number" step="0.1" inputmode="decimal" placeholder="Today's weight (kg)"><button class="btn small" data-act="logWeight">Log</button></div>
      <div class="small muted" style="margin-top:8px">Weigh weekly — Monday morning, after the toilet, before food. Daily numbers swing ±1 kg from water; trust the trend.</div>
      ${S.weights.length > 1 ? `<details style="margin-top:8px"><summary class="small muted">History (${S.weights.length})</summary>${S.weights.slice().reverse().map((w, i) => `<div class="extra"><span>${w.date}</span><span class="row"><b>${w.kg} kg</b><button class="x" data-delw="${w.date}">✕</button></span></div>`).join('')}</details>` : ''}
    </div>
    <div class="card"><h3>📏 Body measurements <small>· every 2 weeks</small></h3>
      ${m1 ? `<div class="grid3"><div class="stat"><b>${m1.arm || '–'}${diff('arm')}</b><span>arm cm</span></div><div class="stat"><b>${m1.chest || '–'}${diff('chest')}</b><span>chest cm</span></div><div class="stat"><b>${m1.waist || '–'}${diff('waist')}</b><span>waist cm</span></div></div>` : '<p class="small muted" style="margin-top:0">Measure flexed upper arm, chest (at nipples) and waist (at navel). Arms & chest should go up; waist should stay nearly the same — that means muscle, not fat.</p>'}
      <div class="grid3" style="margin-top:12px"><input id="mArm" type="number" step="0.1" inputmode="decimal" placeholder="Arm"><input id="mChest" type="number" step="0.1" inputmode="decimal" placeholder="Chest"><input id="mWaist" type="number" step="0.1" inputmode="decimal" placeholder="Waist"></div>
      <button class="btn small" style="margin-top:12px" data-act="logMeasure">Save measurements</button>
    </div>`;
    return `${nav}
    <div class="card hero">
      <div class="row between"><div><div class="muted small">Current weight</div><div class="big">${cw.toFixed(1)} kg</div></div>
      <div style="text-align:right"><div class="muted small">Goal by ${end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div><div class="big" style="color:var(--accent)">${p.goalWeight} kg</div></div></div>
      <div class="bar" style="height:12px;margin-top:12px"><i style="width:${prog * 100}%;background:linear-gradient(90deg,var(--ring1),var(--ring2))"></i></div>
      <div class="row between small muted" style="margin-top:8px"><span>${gained >= 0 ? '+' : ''}${gained.toFixed(1)} kg gained · ${r0(prog * 100)}%</span><span>${daysLeft} days left</span></div>
      <div class="small" style="margin-top:8px">On-track weight for today: <b>${expected.toFixed(1)} kg</b> ${cw >= expected - 0.3 ? '✅' : '⚠️ eat a bit more'}</div>
    </div>

    <div class="grid3">
      <div class="stat"><b>${mealsAll ? r0(mealsDone / mealsAll * 100) : 0}%</b><span>meals eaten</span></div>
      <div class="stat"><b>${wDone}/${wAll}</b><span>workouts</span></div>
      <div class="stat"><b>${streak} 🔥</b><span>day streak</span></div>
    </div>
    <button class="card trophy-cta" data-act="trophies"><span>🏆</span><div style="flex:1;text-align:left"><b>Level ${levelInfo().n + 1} · ${levelInfo().name}</b><div class="small muted">${Object.keys(S.badges || {}).length}/${BADGES.length} badges · tap for trophies</div></div>${IC('chevron-right')}</button>
    ${sugg ? `<div class="card"><h3>🧠 Smart check</h3><p class="small" style="color:var(--text2);margin-top:0">${sugg.msg}</p>${sugg.delta ? `<button class="btn small" data-act="applyAdj" data-d="${sugg.delta}">Apply ${sugg.delta > 0 ? '+' : ''}${sugg.delta} kcal/day</button>` : ''}</div>` : ''}
    <div class="tiles">
      <button class="tile" data-sub="progress:weight"><span class="ti">${IC('scale')}</span><b>Log weight</b><span class="small muted">${S.weights.length} weigh-in${S.weights.length === 1 ? '' : 's'}</span></button>
      <button class="tile" data-sub="progress:photos"><span class="ti">${IC('camera')}</span><b>Progress photos</b><span class="small muted">${photosLoad().length} saved</span></button>
    </div>`;
  }

  function suggestion() {
    const p = S.profile, ws = S.weights;
    if (ws.length < 2) return { msg: 'Log your weight every Monday. After 2 weeks of weigh-ins the app tells you whether to eat more or less.' };
    const a = ws[0], b = ws[ws.length - 1];
    const days = Engine.daysBetween(Engine.parseDate(a.date), Engine.parseDate(b.date));
    if (days < 10) return { msg: 'Keep logging — the check needs about 2 weeks of data to be reliable.' };
    const rate = (b.kg - a.kg) / days * 7, want = Math.max(0.1, (p.goalWeight - p.weight) / p.weeks);
    if (rate < want * 0.5) return { msg: `You are gaining ${rate.toFixed(2)} kg/week; target is ${want.toFixed(2)}. Your body burns more than estimated — add ~200 kcal (an extra glass of milk + a banana, or 30 g peanuts).`, delta: 200 };
    if (rate > want * 1.6) return { msg: `You are gaining ${rate.toFixed(2)} kg/week — faster than the ${want.toFixed(2)} target, which means extra fat. Trim ~150 kcal (less oil / peanut butter).`, delta: -150 };
    return { msg: `Perfect pace: ${rate.toFixed(2)} kg/week (target ${want.toFixed(2)}). Keep doing exactly this. ✅` };
  }

  function chart() {
    const p = S.profile, W = 320, H = 150, pad = 26, total = p.weeks * 7, start = Engine.parseDate(p.startDate);
    const pts = S.weights.map(w => ({ x: Engine.daysBetween(start, Engine.parseDate(w.date)), y: w.kg })).filter(q => q.x >= 0 && q.x <= total);
    const ys = [p.weight, p.goalWeight, ...pts.map(q => q.y)];
    const lo = Math.floor(Math.min(...ys) - 0.5), hi = Math.ceil(Math.max(...ys) + 0.5);
    const X = x => pad + (x / total) * (W - pad - 8), Y = y => H - 18 - ((y - lo) / (hi - lo)) * (H - 30);
    let grid = '';
    for (let v = lo; v <= hi; v++) grid += `<line x1="${pad}" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line2)"/><text x="2" y="${Y(v) + 3}">${v}</text>`;
    for (let wk = 0; wk <= p.weeks; wk += 2) grid += `<text x="${X(wk * 7) - 6}" y="${H - 3}">W${wk}</text>`;
    const line = pts.map((q, i) => `${i ? 'L' : 'M'}${X(q.x)},${Y(q.y)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%">${grid}
      <line x1="${X(0)}" y1="${Y(p.weight)}" x2="${X(total)}" y2="${Y(p.goalWeight)}" style="stroke:var(--ring1)" stroke-dasharray="4 4" opacity=".7"/>
      <path d="${line}" style="stroke:var(--p)" stroke-width="2.5" fill="none"/>
      ${pts.map(q => `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="3.5" style="fill:var(--p)"/>`).join('')}</svg>`;
  }

  function analysis(t) {
    const p = S.profile, cw = currentWeight();
    const pctP = r0(t.protein * 4 / t.kcal * 100), pctF = r0(t.fat * 9 / t.kcal * 100), pctC = 100 - pctP - pctF;
    const dietName = { nonveg: 'non-vegetarian', hybrid: 'hybrid (veg + non-veg)', egg: 'eggetarian', veg: 'vegetarian' }[p.diet];
    const week = Engine.groceries([0, 1, 2, 3, 4, 5, 6], p, t).reduce((a, g) => a + g.cost, 0);
    return `<div class="card analysis">
      <h3>1 · Your energy needs</h3>
      <div class="kv"><span>BMR (energy at complete rest)</span><b>${t.bmr} kcal</b></div>
      <div class="formula">10×${cw} + 6.25×${p.height} − 5×${p.age} + 5 (Mifflin-St Jeor)</div>
      <div class="kv"><span>Maintenance (TDEE = BMR × ${p.activity})</span><b>${t.tdee} kcal</b></div>
      <div class="kv"><span>Surplus for gaining</span><b>+${t.surplus}${S.kcalAdjust ? ` ${S.kcalAdjust > 0 ? '+' : ''}${S.kcalAdjust}` : ''} kcal</b></div>
      <div class="kv"><span><b>Daily target</b></span><b style="color:var(--accent);font-size:18px">${t.kcal} kcal</b></div>
      <p>At ${cw} kg you maintain at roughly ${t.tdee} kcal. To gain ${t.toGain.toFixed(1)} kg in ${p.weeks} weeks you need ≈${t.weeklyGain.toFixed(2)} kg/week, i.e. a daily surplus of about ${t.surplus} kcal (1 kg of new tissue ≈ 7,700 kcal).</p>
    </div>
    <div class="card analysis">
      <h3>2 · Macronutrients</h3>
      <div class="kv"><span style="color:var(--p)">Protein — ${(t.protein / cw).toFixed(1)} g/kg</span><b>${t.protein} g · ${pctP}%</b></div>
      <div class="kv"><span style="color:var(--c)">Carbohydrates — training fuel</span><b>${t.carbs} g · ${pctC}%</b></div>
      <div class="kv"><span style="color:var(--f)">Fat — hormones</span><b>${t.fat} g · ${pctF}%</b></div>
      <p>Protein builds the muscle; spread it over the day (25–35 g per meal). Carbs are the cheapest calories for a student — rice, roti, oats, bananas. Fat comes from peanuts, peanut butter, milk and a measured amount of oil.</p>
    </div>
    <div class="card analysis">
      <h3>3 · Realistic ${p.weeks}-week outcome</h3>
      <div class="kv"><span>Total weight</span><b>${p.weight} → ${p.goalWeight} kg</b></div>
      <div class="kv"><span>Of which lean muscle (beginner)</span><b>≈ 0.8–1.5 kg</b></div>
      <div class="kv"><span>Glycogen, water, some fat</span><b>the rest</b></div>
      <p>That's normal and healthy for a lean person. Beginners build muscle fastest ("newbie gains"), so these weeks are the best time to start. Expect a fuller chest, shoulders and arms, roughly +1–2 cm on the arms.</p>
      <div class="callout amber">⚠️ Gaining faster than ~0.6 kg/week mostly adds fat. The Smart check keeps you in range.</div>
    </div>
    <div class="card analysis">
      <h3>4 · Your ${dietName} plan explained</h3>
      <ul>
        <li><b>6 meals a day</b> — a small stomach can't fit ${t.kcal} kcal into 3 meals. Never skip one; reminders help.</li>
        <li><b>Mass-gainer shake (~650 kcal)</b> after training is the cheapest, easiest way to hit your calories. Liquid calories don't fill you up.</li>
        ${p.diet === 'hybrid' ? hybridInfo(t) : ''}<li><b>Protein sources:</b> ${p.diet === 'hybrid' ? 'non-veg days: chicken + eggs + milk; veg days: soya chunks, paneer, dal, curd' + (p.eggOnVeg === false ? '' : ', eggs') : p.diet === 'nonveg' ? 'chicken, eggs, paneer, dal, soya, milk' : p.diet === 'egg' ? 'eggs, soya chunks, paneer, dal, milk, curd' : 'soya chunks, paneer, dal, rajma, chana, milk, curd'}.</li>
        <li><b>Budget:</b> about ₹${week} per week (the first week includes jars/packs that last longer).</li>
        <li>Can't finish a meal? Put the rest into the shake — total calories matter more than timing.</li>
      </ul>
    </div>
    <div class="card analysis">
      <h3>5 · Non-negotiables</h3>
      <ul>
        <li>😴 <b>Sleep 7–9 h.</b> Muscle is built while you sleep.</li>
        <li>📈 <b>Progressive overload.</b> Every week add 1–2 reps or a harder variation.</li>
        <li>💧 <b>${t.waterL} L water a day.</b></li>
        <li>⚖️ <b>Weigh weekly</b> and let the Smart check adjust calories.</li>
        <li>💊 <b>Optional:</b> creatine monohydrate 3–5 g/day is well-researched and affordable. Whey is only a convenience — food works fine.</li>
        <li>🚫 See <b>Recipes → Eat smart</b> for what not to eat regularly.</li>
      </ul>
      <p class="small muted">General guidance for a healthy young adult, not medical advice. With a medical condition or allergies, check with a doctor.</p>
    </div>`;
  }

  function hybridInfo(t) {
    const p = S.profile, days = [0, 1, 2, 3, 4, 5, 6].map(i => ({ i, d: Engine.dietFor(p, i), pl: Engine.dayPlan(i, p, t) }));
    const avg = (f) => { const x = days.filter(f); return x.length ? r0(x.reduce((a, y) => a + y.pl.total.p, 0) / x.length) : 0; };
    const nv = days.filter(x => x.d === 'nonveg').length;
    return `<li><b>Hybrid approach:</b> ${nv} non-veg day${nv === 1 ? '' : 's'} (${days.filter(x => x.d === 'nonveg').map(x => DAYS[x.i]).join(', ')}) and ${7 - nv} veg day${7 - nv === 1 ? '' : 's'}. Average protein: <b>${avg(x => x.d === 'nonveg')} g</b> on non-veg days vs <b>${avg(x => x.d !== 'nonveg')} g</b> on veg days (target ${t.protein} g).</li>
      <li><b>Why hybrid works:</b> chicken and eggs are complete proteins (all essential amino acids, high leucine). On veg days you get the same by <b>combining</b> foods — dal + rice, rajma + rice, besan + milk — and leaning on soya (52 g protein/100 g), paneer and curd.</li>
      <li><b>Veg-day rules:</b> have dal/rajma/chana with a grain, add 1 soya or paneer meal, keep the milk shake. These keep protein ≥ ${r0(t.protein * 0.95)} g.</li>
      <li><b>Non-veg-day rules:</b> grill/curry rather than deep-fry; 150 g chicken ≈ 35 g protein. Cook extra for the next non-veg day only (cooked chicken keeps 2 days in the fridge).</li>
      <li><b>Micronutrients:</b> non-veg days cover B12, iron and zinc better; on veg days get B12 from milk/curd and iron from palak, chana and jaggery with lemon (vitamin C helps absorption).</li>`;
  }

  /* ================= EXTRA FOOD: lookup (offline DB, online, Google) ================= */
  const PRESETS = [
    ['Glass of milk (250 ml)', 155, 8, 12, 8], ['Banana', 105, 1, 27, 0], ['2 boiled eggs', 144, 13, 1, 10], ['Handful peanuts (30 g)', 170, 8, 5, 15],
    ['Chai with sugar', 90, 2, 14, 3], ['Samosa', 260, 4, 30, 14], ['Mess thali', 750, 20, 110, 24], ['Roti (1)', 120, 3, 18, 3.5],
  ];
  function searchLocal(q) {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return [];
    const hit = s => w.every(x => s.toLowerCase().includes(x));
    const db = FOOD_DB.filter(f => hit(f[0])).map(f => ({ name: f[0], serving: f[1], kcal: f[2], p: f[3], c: f[4], f: f[5], src: 'db' }));
    const ing = Object.entries(FOODS).filter(([, f]) => hit(f.name)).map(([, f]) => ({ name: f.name, serving: `${f.per} ${f.unit}`, kcal: f.kcal, p: f.p, c: f.c, f: f.f, src: 'ing' }));
    const rec = Recipes.all().filter(r => hit(r.name)).slice(0, 8).map(r => ({ name: r.name, serving: '1 serving (app recipe)', kcal: r0(r.mac.kcal), p: r0(r.mac.p), c: r0(r.mac.c), f: r0(r.mac.f), src: 'rec' }));
    return [...db, ...ing, ...rec].slice(0, 25);
  }
  async function searchOnline(q) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&fields=product_name,brands,nutriments,serving_size,serving_quantity`;
      const res = await fetch(url, { signal: ctl.signal }); const j = await res.json();
      return (j.products || []).map(offItem).filter(Boolean);
    } finally { clearTimeout(to); }
  }
  function offItem(p) {
    if (!p || !p.product_name || !p.nutriments || p.nutriments['energy-kcal_100g'] == null) return null;
    { {
        const n = p.nutriments, g = +p.serving_quantity || 100;
        const k = g / 100;
        return { name: `${p.product_name}${p.brands ? ' — ' + p.brands.split(',')[0] : ''}`, serving: p.serving_size ? `${p.serving_size}` : '100 g', kcal: r0(n['energy-kcal_100g'] * k), p: +((n.proteins_100g || 0) * k).toFixed(1), c: +((n.carbohydrates_100g || 0) * k).toFixed(1), f: +((n.fat_100g || 0) * k).toFixed(1), src: 'off', per100: { kcal: n['energy-kcal_100g'], p: n.proteins_100g || 0, c: n.carbohydrates_100g || 0, f: n.fat_100g || 0 } };
    } }
  }
  function openLink(url) {
    const B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
    if (B && Capacitor.isNativePlatform()) B.open({ url, toolbarColor: document.documentElement.dataset.theme === 'light' ? '#ffffff' : '#0a0b0d' }); else window.open(url, '_blank');
  }

  function extraSheet() {
    let results = [], online = null, picked = null, mult = 1;
    const sh = openSheet(`
      <div class="row between"><h2 style="margin:0">Log extra food</h2><button class="icon-btn" data-close>✕</button></div>
      <div class="row" style="margin-top:12px;gap:8px"><div class="search" style="flex:1;margin:0"><input id="fq" placeholder="What did you eat? e.g. vada pav, biryani, Maggi"></div><button class="btn small ghost" data-scan style="width:auto">📷 Scan</button></div>
      <div id="fres"></div>`);
    const box = sh.querySelector('#fres'), inp = sh.querySelector('#fq');
    sh.querySelector('[data-close]').onclick = closeSheet;
    sh.querySelector('[data-scan]').onclick = async () => {
      const code = await scanBarcode(); if (!code) return;
      box.innerHTML = '<p class="small muted" style="margin:16px 4px">⏳ Looking up barcode ' + code + '…</p>';
      try { const x = await byBarcode(code); if (x) { picked = x; mult = 1; draw(); } else { box.innerHTML = '<p class="small muted" style="margin:16px 4px">Barcode ' + code + ' is not in Open Food Facts yet. Type the name or use Google below.</p>'; inp.value = ''; setTimeout(draw, 1800); } }
      catch (e) { toast('No internet — try again or type the food'); draw(); }
    };
    const add = x => { log().extras.push({ name: x.name, kcal: x.kcal, p: x.p, c: x.c || 0, f: x.f || 0 }); save(); closeSheet(); render(); toast(`Logged ${r0(x.kcal)} kcal ✓`); };
    const row = (x, i, list) => `<button class="alt" data-pick="${list}:${i}"><div class="row between"><b style="flex:1">${esc(x.name)}</b><span class="tag ${x.src === 'off' ? '' : 'hp'}">${{ db: 'Indian foods', ing: 'per 100 g', rec: 'Recipe', off: 'Open Food Facts' }[x.src]}</span></div><div class="small muted">${esc(x.serving)} · <b style="color:var(--text)">${r0(x.kcal)} kcal</b> · ${x.p}g protein</div></button>`;
    const draw = () => {
      const q = inp.value.trim();
      if (picked) {
        const x = picked;
        box.innerHTML = `<div class="card" style="margin-top:12px"><div style="font-weight:700">${esc(x.name)}</div><div class="small muted">1 serving = ${esc(x.serving)}</div>
          <label class="f">How much did you eat?</label>
          <div class="fchips">${[0.5, 1, 1.5, 2, 3].map(m => `<button class="fchip ${mult === m ? 'active' : ''}" data-mult="${m}">${m === 0.5 ? '½' : m}×</button>`).join('')}</div>
          ${x.per100 ? `<label class="f">…or grams</label><input id="fg" type="number" inputmode="numeric" placeholder="grams eaten">` : ''}
          <div class="grid3" style="margin-top:12px"><div class="stat"><b>${r0(x.kcal * mult)}</b><span>kcal</span></div><div class="stat"><b style="color:var(--p)">${r0(x.p * mult)}g</b><span>protein</span></div><div class="stat"><b>${r0((x.c || 0) * mult)}g</b><span>carbs</span></div></div>
          <div style="height:12px"></div><button class="btn" data-addp>Add to today</button><div style="height:8px"></div><button class="btn ghost" data-back>← Back to results</button></div>`;
        box.querySelectorAll('[data-mult]').forEach(b => b.onclick = () => { mult = +b.dataset.mult; draw(); });
        const g = box.querySelector('#fg'); if (g) g.oninput = () => { const gr = +g.value; if (gr > 0) { const k = gr / 100; picked = { ...x, kcal: x.per100.kcal * k, p: +(x.per100.p * k).toFixed(1), c: x.per100.c * k, f: x.per100.f * k, serving: `${gr} g` }; mult = 1; } };
        box.querySelector('[data-addp]').onclick = () => add({ name: `${x.name}${mult !== 1 ? ` ×${mult}` : ''}`, kcal: picked.kcal * mult, p: picked.p * mult, c: (picked.c || 0) * mult, f: (picked.f || 0) * mult });
        box.querySelector('[data-back]').onclick = () => { picked = null; mult = 1; draw(); };
        return;
      }
      results = searchLocal(q);
      box.innerHTML = !q ? `<div class="section-title">Quick add</div><div class="grid2">${PRESETS.map((x, i) => `<button class="alt" data-pre="${i}"><b>${x[0]}</b><div class="small muted">${x[1]} kcal · ${x[2]}g P</div></button>`).join('')}</div>
          <p class="small muted" style="margin-top:12px">Type any food — ${FOOD_DB.length} Indian/mess/street foods are built in and work offline.</p>`
        : `${results.length ? `<div class="section-title">Found ${results.length}</div>${results.map((x, i) => row(x, i, 'l')).join('')}` : `<p class="small muted" style="margin:16px 4px">Not in the built-in list.</p>`}
          <div class="section-title">Can't find it?</div>
          <button class="btn ghost" data-online>🌐 Search packaged foods online</button>
          <div id="fonl">${online ? (online.length ? online.map((x, i) => row(x, i, 'o')).join('') : '<p class="small muted">No online results.</p>') : ''}</div>
          <div style="height:8px"></div>
          <button class="btn ghost" data-google>🔎 Look it up on Google</button>
          <div class="card" style="margin-top:12px"><div class="small muted">Then enter what you found:</div>
            <input id="xName" style="margin-top:8px" value="${esc(q)}" placeholder="Food name">
            <div class="grid2" style="margin-top:8px"><input id="xK" type="number" inputmode="numeric" placeholder="kcal"><input id="xP" type="number" inputmode="decimal" placeholder="protein g (optional)"></div>
            <div style="height:8px"></div><button class="btn" data-addc>Add</button></div>`;
      box.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { const x = PRESETS[+b.dataset.pre]; add({ name: x[0], kcal: x[1], p: x[2], c: x[3], f: x[4] }); });
      box.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const [l, i] = b.dataset.pick.split(':'); picked = (l === 'l' ? results : online)[+i]; mult = 1; draw(); });
      const on = box.querySelector('[data-online]');
      if (on) on.onclick = async () => {
        on.textContent = '⏳ Searching Open Food Facts…'; on.disabled = true;
        try { online = await searchOnline(q); } catch (e) { online = null; toast('No internet or the service is busy — try Google instead'); }
        draw();
      };
      const gg = box.querySelector('[data-google]'); if (gg) gg.onclick = () => openLink(`https://www.google.com/search?q=${encodeURIComponent(q + ' calories protein per serving')}`);
      const ac = box.querySelector('[data-addc]');
      if (ac) ac.onclick = () => {
        const name = box.querySelector('#xName').value.trim(), k = +box.querySelector('#xK').value, p = +box.querySelector('#xP').value || 0;
        if (!name || !(k > 0 && k < 5000)) return toast('Enter a name and calories');
        add({ name, kcal: k, p });
      };
    };
    let tmr; inp.oninput = () => { clearTimeout(tmr); online = null; tmr = setTimeout(draw, 150); };
    draw(); setTimeout(() => inp.focus(), 200);
  }

  /* ================= MIND (meditation & breathing) ================= */
  function mindStats() {
    const m = S.mind || {}, today = m[todayStr()] || 0;
    let streak = 0; for (let i = 0; i < 400; i++) { const v = m[Engine.fmtDate(Engine.addDays(new Date(), -i))]; if (v) streak++; else if (i > 0) break; }
    const total = Object.values(m).reduce((a, b) => a + b, 0);
    return { today, streak, total };
  }
  function viewMind() {
    const st = mindStats(), rec = MIND_FOR_TIME(new Date().getHours()).map(id => MIND.find(m => m.id === id));
    const card = m => `<button class="rcard" data-mind="${m.id}"><div class="emo">${m.e}</div><div style="flex:1;min-width:0"><div class="nm">${m.name}</div><div class="meta">${m.when}</div><div class="tagrow"><span class="tag">${m.mins.join(' / ')} min</span>${m.b ? '<span class="tag hp">Guided breathing</span>' : '<span class="tag">Step-by-step + voice</span>'}</div></div></button>`;
    return `
    <div class="card hero">
      <div style="font-size:20px;font-weight:800">🧘 Mind & recovery</div>
      <p class="small" style="color:var(--text2)">Muscle grows when you recover. Stress raises cortisol, ruins sleep and kills appetite — 5–10 minutes a day makes a real difference.</p>
      <div class="grid3"><div class="stat"><b>${st.today}</b><span>min today</span></div><div class="stat"><b>${st.streak}🔥</b><span>day streak</span></div><div class="stat"><b>${st.total}</b><span>total min</span></div></div>
    </div>
    <div class="section-title">Recommended right now</div>
    ${rec.map(card).join('')}
    <div class="section-title">All techniques</div>
    ${MIND.filter(m => !rec.includes(m)).map(card).join('')}
    <div class="card small muted">💡 Daily habit: <b>5 min breath counting</b> in the morning + <b>4-7-8 breathing</b> in bed. Wind-down reminder at ${S.reminders.mindTime} (change in ⚙️ Settings).</div>`;
  }

  let ms = null; // running mind session
  function speak(text) {
    if (!S.voice) return;
    const T = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    if (T && Capacitor.isNativePlatform()) T.speak({ text, lang: 'en-IN', rate: 0.85 }).catch(() => {});
    else if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(text); u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  }
  function stopMind(logIt) {
    if (!ms) return;
    clearInterval(ms.iv); clearTimeout(ms.to);
    const mins = Math.round((Date.now() - ms.started - ms.paused) / 60000);
    if (logIt && mins >= 1) { S.mind = S.mind || {}; S.mind[todayStr()] = (S.mind[todayStr()] || 0) + mins; save(); toast(`${mins} min logged 🧘`); }
    ms = null;
  }
  function mindSheet(id) {
    const m = MIND.find(x => x.id === id); let mins = m.mins[1] || m.mins[0];
    if (S.voice === undefined) S.voice = true;
    const sh = openSheet(`
      <div class="row between"><div style="font-size:34px">${m.e}</div><button class="icon-btn" data-close>✕</button></div>
      <h2 style="margin:8px 0 4px;letter-spacing:-.5px">${m.name}</h2>
      <div class="small muted">${m.when}</div>
      <p class="small" style="color:var(--text2);line-height:1.5">${m.why}</p>
      <div id="mstage"></div>`);
    const stage = sh.querySelector('#mstage');
    const close = () => { stopMind(true); closeSheet(); render(); };
    sh.querySelector('[data-close]').onclick = close;

    const setup = () => {
      stage.innerHTML = `
        <div class="section-title">How to</div><ol class="steps">${m.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <div class="section-title">Duration</div>
        <div class="fchips">${m.mins.map(x => `<button class="fchip ${x === mins ? 'active' : ''}" data-min="${x}">${x} min</button>`).join('')}</div>
        <div class="toggle"><div><div>🔊 Voice guidance</div><div class="small muted">Speaks the steps / breathing cues so you can close your eyes</div></div><button class="switch ${S.voice ? 'on' : ''}" data-voice></button></div>
        <div style="height:12px"></div><button class="btn" data-start>▶ Start ${mins}-min session</button>`;
      stage.querySelectorAll('[data-min]').forEach(b => b.onclick = () => { mins = +b.dataset.min; setup(); });
      stage.querySelector('[data-voice]').onclick = e => { S.voice = !S.voice; save(); e.currentTarget.classList.toggle('on', S.voice); };
      stage.querySelector('[data-start]').onclick = start;
    };

    const start = () => {
      ms = { started: Date.now(), paused: 0, end: Date.now() + mins * 60000, phase: -1, step: -1 };
      stage.innerHTML = `
        <div class="breath"><div class="bcircle" id="bc"></div><div class="blabel"><b id="bl">Get ready…</b><span id="bs"></span></div></div>
        <div class="row between small muted" style="margin:8px 4px"><span id="mt">${mins}:00 left</span><span id="mstep"></span></div>
        <div class="bar"><i id="mp" style="width:0%;background:var(--accent)"></i></div>
        <div class="grid2" style="margin-top:16px"><button class="btn ghost" data-pause>⏸ Pause</button><button class="btn" data-end>Finish</button></div>`;
      const bc = stage.querySelector('#bc'), bl = stage.querySelector('#bl'), bs = stage.querySelector('#bs');
      stage.querySelector('[data-end]').onclick = () => { stopMind(true); closeSheet(); render(); };
      const pb = stage.querySelector('[data-pause]');
      pb.onclick = () => {
        if (!ms) return;
        if (ms.pausedAt) { const d = Date.now() - ms.pausedAt; ms.paused += d; ms.end += d; ms.pausedAt = 0; pb.textContent = '⏸ Pause'; if (m.b) nextPhase(); }
        else { ms.pausedAt = Date.now(); clearTimeout(ms.to); pb.textContent = '▶ Resume'; bl.textContent = 'Paused'; }
      };
      const vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
      // breathing guide
      const labels = m.labels || ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
      let alt = true;
      const nextPhase = () => {
        if (!ms || ms.pausedAt) return;
        do { ms.phase = (ms.phase + 1) % 4; } while (!m.b[ms.phase]);
        const sec = m.b[ms.phase];
        if (ms.phase === 0 && m.alt) alt = !alt;
        let lab = labels[ms.phase] || '';
        if (m.alt && alt) lab = lab.replace(/left|right/, x => x === 'left' ? 'right' : 'left');
        bl.textContent = lab; bs.textContent = `${sec} s`;
        bc.style.transition = `transform ${sec}s ease-in-out, opacity ${sec}s`;
        bc.style.transform = ms.phase === 0 ? 'scale(1)' : ms.phase === 2 ? 'scale(.45)' : bc.style.transform;
        speak(lab.split(' ').slice(0, 3).join(' ')); vib(30);
        ms.to = setTimeout(nextPhase, sec * 1000);
      };
      // step guide (non-breathing)
      const stepEvery = m.b ? 0 : (mins * 60000) / m.s.length;
      const showStep = i => { ms.step = i; bl.textContent = `Step ${i + 1} of ${m.s.length}`; bs.textContent = m.s[i]; speak(m.s[i]); vib(40); };
      if (m.b) { bc.style.transform = 'scale(.45)'; setTimeout(nextPhase, 1200); } else { bc.classList.add('calm'); showStep(0); }
      ms.iv = setInterval(() => {
        if (!ms || ms.pausedAt) return;
        const left = Math.max(0, ms.end - Date.now()), done = 1 - left / (mins * 60000);
        stage.querySelector('#mt').textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} left`;
        stage.querySelector('#mp').style.width = `${done * 100}%`;
        if (!m.b) { const i = Math.min(m.s.length - 1, Math.floor((Date.now() - ms.started - ms.paused) / stepEvery)); if (i !== ms.step) showStep(i); }
        if (!left) { speak('Session complete. Well done.'); vib([200, 100, 200]); stopMind(true); stage.innerHTML = `<div class="callout" style="margin-top:16px;text-align:center;font-size:15px">✅ Session complete — ${mins} min logged.<br><span class="small muted">Take a moment before getting up.</span></div><div style="height:12px"></div><button class="btn" data-done>Done</button>`; stage.querySelector('[data-done]').onclick = () => { closeSheet(); render(); }; }
      }, 500);
    };
    setup();
  }

  /* ================= PLUS: day pack, yoga, walks, levels, badges, sleep, photos, pantry, backup ================= */
  const hm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const tstr = m => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  /* ---------- smart weekly schedule: every weekday gets its own wake / workout / sleep, meals follow ---------- */
  const clampM = (m, lo, hi) => Math.max(lo, Math.min(hi, m));
  // The defaults the app picks by itself: college days use your base times; weekends let you sleep in an hour;
  // Saturday training moves to 17:00 at the latest (free afternoon); rest days have no workout.
  function smartDay(di) {
    const r = S.reminders, train = !WORKOUT_WEEK[di].rest, weekend = di >= 5;
    const base = hm(r.workoutTime);
    return { wake: tstr(hm(r.wake) + (weekend ? 60 : 0)), sleep: r.sleep, workout: train ? tstr(di === 5 ? Math.min(base, 17 * 60) : base) : null };
  }
  function dayCfg(date) {
    const di = typeof date === 'number' ? date : Engine.weekdayIdx(date);
    const o = (S.week || [])[di] || {}, sm = smartDay(di), train = !WORKOUT_WEEK[di].rest;
    const w = hm(o.wake || sm.wake); let sl = hm(o.sleep || sm.sleep); if (sl <= w) sl += 1440;
    const b = w + 60, m = b + 180, l = Math.max(13 * 60 + 30, m + 150);
    const W = clampM(hm(train ? (o.workout || sm.workout) : '18:00'), l + 150, sl - 180);
    const pre = W - 60, shake = W + 60, dinner = clampM(sl - 120, shake + 90, sl - 60);
    return { di, train, wake: tstr(w), sleep: tstr(sl), workout: train ? tstr(W) : null, mind: tstr(sl - 30), custom: !!(o.wake || o.sleep || o.workout),
      meals: { breakfast: tstr(b), mid: tstr(m), lunch: tstr(l), pre: tstr(pre), shake: tstr(shake), dinner: tstr(dinner) } };
  }
  function withTimes(p, date) { const T = dayCfg(date).meals; p.meals = p.meals.map(m => ({ ...m, slot: { ...m.slot, time: T[m.slot.id] || m.slot.time } })); return p; }
  const slotTime = (id, date = new Date()) => dayCfg(date).meals[id];
  const busyOn = (date = new Date()) => !!(S.busy && S.busy.until && Engine.fmtDate(date) <= S.busy.until);
  const phaseOf = date => { const pd = Engine.programDay(S.profile, date); return Math.max(0, Math.min(2, pd.phaseIdx || 0)); };
  const glassesTarget = () => Math.ceil(targetsNow().waterL * 4);

  /* workout of the day, trimmed to a 15-minute express session in busy/exam mode */
  function wk(date = new Date()) {
    const w = Engine.workoutFor(S.profile, date);
    const list = w.list.map(e => ({ ...e, name: levelName(e.key, w.phaseIdx) || e.name }));
    if (!busyOn(date) || w.rest) return { ...w, list };
    return { ...w, title: w.title + ' · Express', focus: '15-min busy-week version — 3 moves × 2 sets', list: list.slice(0, 3).map(e => ({ ...e, sets: Math.min(2, e.sets) })) };
  }

  /* ---------- walk plan ---------- */
  function walksFor(date) {
    const c = dayCfg(date), ph = phaseOf(date), rest = !!WORKOUT_WEEK[Engine.weekdayIdx(date)].rest, busy = busyOn(date);
    const out = [];
    if (rest) out.push({ id: 'wm', time: tstr(hm(c.wake) + 45), mins: busy ? 20 : [25, 30, 35][ph], title: 'Morning brisk walk', why: 'Rest-day cardio at ~100 steps/min — you can talk but not sing. Sunlight + steps = better recovery.' });
    out.push({ id: 'wl', time: tstr(hm(slotTime('lunch', date)) + 40), mins: busy ? 8 : 10, title: 'Walk after lunch', why: 'Easy pace — digests the big lunch and kills the afternoon slump before class.' });
    out.push({ id: 'wd', time: tstr(hm(slotTime('dinner', date)) + 30), mins: [10, 15, 15][ph], title: 'Walk after dinner', why: 'Slow stroll — flattens the blood-sugar spike and helps you fall asleep.' });
    return out;
  }
  const stepsGoal = date => 4500 + walksFor(date).reduce((a, w) => a + w.mins * 100, 0);

  /* ---------- the day pack: food + training + yoga + walks + sleep on one timeline ---------- */
  function packFor(date) {
    const c = dayCfg(date), ds = Engine.fmtDate(date), L = S.logs[ds] || {}, P = L.pack || {}, Y = L.yoga || {}, W = L.walks || {};
    const plan = planFor(date), w = wk(date), ph = phaseOf(date), di = Engine.weekdayIdx(date), busy = busyOn(date);
    const items = [];
    items.push({ id: 'wake', time: c.wake, e: '☀️', title: 'Wake up + a glass of water', sub: 'Open the curtains — morning light resets your sleep clock', done: !!P.wake, kind: 'tick' });
    const fid = MORNING_FLOW[di], mins = busy ? 5 : flowMinutes(fid, ph);
    const fl = FLOWS[fid];
    items.push({ id: 'yoga', time: tstr(hm(c.wake) + 15), e: fl.e, title: `${fl.name}${busy ? ' (5-min Surya)' : ''}`, sub: `${mins} min · ${fl.list.slice(0, 4).map(([k]) => YOGA[k].name).join(', ')}…`, done: !!Y.morning, kind: 'yoga', flow: busy ? 'sunrise' : fid, slot: 'morning',
      nt: `${fl.e} Morning yoga: ${fl.name}`, nb: `${mins} min on an empty stomach — ${3 + ph} Surya Namaskar rounds + asanas. Open GainForge to follow the moving figures.` });
    walksFor(date).forEach(x => items.push({ id: x.id, time: x.time, e: '🚶', title: `${x.title} · ${x.mins} min`, sub: x.why, done: !!W[x.id], kind: 'walk', mins: x.mins,
      nt: `🚶 ${x.title}: ${x.mins} min`, nb: `${x.why} Tap to start the walk timer. Today's step goal: ${stepsGoal(date).toLocaleString('en-IN')}.` }));
    plan.meals.forEach(m => items.push({ id: 'm_' + m.slot.id, time: m.slot.time, e: m.slot.icon, title: m.name, sub: `${m.slot.label} · ${r0(m.total.kcal)} kcal · ${r0(m.total.p)} g protein`, done: !!(L.meals || {})[m.slot.id], kind: 'meal', slot: m.slot.id }));
    if ((S.supp || {}).creatine) items.push({ id: 'cr', time: tstr(hm(slotTime('lunch', date)) + 5), e: '💊', title: 'Creatine 3–5 g with lunch', sub: 'Every day, rest days too — consistency matters, timing doesn\'t', done: !!P.cr, kind: 'tick', nt: '💊 Creatine with lunch', nb: '3–5 g creatine monohydrate in water or your dal/curd. Every day.' });
    if (!w.rest) {
      const L2 = S.logs[ds] || {}, done = Object.values(L2.sets || {}).reduce((a, b) => a + b, 0), total = w.list.reduce((a, e) => a + e.sets, 0);
      items.push({ id: 'wo', time: c.workout, e: '💪', title: `Workout · ${w.title}`, sub: `${w.focus} · ${done}/${total} sets`, done: done >= total, kind: 'go', go: 'train' });
      if ((S.supp || {}).whey) items.push({ id: 'wh', time: tstr(hm(c.workout) + 60), e: '🥤', title: '1 scoop whey after training', sub: 'Add it to milk or your evening shake', done: !!P.wh, kind: 'tick', nt: '🥤 Post-workout protein', nb: '1 scoop whey (24 g protein) in milk. Skip it if you already hit protein today.' });
    }
    items.push({ id: 'vaj', time: tstr(hm(slotTime('dinner', date)) + 20), e: '⚡', title: 'Vajrasana · 5 min', sub: 'Sit on your heels after dinner — the one asana made for after meals', done: !!Y.digest, kind: 'yoga', flow: 'digest', slot: 'digest',
      nt: '⚡ Vajrasana time (5 min)', nb: 'Sit on your heels with a straight back for 5 minutes. Helps digest your big dinner.' });
    items.push({ id: 'night', time: c.mind, e: '🌙', title: 'Bedtime unwind · 8 min', sub: 'Wind-relieving pose, forward bend, bridge, shavasana', done: !!Y.night || (S.mind[ds] || 0) > 0, kind: 'yoga', flow: 'night', slot: 'night' });
    items.push({ id: 'sleep', time: c.sleep, e: '😴', title: 'Lights off — aim for 8 h', sub: 'Phone away. Muscle is built while you sleep.', done: !!P.sleep, kind: 'tick', nt: '😴 Lights off — bedtime', nb: 'Put the phone away. 8 hours tonight = more muscle and a bigger appetite tomorrow.' });
    const wakeM = hm(c.wake), key = x => { const m = hm(x.time); return m < wakeM ? m + 1440 : m; };
    return items.sort((a, b) => key(a) - key(b));
  }

  let packAll = false;
  function packCard(now, full) {
    const items = packFor(now), done = items.filter(x => x.done).length, nowM = now.getHours() * 60 + now.getMinutes();
    const nextIdx = items.findIndex(x => !x.done && hm(x.time) >= nowM - 60);
    const show = packAll || full ? items : items.filter((x, i) => i >= Math.max(0, (nextIdx < 0 ? items.length : nextIdx) - 1)).slice(0, 5);
    const pct = done / items.length;
    return `<div class="card pack">
      <div class="row between"><div><div class="pack-h">🎒 Today's pack</div><div class="small muted">Food · yoga · walks · training · sleep — in order</div></div>
        <div class="pack-ring" style="--p:${pct}"><b>${done}</b><span>/${items.length}</span></div></div>
      <div class="tl">${show.map(x => {
        const past = !x.done && hm(x.time) < nowM - 30;
        const act = x.kind === 'yoga' ? `<button class="tl-btn" data-yflow="${x.flow}" data-yslot="${x.slot}">${x.done ? 'Again' : '▶ Start'}</button>`
          : x.kind === 'walk' ? `<button class="tl-btn" data-walk="${x.id}" data-mins="${x.mins}">${x.done ? '✓' : '▶ Go'}</button>`
          : x.kind === 'go' ? `<button class="tl-btn" data-go="${x.go}">Open</button>` : '';
        return `<div class="tl-item ${x.done ? 'done' : ''} ${past ? 'late' : ''} ${items.indexOf(x) === nextIdx ? 'now' : ''}">
          <div class="tl-time">${x.time}</div><div class="tl-dot" data-pk="${x.id}" role="button" aria-label="mark done">${x.done ? '✓' : x.e}</div>
          <div class="tl-body" data-pk="${x.id}"><div class="tl-t">${esc(x.title)}</div><div class="small muted">${esc(x.sub)}</div></div>${act}</div>`;
      }).join('')}</div>
      ${full ? '' : `<button class="linkbtn" data-act="packAll">${packAll ? '▴ Show less' : `▾ Show the whole day (${items.length})`}</button>`}
    </div>`;
  }
  function togglePack(id) {
    const now = new Date(), L = log(), it = packFor(now).find(x => x.id === id); if (!it) return;
    L.pack = L.pack || {}; L.yoga = L.yoga || {}; L.walks = L.walks || {};
    if (it.kind === 'meal') L.meals[it.slot] = !L.meals[it.slot];
    else if (it.kind === 'yoga') L.yoga[it.slot] = !L.yoga[it.slot];
    else if (it.kind === 'walk') L.walks[it.id] = !L.walks[it.id];
    else if (it.kind === 'go') return go(it.go);
    else L.pack[id] = !L.pack[id];
    if (id === 'wake' && L.pack.wake && !L.water) L.water = 1;
    save(); render();
    const after = packFor(now).find(x => x.id === id);
    if (after && after.done) { toast(['Nice! +XP ⚡', 'Done ✓ keep stacking wins', 'Boom 💥 one more down', 'That\'s how you grow 💪'][Math.floor(Math.random() * 4)]); pop(); }
  }

  /* ---------- yoga: library + guided flows ---------- */
  function doseOf(k, d, ph) {
    const y = YOGA[k];
    if (k === 'surya') return { secs: (d + ph) * 60, txt: `${d + ph} rounds` };
    if (!y.hold) return { secs: d * 3, txt: `${d} reps` };
    const secs = d * (y.unit === 'side' ? 2 : 1);
    return { secs, txt: y.unit === 'side' ? `${d}s each side` : d >= 120 ? `${d / 60} min` : `${d}s` };
  }
  function viewYoga() {
    const now = new Date(), di = Engine.weekdayIdx(now), ph = phaseOf(now), Y = (S.logs[todayStr()] || {}).yoga || {};
    const fl = id => { const f = FLOWS[id]; return `<div class="flow"><div class="row between"><div><div style="font-weight:700">${f.e} ${f.name}</div><div class="small muted">${f.when} · ${flowMinutes(id, ph)} min · ${f.list.length} poses</div></div>
      <button class="btn small" data-yflow="${id}" data-yslot="${id === MORNING_FLOW[di] ? 'morning' : id}">▶ Start</button></div>
      <div class="flow-chips">${f.list.map(([k, d]) => `<span>${YOGA[k].e} ${YOGA[k].name.split(' (')[0]} <i>${doseOf(k, d, ph).txt}</i></span>`).join('')}</div></div>`; };
    const surD = (S.logs ? Object.values(S.logs).reduce((a, L) => a + (L.surya || 0), 0) : 0);
    const yseg = `<div class="seg">${[['flows', '🧘 Flows'], ['library', '📖 Pose library']].map(([k, l]) => `<button data-ymode="${k}" class="${yogaMode === k ? 'active' : ''}">${l}</button>`).join('')}</div>`;
    if (yogaMode === 'library') return `${yseg}
    <div class="section-title">Asana library · ${Object.keys(YOGA).length} poses</div>
    ${yogaLibrary()}`;
    return `${yseg}
    <div class="card hero">
      <div class="pill green">🕉️ Yoga · ${['Foundation', 'Build', 'Peak'][ph]}</div>
      <div style="font-size:22px;font-weight:800;margin-top:12px">Traditional yoga for a stronger body</div>
      <p class="small" style="color:var(--text2);margin:8px 0 0">Mornings: Surya Namaskar + asanas matched to today's workout. After dinner: Vajrasana. At night: an unwind flow. Every pose has a moving figure to copy.</p>
      <div class="grid3" style="margin-top:12px"><div class="stat"><b>${surD}</b><span>Surya rounds</span></div><div class="stat"><b>${Y.morning ? '✓' : '–'}</b><span>today's flow</span></div><div class="stat"><b>${Object.values(S.logs).filter(L => (L.yoga || {}).morning).length}</b><span>flows done</span></div></div>
    </div>
    <div class="section-title">Today's flows</div>
    <div class="card">${fl(MORNING_FLOW[di])}${fl('digest')}${fl('night')}${WORKOUT_WEEK[di].rest ? '' : fl('desi')}</div>
    <div class="section-title">Other flows</div>
    <div class="card">${Object.keys(FLOWS).filter(id => ![MORNING_FLOW[di], 'digest', 'night', 'desi'].includes(id)).map(fl).join('')}</div>
    <button class="card trophy-cta" data-ymode="library"><span>📖</span><div style="flex:1"><b>Pose library</b><div class="small muted">${Object.keys(YOGA).length} asanas with moving figures and steps</div></div>${IC('chevron-right')}</button>`;
  }
  let yogaMode = 'flows';
  function yogaLibrary() {
    const ph = phaseOf(new Date());
    return `${Object.entries(YOGA).map(([k, y]) => `<div class="ex">
      <div class="row between"><div><div class="name">${y.e} ${y.name}</div><div class="small muted">${y.sk}</div></div><span class="pill">${y.hold ? (k === 'surya' ? '1 min/round' : `${y.hold >= 120 ? y.hold / 60 + ' min' : y.hold + 's'}${y.unit === 'side' ? '/side' : ''}`) : y.reps}</span></div>
      <div class="small" style="color:var(--text2);margin-top:8px">${y.why}</div>
      <div class="figwrap">${Fig.svg(k)}${y.seq ? `<div class="seqcap" data-seqcap="${k}">${y.seq[0]}</div>` : ''}</div>
      <div class="ex-actions"><button class="exbtn" data-form="${k}">${openForm.has(k) ? '▴ Hide steps' : '📋 How to do it'}</button>${y.hold ? `<button class="exbtn" data-hold="${k === 'surya' ? 180 : y.hold * (y.unit === 'side' ? 2 : 1)}" data-label="${y.name}">▶ ${k === 'surya' ? '3-round' : ''} timer</button>` : ''}</div>
      ${openForm.has(k) ? `<div class="form"><ol>${y.s.map(x => `<li>${x}</li>`).join('')}</ol><div class="mist">⚠️ <b>Careful:</b> ${y.x}</div></div>` : ''}
    </div>`).join('')}`;
  }

  let ys = null; // running yoga flow
  function stopYoga() { if (ys) { clearInterval(ys.iv); ys = null; } }
  function yogaSheet(fid, slot) {
    stopYoga();
    const f = FLOWS[fid], ph = phaseOf(new Date());
    const steps = f.list.map(([k, d]) => ({ k, y: YOGA[k], ...doseOf(k, slot === 'morning' && busyOn() && k !== 'surya' ? 0 : d, ph) })).filter(s => s.secs > 0);
    const total = steps.reduce((a, s) => a + s.secs, 0);
    const sh = openSheet(`<div class="row between"><h2 style="margin:0">${f.e} ${f.name}</h2><button class="icon-btn" data-close>✕</button></div><div id="ybody"></div>`);
    sh.querySelector('[data-close]').onclick = closeSheet;
    const body = sh.querySelector('#ybody');
    const intro = () => {
      body.innerHTML = `<div class="small muted" style="margin:4px 0 12px">${f.when} · about ${Math.round(total / 60)} min · voice ${S.voice ? 'on' : 'off'}</div>
        ${steps.map((s, i) => `<div class="kv"><span>${i + 1}. ${s.y.e} ${s.y.name}</span><b>${s.txt}</b></div>`).join('')}
        <div style="height:16px"></div><button class="btn" data-ystart>▶ Start guided flow</button>
        <div style="height:8px"></div><button class="btn ghost" data-ydone>✓ I already did it</button>`;
      body.querySelector('[data-ystart]').onclick = () => run(0);
      body.querySelector('[data-ydone]').onclick = finish;
    };
    const run = i => {
      if (i >= steps.length) return finish();
      const s = steps[i]; let left = s.secs, paused = false, half = false;
      body.innerHTML = `<div class="ystep"><div class="small muted">Pose ${i + 1} of ${steps.length}</div>
        <div class="yname">${s.y.e} ${s.y.name}</div><div class="small muted">${s.y.sk} · ${s.txt}</div>
        <div class="figwrap big">${Fig.svg(s.k)}</div>
        ${s.y.seq ? `<div class="seqcap" data-seqcap="${s.k}">${s.y.seq[0]}</div>` : ''}
        <div class="ycount" id="yc">${fmt(left)}</div>
        <div class="bar"><i id="yb" style="width:0%;background:var(--accent)"></i></div>
        <ol class="ysteps">${s.y.s.map(x => `<li>${x}</li>`).join('')}</ol>
        <div class="grid3"><button class="btn ghost small" data-yprev>◀</button><button class="btn ghost small" data-ypause>⏸</button><button class="btn small" data-ynext>Next ▶</button></div></div>`;
      speak(`${s.y.name}. ${s.y.s[0]}`);
      body.querySelector('[data-yprev]').onclick = () => run(Math.max(0, i - 1));
      body.querySelector('[data-ynext]').onclick = () => run(i + 1);
      body.querySelector('[data-ypause]').onclick = e => { paused = !paused; e.currentTarget.textContent = paused ? '▶' : '⏸'; };
      clearInterval(ys && ys.iv);
      ys = { iv: setInterval(() => {
        if (!document.body.contains(body)) return stopYoga();
        if (paused) return;
        left--; const yc = body.querySelector('#yc'), yb = body.querySelector('#yb');
        if (yc) yc.textContent = fmt(Math.max(0, left)); if (yb) yb.style.width = `${(1 - left / s.secs) * 100}%`;
        if (s.y.unit === 'side' && !half && left <= s.secs / 2) { half = true; speak('Switch sides'); }
        if (left === 3) try { navigator.vibrate && navigator.vibrate(80); } catch (e) {}
        if (left <= 0) { clearInterval(ys.iv); speak(i + 1 < steps.length ? 'Next pose' : 'Well done'); setTimeout(() => run(i + 1), 1200); }
      }, 1000) };
    };
    const finish = () => {
      stopYoga(); const L = log(); L.yoga = L.yoga || {}; L.yoga[slot] = true;
      const sur = steps.find(s => s.k === 'surya'); if (sur && slot !== 'digest') L.surya = (L.surya || 0) + Math.round(sur.secs / 60);
      save(); closeSheet(); render(); toast(`${f.name} done 🙏 +15 XP`); confetti();
    };
    intro();
  }
  const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  // keep the Surya Namaskar caption in sync with the animation
  setInterval(() => document.querySelectorAll('[data-seqcap]').forEach(c => {
    const svgEl = c.parentElement.querySelector(`svg[data-fig="${c.dataset.seqcap}"]`) || c.previousElementSibling && c.previousElementSibling.querySelector && c.previousElementSibling.querySelector('svg');
    if (!svgEl) return; const i = Fig.seqIndex(svgEl), y = YOGA[c.dataset.seqcap];
    if (i >= 0 && y.seq && c.textContent !== `${i + 1}. ${y.seq[i]}`) c.textContent = `${i + 1}. ${y.seq[i]}`;
  }), 400);

  /* ---------- progressive overload ---------- */
  const LADDER = {
    pushup: ['Wall push-ups', 'Incline/knee push-ups', 'Standard push-ups', 'Decline push-ups (feet on chair)', 'Archer push-ups', 'Pseudo-planche push-ups'],
    pike: ['Pike push-ups', 'Feet-elevated pike push-ups', 'Wall-supported handstand hold'],
    dips: ['Chair dips (knees bent)', 'Chair dips (legs straight)', 'Chair dips + backpack on lap', 'Feet-elevated chair dips + backpack'],
    bpPress: ['Backpack press (light)', 'Backpack press', 'Backpack press (heavier, 3s down)', 'Single-arm backpack press'],
    diamond: ['Knee diamond push-ups', 'Diamond push-ups', 'Diamond push-ups (3s down)', 'Decline diamond push-ups'],
    plank: ['Plank', 'Plank with shoulder taps', 'RKC plank (max tension)', 'Long-lever plank'],
    squat: ['Bodyweight squats', 'Backpack goblet squats', 'Backpack pause squats (2s at bottom)', 'Jump squats', 'Assisted pistol squats'],
    bss: ['Split squats', 'Bulgarian split squats (rear foot on chair)', 'Bulgarian split squats + backpack', 'Bulgarian split squats + backpack (3s down)'],
    bridge: ['Glute bridges', 'Backpack glute bridges', 'Single-leg glute bridges', 'Single-leg bridges + backpack'],
    calf: ['Calf raises', 'Single-leg calf raises', 'Single-leg calf raises on a step', 'Single-leg on a step + backpack'],
    wallsit: ['Wall sit', 'Wall sit + backpack on thighs', 'Single-leg wall sit'],
    legraise: ['Bent-knee leg raises', 'Lying leg raises', 'Lying leg raises (slow 3s down)', 'Leg raise + hip lift'],
    tableRow: ['Towel door rows', 'Under-table inverted rows (knees bent)', 'Under-table inverted rows (legs straight)', 'Feet-elevated table rows'],
    bpRow: ['Backpack rows', 'Single-arm backpack rows (heavier)', 'Single-arm rows (3s down)'],
    curl: ['Backpack curls', 'Backpack curls (3s down)', 'Single-arm backpack curls'],
    snowAngel: ['Reverse snow angels', 'Reverse snow angels (1 kg bottles)', 'Reverse snow angels (2 kg bottles)'],
    superman: ['Superman hold', 'Superman with arm pulls', 'Superman rocks'],
    lunge: ['Reverse lunges', 'Backpack reverse lunges', 'Backpack reverse lunges (slow)', 'Walking lunges + backpack'],
    rdl: ['Backpack RDL', 'Single-leg backpack RDL', 'Single-leg RDL (3s down)'],
    stepup: ['Step-ups (low step)', 'Chair step-ups', 'Chair step-ups + backpack', 'Slow chair step-ups + backpack'],
    sideplank: ['Side plank (knees)', 'Side plank', 'Side plank with hip dips', 'Side plank with leg lift'],
    climber: ['Mountain climbers', 'Cross-body mountain climbers', 'Spiderman climbers'],
  };
  function levelIdx(k, ph) {
    const lad = LADDER[k]; if (!lad) return -1;
    if (S.lvl && S.lvl[k] != null) return Math.min(lad.length - 1, S.lvl[k]);
    const i = lad.indexOf(EX[k].v[ph]); return i < 0 ? 0 : i;
  }
  function levelName(k, ph) { const i = levelIdx(k, ph); return i < 0 ? null : LADDER[k][i]; }
  const repRange = reps => { const n = String(reps).match(/\d+/g) || ['10']; return [+n[0], +(n[1] || n[0])]; };
  const timed = reps => /s\b|s\//.test(reps) && !/min/.test(reps);
  function overloadBox(e, ph) {
    const lad = LADDER[e.key]; if (!lad) return '';
    const li = levelIdx(e.key, ph), [lo, hi] = repRange(e.reps), isT = timed(e.reps);
    const hist = Object.entries((S.reps || {})[e.key] || {}).sort((a, b) => a[0].localeCompare(b[0]));
    const today = ((S.reps || {})[e.key] || {})[todayStr()];
    const cur = today != null ? today : hist.length ? hist[hist.length - 1][1] : hi;
    const goal = isT ? hi + 15 : hi;
    const last2 = hist.slice(-2);
    const ready = last2.length === 2 && last2.every(([, v]) => v >= goal) && li < lad.length - 1;
    const weak = hist.length >= 2 && last2.every(([, v]) => v < lo) && li > 0;
    return `<div class="ovl">
      <div class="row between"><span class="small muted">Level ${li + 1}/${lad.length}</span>
        <span class="row" style="gap:8px"><button class="mini" data-lv="${e.key}" data-dir="-1" ${li <= 0 ? 'disabled' : ''} aria-label="easier">◀</button><b class="small">${lad[li]}</b><button class="mini" data-lv="${e.key}" data-dir="1" ${li >= lad.length - 1 ? 'disabled' : ''} aria-label="harder">▶</button></span></div>
      <div class="row between" style="margin-top:8px"><span class="small">${isT ? 'Best hold (s)' : 'Reps in your last set'}</span>
        <span class="row" style="gap:8px"><button class="mini" data-rp="${e.key}" data-dv="${isT ? -5 : -1}">−</button><b class="repn">${cur}</b><button class="mini" data-rp="${e.key}" data-dv="${isT ? 5 : 1}">+</button>
        <button class="mini ok ${today != null ? 'on' : ''}" data-rp="${e.key}" data-dv="0">${today != null ? '✓' : 'Log'}</button></span></div>
      ${hist.length ? `<div class="small muted" style="margin-top:8px">History: ${hist.slice(-5).map(([d, v]) => `<b>${v}</b>`).join(' → ')} · goal ${goal}${isT ? 's' : ''}</div>` : `<div class="small muted" style="margin-top:8px">Log your reps each session. Hit ${goal}${isT ? 's' : ''} twice in a row → level up.</div>`}
      ${ready ? `<button class="levelup" data-lv="${e.key}" data-dir="1">🎯 Ready! Level up to <b>${lad[li + 1]}</b></button>` : ''}
      ${weak ? `<div class="small" style="color:var(--accent2);margin-top:8px">Struggling below ${lo}? Drop to <b>${lad[li - 1]}</b> and build back up — no shame.</div>` : ''}
    </div>`;
  }

  /* ---------- XP, levels, badges, confetti ---------- */
  const LEVELS = ['Rookie', 'Starter', 'Grinder', 'Builder', 'Lifter', 'Iron', 'Steel', 'Beast', 'Titan', 'Champion', 'Legend', 'Myth', 'Akhada Master', 'Hanuman', 'Bahubali'];
  function xpOf(ds) {
    const L = S.logs[ds]; if (!L) return 0;
    let x = Object.values(L.meals || {}).filter(Boolean).length * 10 + Math.min(L.water || 0, 16) * 2 + Object.values(L.sets || {}).reduce((a, b) => a + b, 0) * 4;
    x += Object.values(L.yoga || {}).filter(Boolean).length * 15 + Object.values(L.walks || {}).filter(Boolean).length * 10 + Object.values(L.pack || {}).filter(Boolean).length * 3;
    x += (S.mind[ds] || 0) * 2 + ((S.sleep || {})[ds] ? 5 : 0) + (L.perfect ? 50 : 0) + (L.extras || []).length;
    return x;
  }
  const xpTotal = () => Object.keys(S.logs).reduce((a, d) => a + xpOf(d), 0) + Object.keys(S.badges || {}).length * 25;
  const lvlNeed = n => 150 * n * (n + 1) / 2; // total XP needed to reach level n+1
  function levelInfo(xp = xpTotal()) {
    let n = 0; while (xp >= lvlNeed(n + 1) && n < LEVELS.length - 1) n++;
    const a = lvlNeed(n), b = lvlNeed(n + 1);
    return { n, name: LEVELS[n], xp, into: xp - a, span: b - a, pct: Math.min(1, (xp - a) / (b - a)) };
  }
  const BADGES = [
    ['first', '🍽️', 'First bite', 'Log your first meal', s => s.meals >= 1],
    ['perfect', '🌟', 'Perfect day', 'Complete the whole day pack', s => s.perfect >= 1],
    ['streak7', '🔥', 'Week warrior', '7-day meal streak', s => s.streak >= 7],
    ['protein7', '🥚', 'Protein pro', 'Hit your protein 7 days', s => s.proteinDays >= 7],
    ['water7', '💧', 'Hydration hero', 'Full water target 7 days', s => s.waterDays >= 7],
    ['work5', '💪', 'Showing up', '5 workouts done', s => s.workouts >= 5],
    ['work20', '🏋️', 'Iron habit', '20 workouts done', s => s.workouts >= 20],
    ['push10', '🫸', 'Ten clean push-ups', '10 standard push-ups in one set', s => s.push10],
    ['levelup', '📈', 'Level up', 'Move up a progression level', s => s.levelUps >= 1],
    ['yoga7', '🧘', 'Yogi', '7 morning yoga flows', s => s.yoga >= 7],
    ['surya108', '🌞', 'Surya 108', '108 Surya Namaskar rounds', s => s.surya >= 108],
    ['walk20', '🚶', 'Walker', '20 planned walks', s => s.walks >= 20],
    ['mind60', '🕉️', 'Calm mind', '60 mindful minutes', s => s.mind >= 60],
    ['sleep7', '😴', 'Sleep champion', '7 nights of 7 h+', s => s.goodSleep >= 7],
    ['kg1', '⚖️', 'First kilo', 'Gain your first kg', s => s.gained >= 1],
    ['half', '🎯', 'Halfway', 'Half of your goal gained', s => s.prog >= 0.5],
    ['goal', '🏆', 'Goal crushed', 'Reach your goal weight', s => s.prog >= 1],
    ['photo', '📸', 'Say cheese', 'First progress photo', s => s.photos >= 1],
  ];
  function stats() {
    const p = S.profile, t = targetsNow(), g = glassesTarget(), start = Engine.parseDate(p.startDate), now = new Date();
    const n = Math.max(0, Math.min(p.weeks * 7, Engine.daysBetween(start, now)));
    const st = { meals: 0, perfect: 0, streak: 0, proteinDays: 0, waterDays: 0, workouts: 0, yoga: 0, surya: 0, walks: 0, mind: 0, goodSleep: 0, push10: false, levelUps: S.lvlUps || 0, photos: photosLoad().length };
    for (let i = 0; i <= n; i++) {
      const d = Engine.addDays(start, i), ds = Engine.fmtDate(d), L = S.logs[ds]; if (!L) continue;
      st.meals += Object.values(L.meals || {}).filter(Boolean).length; if (L.perfect) st.perfect++;
      if ((L.water || 0) >= g) st.waterDays++;
      if (Object.values(L.sets || {}).reduce((a, b) => a + b, 0) >= 3 && !WORKOUT_WEEK[Engine.weekdayIdx(d)].rest) st.workouts++;
      if ((L.yoga || {}).morning) st.yoga++; st.surya += L.surya || 0; st.walks += Object.values(L.walks || {}).filter(Boolean).length;
      if (Object.keys(L.meals || {}).length && eatenOn(d).p >= t.protein * 0.9) st.proteinDays++;
    }
    for (let i = 0; i < 400; i++) { const L = S.logs[Engine.fmtDate(Engine.addDays(now, -i))]; const md = L && L.meals ? Object.values(L.meals).filter(Boolean).length : 0; if (md >= 5) st.streak++; else if (i > 0) break; }
    st.mind = Object.values(S.mind || {}).reduce((a, b) => a + b, 0);
    st.goodSleep = Object.values(S.sleep || {}).filter(x => x.h >= 7).length;
    const pu = (S.reps || {}).pushup || {}; st.push10 = levelIdx('pushup', phaseOf(now)) >= 2 && Object.values(pu).some(v => v >= 10);
    st.gained = currentWeight() - p.weight; st.prog = st.gained / Math.max(0.1, p.goalWeight - p.weight);
    return st;
  }
  function checkProgress() {
    if (!S.profile) return;
    S.badges = S.badges || {};
    // perfect day
    const L = S.logs[todayStr()];
    if (L && !L.perfect) { const items = packFor(new Date()); if (items.every(x => x.done)) { L.perfect = true; celebrate('🌟 PERFECT DAY! Every item done. +50 XP'); } }
    const st = stats(), fresh = BADGES.filter(([id, , , , test]) => !S.badges[id] && test(st));
    fresh.forEach(([id]) => S.badges[id] = todayStr());
    const lv = levelInfo().n;
    if (S.lastLevel == null) S.lastLevel = lv;
    if (lv > S.lastLevel) { S.lastLevel = lv; celebrate(`⬆️ LEVEL ${lv + 1}: ${LEVELS[lv]}!`); }
    else if (fresh.length) { const b = fresh[0]; celebrate(`${b[1]} Badge unlocked: ${b[2]}`); }
    localStorage.setItem(KEY, JSON.stringify(S));
  }
  function celebrate(msg) { toast(msg); if (S.ui.celebrate && S.ui.motion) confetti(); buzz('done'); }
  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti';
    const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#c6f432';
    const cols = [acc, '#ffb84d', '#5ad1ff', '#ff6b8b', '#a78bfa', '#ffffff'];
    box.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * 0.4}s;animation-duration:${1.4 + Math.random() * 1.2}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
  }
  function pop() { const el = document.querySelector('.tl-item.done:last-of-type .tl-dot'); if (el) { el.classList.add('pop'); } }
  function levelChip() {
    const li = levelInfo();
    return `<button class="lvl" data-act="trophies"><span class="lvl-n">Lv ${li.n + 1}</span><span class="lvl-bar"><i style="width:${li.pct * 100}%"></i></span><span class="small">${li.name}</span></button>`;
  }
  function trophySheet() {
    const li = levelInfo(), st = stats(), B = S.badges || {};
    const sh = openSheet(`<div class="row between"><h2 style="margin:0">🏆 Trophies</h2><button class="icon-btn" data-close>✕</button></div>
      <div class="card hero" style="margin-top:12px"><div class="row between"><div><div class="small muted">Level ${li.n + 1}</div><div class="big">${li.name}</div></div><div style="text-align:right"><div class="big" style="color:var(--accent)">${li.xp.toLocaleString('en-IN')}</div><div class="small muted">total XP</div></div></div>
        <div class="bar" style="height:12px;margin-top:12px"><i style="width:${li.pct * 100}%;background:linear-gradient(90deg,var(--ring1),var(--ring2))"></i></div>
        <div class="small muted" style="margin-top:8px">${li.span - li.into} XP to ${LEVELS[Math.min(LEVELS.length - 1, li.n + 1)]}</div></div>
      <div class="small muted" style="margin:8px 4px 12px">XP: meal 10 · set 4 · yoga flow 15 · walk 10 · glass 2 · mind minute 2 · badge 25 · perfect day 50</div>
      <div class="badges">${BADGES.map(([id, e, n, d]) => `<div class="badge ${B[id] ? 'on' : ''}"><div class="be">${e}</div><b>${n}</b><span>${B[id] ? 'Unlocked ' + B[id].slice(5) : d}</span></div>`).join('')}</div>
      <div class="section-title">This week's report card</div>${reportCard()}`);
    sh.querySelector('[data-close]').onclick = closeSheet;
  }

  /* ---------- weekly report card ---------- */
  function reportCard() {
    const t = targetsNow(), g = glassesTarget(), now = new Date(), start = Engine.parseDate(S.profile.startDate);
    let days = 0, kc = 0, pr = 0, wDone = 0, wPlan = 0, water = 0, yoga = 0, walks = 0, walkPlan = 0;
    const sl = [];
    for (let i = 0; i < 7; i++) {
      const d = Engine.addDays(now, -i); if (d < start) break; days++;
      const ds = Engine.fmtDate(d), L = S.logs[ds] || {}, e = eatenOn(d);
      if (e.kcal >= t.kcal * 0.9) kc++; if (e.p >= t.protein * 0.9) pr++;
      if (!WORKOUT_WEEK[Engine.weekdayIdx(d)].rest) { wPlan++; if (Object.values(L.sets || {}).reduce((a, b) => a + b, 0) >= 3) wDone++; }
      water += Math.min(1, (L.water || 0) / g); if ((L.yoga || {}).morning) yoga++;
      walkPlan += walksFor(d).length; walks += Object.values(L.walks || {}).filter(Boolean).length;
      if ((S.sleep || {})[ds]) sl.push(S.sleep[ds].h);
    }
    if (!days) return '<p class="small muted">Your first report card appears after day 1.</p>';
    const avgSleep = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null;
    const rows = [['🔥', 'Calories', kc / days, `${kc}/${days} days on target`], ['🥚', 'Protein', pr / days, `${pr}/${days} days ≥ ${Math.round(t.protein * 0.9)} g`], ['💪', 'Workouts', wPlan ? wDone / wPlan : 1, `${wDone}/${wPlan} sessions`],
      ['💧', 'Water', water / days, `${Math.round(water / days * 100)}% of target`], ['😴', 'Sleep', avgSleep == null ? null : Math.min(1, avgSleep / 8), avgSleep == null ? 'log your sleep on Today' : `${avgSleep.toFixed(1)} h average`],
      ['🧘', 'Yoga & walks', (yoga + walks) / (days + walkPlan), `${yoga} flows · ${walks}/${walkPlan} walks`]];
    const grade = v => v == null ? '–' : v >= 0.95 ? 'A+' : v >= 0.85 ? 'A' : v >= 0.7 ? 'B' : v >= 0.55 ? 'C' : v >= 0.4 ? 'D' : 'F';
    const scored = rows.filter(r => r[2] != null), avg = scored.reduce((a, r) => a + r[2], 0) / scored.length, worst = scored.slice().sort((a, b) => a[2] - b[2])[0];
    const TIP = { Calories: 'Use the ⚡ catch-up card on Today in the evening — a mass shake closes most gaps.', Protein: 'Add 2 boiled eggs or 50 g soya to one meal a day.', Workouts: 'Set the workout for the same time daily — the alarm is already on.', Water: 'Keep a filled 1 L bottle on your desk and tap glasses as you go.', Sleep: 'Lights off at your bedtime reminder; no phone in bed.', 'Yoga & walks': 'Do the 10-min walk right after lunch — it\'s the easiest win.' };
    return `<div class="card report"><div class="row between"><div><div class="small muted">Last ${days} day${days > 1 ? 's' : ''}</div><div style="font-weight:800;font-size:18px">Overall</div></div><div class="grade g${grade(avg)[0]}">${grade(avg)}</div></div>
      ${rows.map(([e, n, v, d]) => `<div class="rc-row"><span>${e} ${n}</span><span class="small muted">${d}</span><b class="grade sm g${grade(v)[0]}">${grade(v)}</b></div>`).join('')}
      <div class="callout small" style="margin-top:12px">🎯 Focus next week: <b>${worst[1]}</b> — ${TIP[worst[1]]}</div></div>`;
  }

  /* ---------- calorie catch-up ---------- */
  const CATCH = [['Glass of full-cream milk (250 ml)', 155, 8, 12, 9, 0], ['Banana', 105, 1, 27, 0, 1], ['2 tbsp peanut butter', 190, 8, 6, 16, 1], ['Handful of peanuts (30 g)', 170, 8, 5, 15, 1], ['3 dates', 70, 0, 18, 0, 1],
    ['Roti + 1 tsp ghee', 165, 3, 22, 7, 1], ['2 boiled eggs', 144, 13, 1, 10, 1], ['Sattu drink (40 g + jaggery)', 220, 9, 40, 2, 1], ['Bowl of curd with sugar (200 g)', 170, 7, 22, 6, 0],
    ['Mass shake (300 ml milk + banana + PB)', 480, 17, 55, 22, 0], ['Roasted chana (50 g)', 185, 10, 29, 3, 1], ['PB-banana sandwich', 360, 11, 52, 13, 1], ['Almonds (20 g)', 115, 4, 4, 10, 1],
    ['Makhana roasted in ghee (30 g)', 150, 3, 23, 5, 1], ['Milk-powder shake (40 g in water)', 200, 10, 15, 11, 1], ['Besan ladoo', 180, 4, 20, 9, 1]];
  function catchUp(now, eaten, plan, t) {
    const nowM = now.getHours() * 60 + now.getMinutes();
    const expected = plan.meals.filter(m => hm(m.slot.time) <= nowM - 30).reduce((a, m) => a + m.total.kcal, 0);
    const gap = Math.max(expected - eaten.kcal, nowM >= 20 * 60 ? t.kcal - eaten.kcal : 0);
    if (gap < 300 || !Object.keys(log().meals).length && nowM < 12 * 60) return '';
    const pool = CATCH.map((c, i) => ({ c, i })).filter(x => !S.profile.noFridge || x.c[5]);
    const want = Math.min(gap, 900), combos = [];
    for (let a = 0; a < pool.length; a++) for (let b = a; b < pool.length; b++) for (let c = b; c < pool.length; c++) {
      const set = [...new Set([a, b, c])].map(k => pool[k]); const k = set.reduce((s, x) => s + x.c[1], 0), p = set.reduce((s, x) => s + x.c[2], 0);
      combos.push({ set, k, p, score: Math.abs(k - want) / want - p * 0.004 + set.length * 0.03 });
    }
    combos.sort((x, y) => x.score - y.score);
    const picks = []; combos.forEach(cb => { if (picks.length < 3 && !picks.some(pk => pk.set.some(x => cb.set.includes(x)))) picks.push(cb); });
    return `<div class="card catch"><div class="row between"><h3 style="margin:0">⚡ You're ${r0(gap)} kcal behind</h3><span class="pill amber">catch up</span></div>
      <div class="small muted" style="margin-top:4px">${nowM >= 20 * 60 ? 'Close the gap before bed' : 'Behind schedule for this time of day'} — pick one quick fix${S.profile.noFridge ? ' (no-fridge options)' : ''}:</div>
      ${picks.map(pk => `<div class="cu"><div><b>${pk.set.map(x => x.c[0]).join(' + ')}</b><div class="small muted">${r0(pk.k)} kcal · ${r0(pk.p)} g protein</div></div><button class="btn small" data-catch="${pk.set.map(x => x.i).join(',')}">Ate it</button></div>`).join('')}</div>`;
  }

  /* ---------- sleep ---------- */
  function sleepCard(now) {
    const ds = todayStr(), s = (S.sleep || {})[ds];
    if (s) return now.getHours() < 12 ? `<div class="card slim"><div class="row between"><span>😴 Slept <b>${s.h.toFixed(1)} h</b> ${'⭐'.repeat(s.q)}</span><span class="small muted">${s.h >= 7.5 ? 'Great recovery' : s.h >= 6.5 ? 'OK — aim for 8' : 'Short — nap 20 min today'}</span></div></div>` : '';
    if (now.getHours() >= 14) return '';
    return `<div class="card sleep"><h3 style="margin:0 0 8px">😴 How did you sleep?</h3>
      <div class="grid2"><div><label class="f">Went to bed</label><input type="time" id="slB" value="${S.reminders.sleep}"></div><div><label class="f">Woke up</label><input type="time" id="slW" value="${S.reminders.wake}"></div></div>
      <div class="qrow">${['😫', '😕', '😐', '🙂', '😄'].map((e, i) => `<button data-sq="${i + 1}" class="${i === 3 ? 'active' : ''}">${e}</button>`).join('')}</div>
      <button class="btn small" data-act="logSleep" style="margin-top:8px">Save sleep</button></div>`;
  }

  /* ---------- busy / exam mode quick meals ---------- */
  function busyCard(now) {
    if (!busyOn(now)) return '';
    const plan = planFor(now), L = log(), nowM = now.getHours() * 60 + now.getMinutes(), ds = todayStr();
    const rows = plan.meals.filter(m => ['breakfast', 'lunch', 'dinner'].includes(m.slot.id) && !L.meals[m.slot.id] && hm(m.slot.time) >= nowM - 60 && !(m.recipe && Recipes.get(m.recipe) && Recipes.get(m.recipe).time <= 10)).slice(0, 3).map(m => {
      const types = Recipes.slotType[m.slot.id];
      const q = Recipes.all().filter(r => types.includes(r.ty) && r.time <= 10 && Recipes.allowed(r, Engine.dietFor(S.profile, Engine.weekdayIdx(now))) && (!S.profile.noFridge || r.tags.includes('No-fridge')))
        .sort((a, b) => Math.abs(a.mac.kcal - m.total.kcal) - Math.abs(b.mac.kcal - m.total.kcal))[0];
      return q ? `<div class="cu"><div><div class="small muted">${m.slot.label}: instead of ${esc(m.name)}</div><b>${q.e} ${esc(q.name)}</b><div class="small muted">${q.time} min · ${r0(q.mac.kcal)} kcal · ${r0(q.mac.p)} g P</div></div><button class="btn small" data-qswap="${m.slot.id}:${q.id}">Use</button></div>` : '';
    }).join('');
    return `<div class="card busy"><div class="row between"><h3 style="margin:0">📚 Busy mode until ${S.busy.until.slice(5)}</h3><button class="mini" data-act="busyOff">Turn off</button></div>
      <div class="small muted" style="margin:4px 0 8px">15-min workouts, 5-min yoga, box breathing for exam stress, and ≤10-min meals:</div>${rows || '<div class="small muted">All remaining meals are already quick ✓</div>'}</div>`;
  }

  /* ---------- progress photos (kept on the phone only) ---------- */
  const PKEY = 'gainforge_photos';
  function photosLoad() { try { return JSON.parse(localStorage.getItem(PKEY)) || []; } catch (e) { return []; } }
  function photosSave(a) { try { localStorage.setItem(PKEY, JSON.stringify(a)); return true; } catch (e) { toast('Phone storage for photos is full — delete an old one'); return false; } }
  function photoCard() {
    const ph = photosLoad(), first = ph[0], last = ph[ph.length - 1];
    return `<div class="card"><div class="row between"><h3 style="margin:0">📸 Progress photos <small>· weekly</small></h3><label class="btn small">+ Add<input type="file" accept="image/*" capture="environment" id="phIn" hidden></label></div>
      ${ph.length >= 2 ? `<div class="compare" id="cmp"><img src="${last.img}" alt="latest"><div class="cmp-top" id="cmpTop"><img src="${first.img}" alt="first"></div><div class="cmp-line" id="cmpLine"></div>
        <span class="cmp-l">${first.date.slice(5)}</span><span class="cmp-r">${last.date.slice(5)}</span></div><input type="range" min="0" max="100" value="50" id="cmpR" aria-label="compare slider">` : ''}
      ${ph.length ? `<div class="thumbs">${ph.slice().reverse().map((p, i) => `<div class="thumb"><img src="${p.img}" alt="${p.date}"><span>${p.date.slice(5)}</span><button class="x" data-delph="${ph.length - 1 - i}" aria-label="delete">✕</button></div>`).join('')}</div>`
        : '<p class="small muted">Same spot, same light, every Monday: front + side, relaxed and flexed. The scale moves slowly — photos show the change. Photos stay only on this phone.</p>'}</div>`;
  }
  function addPhoto(file) {
    const rd = new FileReader();
    rd.onload = () => { const img = new Image(); img.onload = () => {
      const k = Math.min(1, 720 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = r0(img.width * k); c.height = r0(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const ph = photosLoad(); ph.push({ date: todayStr(), img: c.toDataURL('image/jpeg', 0.72) }); if (photosSave(ph)) { save(); render(); toast('Photo saved 📸'); }
    }; img.src = rd.result; };
    rd.readAsDataURL(file);
  }

  /* ---------- supplements ---------- */
  function suppCard() {
    const s = S.supp || {};
    const row = (k, e, n, d) => `<div class="toggle"><div><div>${e} ${n}</div><div class="small muted">${d}</div></div><button class="switch ${s[k] ? 'on' : ''}" data-supp="${k}" aria-label="${n}"></button></div>`;
    return `<div class="section-title">💊 Supplements (optional)</div><div class="card">
      <p class="small" style="color:var(--text2);margin-top:0">Food comes first — your plan already hits protein without powders. These two are the only ones with strong evidence and worth a student budget:</p>
      ${row('creatine', '💊', 'Creatine monohydrate', '3–5 g daily · ≈₹700 for 250 g (2 months) · +strength, +1 kg water in muscle. Drink extra water. Adds a daily reminder.')}
      ${row('whey', '🥤', 'Whey protein', 'Only if you often miss protein · ≈₹2,200/kg · 1 scoop after training. Adds a post-workout reminder.')}
      <p class="small muted" style="margin-bottom:0">Skip "mass gainers" (mostly sugar, expensive), fat burners and anything promising fast results. Not medical advice — check with a doctor if you have a health condition.</p></div>`;
  }

  /* ---------- batch cooking ---------- */
  function viewBatch() {
    const now = new Date(), t = targetsNow(), days = [0, 1, 2].map(i => Engine.addDays(now, i));
    const need = {}; days.forEach(d => planFor(d).meals.forEach(m => m.items.forEach(it => need[it.id] = (need[it.id] || 0) + it.qty)));
    const nf = S.profile.noFridge, tasks = [];
    const q = id => r0(need[id] || 0);
    if (!nf) {
      if (need.rajma || need.chana) tasks.push(['🫘', `Pressure cook ${[need.rajma && q('rajma') + ' g rajma', need.chana && q('chana') + ' g chana'].filter(Boolean).join(' + ')}`, 'Soak the night before. Cook once, split into 3 boxes. Fridge: 3 days.']);
      if (need.dal) tasks.push(['🍲', `Cook ${q('dal')} g dal in one go`, '3 whistles. Fridge: 2–3 days. Re-temper (tadka) each time you heat it.']);
      if (need.rice) tasks.push(['🍚', `Cook ${q('rice')} g rice`, 'Cool it fast (spread on a plate), then box it. Fridge: 2 days. Reheat until steaming.']);
      if (need.egg) tasks.push(['🥚', `Boil ${q('egg')} eggs`, '9 minutes, cool in cold water, keep unpeeled. Fridge: 5 days.']);
      if (need.chicken) tasks.push(['🍗', `Marinate ${q('chicken')} g chicken in 3 portions`, 'Curd + masala in 3 boxes. Fridge: 2 days, or freeze the 3rd box.']);
      if (need.atta) tasks.push(['🫓', `Knead ${q('atta')} g atta`, 'Wrap the dough in a damp cloth in a box. Fridge: 2 days.']);
    }
    if (need.soya) tasks.push(['🟤', `Keep ${q('soya')} g soya chunks ready`, 'Dry chunks keep for months — soak 10 min in hot water only when cooking.']);
    if (need.peanuts) tasks.push(['🥜', `Dry-roast ${Math.max(q('peanuts'), 250)} g peanuts`, 'Roast 8 min on low heat, cool, store in a jar. Keeps 3–4 weeks without a fridge.']);
    if (need.potato || need.sweetpot) tasks.push(['🍠', 'Potatoes & sweet potatoes', nf ? 'Store in a dark, airy basket — no fridge needed (1–2 weeks). Cook fresh each meal.' : 'Boil a batch: fridge 3 days, quick for chaat and parathas.']);
    const jar = Recipes.all().filter(r => r.tags.includes('No-fridge') && (r.ty === 'sweet' || r.name.startsWith('Trail')) && Recipes.allowed(r, S.profile.diet)).slice(0, 6);
    return `<div class="card hero"><div class="muted small">Next 3 days · ${days.map(d => DAYS[Engine.weekdayIdx(d)]).join(', ')}</div>
      <div class="big" style="font-size:22px">🍲 ${nf ? 'No-fridge batch prep' : 'Batch-cook in 60 minutes'}</div>
      <p class="small" style="color:var(--text2);margin-bottom:0">${nf ? 'Without a fridge, cooked food must be eaten within ~4 hours. So batch only what keeps dry — and cook meals fresh (khichdi, dal-rice and sabzi take 20 min).' : 'Cook on Sunday and Wednesday evenings. Everything else takes 10 minutes on the day.'}</p></div>
    ${tasks.map(([e, h, d]) => `<div class="card slim"><div style="font-weight:700">${e} ${h}</div><div class="small muted" style="margin-top:4px">${d}</div></div>`).join('')}
    <div class="section-title">🫙 Make-ahead jar snacks (keep 1–3 weeks, no fridge)</div>
    ${jar.map(recipeCard).join('')}
    ${nf ? `<div class="callout amber small">🧊 <b>No-fridge rules:</b> buy milk/curd/bread in small packs daily · boil milk right away and again at night · buy chicken/paneer on the day and cook within 2 h · eggs keep 7–10 days on a cool shelf · use milk powder for shakes.</div>` : ''}`;
  }

  /* ---------- auto backup / export / restore ---------- */
  const FS = () => window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.Filesystem;
  async function autoBackup() {
    const fs = FS(); if (!fs || !S.profile) return;
    const ds = todayStr(); if (S.lastBackup === ds) return;
    try {
      await fs.writeFile({ path: `backups/gainforge-${ds}.json`, data: JSON.stringify(S), directory: 'DATA', encoding: 'utf8', recursive: true });
      const ls = await fs.readdir({ path: 'backups', directory: 'DATA' });
      const files = (ls.files || []).map(f => f.name || f).filter(n => /^gainforge-.*\.json$/.test(n)).sort();
      for (const old of files.slice(0, Math.max(0, files.length - 7))) await fs.deleteFile({ path: `backups/${old}`, directory: 'DATA' }).catch(() => {});
      S.lastBackup = ds; localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) { console.warn('backup', e); }
  }
  async function exportBackup() {
    const fs = FS(), txt = JSON.stringify(S), name = `GainForge-backup-${todayStr()}.json`;
    if (fs) {
      try {
        const w = await fs.writeFile({ path: name, data: txt, directory: 'CACHE', encoding: 'utf8' });
        await Capacitor.Plugins.Share.share({ title: 'GainForge backup', text: 'GainForge backup — save it to Google Drive', files: [w.uri], dialogTitle: 'Save backup to…' });
        return;
      } catch (e) { if (String(e && e.message).match(/cancel/i)) return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name; a.click();
  }
  function restoreFrom(txt) {
    try { const d = JSON.parse(txt); if (!d.profile) throw 0; S = { ...defaults(), ...d, ui: { ...defaults().ui, ...(d.ui || {}) }, reminders: { ...defaults().reminders, ...(d.reminders || {}) } }; save(); closeSheet(); applyTheme(); render(); reschedule(); toast('Restored ✓'); }
    catch (e) { toast('That file is not a GainForge backup'); }
  }

  /* ---------- home-screen widget + phone alarms (native bridge) ---------- */
  const WB = () => window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.GainWidget;
  function widgetSync() {
    const wb = WB(); if (!wb || !S.profile) return;
    clearTimeout(widgetSync.t);
    widgetSync.t = setTimeout(() => {
      const now = new Date(), t = targetsNow(), e = eatenOn(now), L = log(), items = packFor(now), nowM = now.getHours() * 60 + now.getMinutes();
      const next = items.find(x => !x.done && hm(x.time) >= nowM - 30) || items.find(x => !x.done);
      wb.update({ kcal: r0(e.kcal), kcalT: t.kcal, p: r0(e.p), pT: t.protein, water: L.water || 0, glasses: glassesTarget(), next: next ? `${next.time} ${next.e} ${next.title}` : 'All done today 🎉', level: `Lv ${levelInfo().n + 1}`, date: todayStr() }).catch(() => {});
    }, 300);
  }
  async function widgetPull() {
    const wb = WB(); if (!wb) return;
    try { const r = await wb.consume(); if (r && r.water > 0 && r.date === todayStr()) { const L = log(); L.water = Math.min(30, (L.water || 0) + r.water); save(); render(); toast(`+${r.water} glass from the widget 💧`); } } catch (e) {}
  }
  /* ---------- alarms the app manages itself (native AlarmManager, see GainAlarms.java) ----------
     Built from the weekly schedule for the next 14 days and re-synced whenever anything changes or the
     app opens, so a changed time simply replaces the old alarm. No Clock-app alarms, no duplicates. */
  const atOn = (date, hhmm) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(date); d.setHours(h, m, 0, 0); return d; };
  function alarmPlan(days = 14) {
    const A = S.alarm, out = [], now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let i = 0; i < days; i++) {
      const date = Engine.addDays(start, i), c = dayCfg(date), w = wk(date), fl = FLOWS[MORNING_FLOW[c.di]];
      if (A.wake) out.push({ id: 1000 + i * 4, kind: 'wake', at: atOn(date, c.wake), title: '☀️ Good morning — time to rise',
        body: `Glass of water, then ${busyOn(date) ? '5-min Surya Namaskar' : fl.name} (${busyOn(date) ? 5 : flowMinutes(MORNING_FLOW[c.di], phaseOf(date))} min). Breakfast at ${c.meals.breakfast}.` });
      if (A.workout && c.workout && !w.rest) out.push({ id: 1001 + i * 4, kind: 'workout', at: atOn(date, c.workout), title: `💪 Workout: ${w.title}`,
        body: `${w.focus} · ${w.list.length} exercises. Pre-workout snack was at ${c.meals.pre}; shake at ${c.meals.shake}.` });
      if (A.bed) { const bt = tstr(hm(c.sleep) - 30); out.push({ id: 1002 + i * 4, kind: 'bed', at: hm(c.sleep) - 30 < hm(c.wake) ? atOn(Engine.addDays(date, 1), bt) : atOn(date, bt), title: '🌙 Wind down — lights off in 30 min',
        body: `Phone away soon. Bed at ${c.sleep} → ${((hm(dayCfg(Engine.addDays(date, 1)).wake) - hm(c.sleep) + 1440) % 1440 / 60).toFixed(1)} h of sleep before tomorrow's ${dayCfg(Engine.addDays(date, 1)).wake} alarm.` }); }
    }
    return out.filter(a => a.at > now);
  }
  async function syncAlarms(force) {
    const wb = WB(); if (!wb || !wb.scheduleAlarms) return null;
    const list = alarmPlan(), key = JSON.stringify([S.alarm.snooze, list.map(a => [a.id, +a.at, a.title, a.body])]);
    if (!force && key === syncAlarms.key) return null;
    try {
      const r = await wb.scheduleAlarms({ alarms: list.map(a => ({ id: a.id, at: +a.at, title: a.title, body: a.body })), snooze: S.alarm.snooze });
      syncAlarms.key = key; S.alarmSync = new Date().toISOString().slice(0, 16).replace('T', ' '); localStorage.setItem(KEY, JSON.stringify(S));
      return r;
    } catch (e) { console.warn('alarms', e); return null; }
  }
  // v1 put two repeating alarms in the Clock app. Android won't let apps delete those, so ask once.
  function migrateClockAlarms() {
    if (!S.alarms || S.alarmsMigrated || !WB()) return;
    S.alarmsMigrated = true; localStorage.setItem(KEY, JSON.stringify(S));
    alert(`GainForge now rings its own alarms ⏰\n\nThey follow your weekly schedule and update themselves when times change.\n\nOne last step: delete the 2 old "GainForge" alarms in your Clock app (wake-up ${S.alarms.wake || ''} and workout ${S.alarms.workout || ''}) so they don't ring twice. The Clock app opens next.`);
    WB().showAlarms().catch(() => {});
  }

  /* ---------- barcode scan for packaged food ---------- */
  async function scanBarcode() {
    const bs = window.Capacitor && Capacitor.Plugins.BarcodeScanner;
    let code = null;
    if (bs && Capacitor.isNativePlatform()) {
      try {
        const av = await bs.isGoogleBarcodeScannerModuleAvailable().catch(() => ({ available: true }));
        if (!av.available) { toast('Downloading the scanner (one time)…'); await bs.installGoogleBarcodeScannerModule(); }
        const r = await bs.scan({ formats: ['EAN_13', 'EAN_8', 'UPC_A', 'UPC_E'] }); code = r.barcodes && r.barcodes[0] && r.barcodes[0].rawValue;
      } catch (e) { if (!String(e && e.message).match(/cancel/i)) toast('Scanner unavailable — type the barcode number instead'); }
    }
    if (!code) code = prompt('Barcode number (under the stripes on the pack):');
    return code && code.replace(/\D/g, '');
  }
  async function byBarcode(code) {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 12000);
    try {
      const j = await (await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_size,serving_quantity`, { signal: ctl.signal })).json();
      return j.status === 1 && j.product ? offItem(j.product) : null;
    } finally { clearTimeout(to); }
  }

  /* ================= SETTINGS ================= */
  let setPage = 'home';
  const ACCENTS = [['lime', '#c6f432', 'Lime'], ['ocean', '#5cb4ff', 'Ocean'], ['violet', '#a78bfa', 'Violet'], ['amber', '#fbbf24', 'Amber'], ['rose', '#fb7185', 'Rose'], ['teal', '#2dd4bf', 'Teal']];
  const TABNAMES = { today: 'Today', meals: 'Plan', recipes: 'Recipes', train: 'Train', shop: 'Shop', progress: 'Stats' };
  function settings(page = 'home') {
    setPage = page;
    const r = S.reminders, u = S.ui, P = S.profile, t = targetsNow();
    const tg = (k, l, d) => `<div class="toggle"><div><div>${l}</div><div class="small muted">${d}</div></div><button class="switch ${r[k] ? 'on' : ''}" data-rk="${k}" aria-label="${l}"></button></div>`;
    const uit = (k, l, d, on) => `<div class="toggle"><div><div>${l}</div><div class="small muted">${d}</div></div><button class="switch ${on ? 'on' : ''}" data-uit="${k}" aria-label="${l}"></button></div>`;
    const life = (k, l, d, on) => `<div class="toggle"><div><div>${l}</div><div class="small muted">${d}</div></div><button class="switch ${on ? 'on' : ''}" data-life="${k}" aria-label="${l}"></button></div>`;
    const opts = (key, list, cur) => `<div class="opt-row">${list.map(([v, l, ic]) => `<button class="opt ${String(cur) === String(v) ? 'active' : ''}" data-ui="${key}" data-v="${v}">${ic ? IC(ic) : ''}${l}</button>`).join('')}</div>`;
    const block = (title, inner, pad = true) => `<div class="set-group-title">${title}</div><div class="set-group ${pad ? 'set-pad' : ''} set-body">${inner}</div>`;
    const row = (pg, icon, color, title, sub, val = '') => `<button class="set-row" data-spage="${pg}"><span class="set-ic" style="background:${color}">${IC(icon)}</span><span class="lbl"><b>${title}</b><span>${sub}</span></span>${val ? `<span class="val">${val}</span>` : ''}${IC('chevron-right')}</button>`;
    const TITLES = { home: 'Settings', appearance: 'Appearance', display: 'Text & layout', motion: 'Motion & feedback', lifestyle: 'Lifestyle', reminders: 'Reminders', week: 'Weekly schedule', alarms: 'Alarms', general: 'General', data: 'Backup & data', about: 'About' };
    const head = `<div class="sheet-head">${page === 'home' ? '' : `<button class="icon-btn" data-sback aria-label="Back">${IC('chevron-left')}</button>`}<h2>${TITLES[page]}</h2><button class="icon-btn" data-close aria-label="Close">${IC('x')}</button></div>`;
    const themeName = { system: 'System', dark: 'Dark', light: 'Light' }[S.theme];
    const accName = (ACCENTS.find(a => a[0] === u.accent) || ACCENTS[0])[2];
    const on = [r.meals, r.workout, r.water, r.mind, r.prep, r.shopping, r.weighin, r.pack].filter(Boolean).length;
    let body = '';

    if (page === 'home') body = `
      <button class="set-profile" data-spage="profile"><span class="avatar">${esc((P.name || 'G')[0].toUpperCase())}</span>
        <span style="flex:1;min-width:0"><b style="font-size:17px">${esc(P.name)}</b><span class="small muted" style="display:block;margin-top:4px">${P.weight} → ${P.goalWeight} kg · ${P.weeks} weeks · ${t.kcal.toLocaleString('en-IN')} kcal/day</span></span>${IC('chevron-right')}</button>
      <div class="set-group-title">Personalise</div>
      <div class="set-group">
        ${row('appearance', 'palette', '#6366f1', 'Appearance', 'Theme, accent colour, icons', `${themeName} · ${accName}`)}
        ${row('display', 'type', '#0ea5e9', 'Text & layout', 'Text size and spacing', { s: 'Small', m: 'Default', l: 'Large', xl: 'Extra large' }[u.text])}
        ${row('motion', 'sparkles', '#a855f7', 'Motion & feedback', 'Animations, celebrations, vibration, voice')}
      </div>
      <div class="set-group-title">Your plan</div>
      <div class="set-group">
        ${row('week', 'calendar', '#0ea5e9', 'Weekly schedule', 'Wake, meals, workout and sleep for each day', (S.week || []).some(Boolean) ? 'Custom' : 'Smart')}
        ${row('lifestyle', 'leaf', '#22c55e', 'Lifestyle', 'No fridge, budget, exam week', [P.noFridge && 'No fridge', P.budget && 'Budget', busyOn() && 'Busy'].filter(Boolean).join(' · ') || 'Standard')}
        ${row('reminders', 'bell', '#f59e0b', 'Reminders', 'Meals, water, workout, yoga, sleep', r.enabled ? `${on} on` : 'Off')}
        ${row('alarms', 'alarm-clock', '#ef4444', 'Alarms', 'Ring by themselves, follow your schedule', [S.alarm.wake && 'Wake', S.alarm.workout && 'Workout', S.alarm.bed && 'Bed'].filter(Boolean).join(' · ') || 'Off')}
        ${row('general', 'settings-2', '#64748b', 'General', 'Start screen, calorie adjustment', TABNAMES[u.start])}
      </div>
      <div class="set-group-title">Data</div>
      <div class="set-group">
        ${row('data', 'database', '#14b8a6', 'Backup & data', S.lastBackup ? `Last auto-backup ${S.lastBackup}` : 'Export, restore, reset')}
        ${row('about', 'info', '#78716c', 'About GainForge', `Version ${VERSION}`)}
      </div>`;

    if (page === 'appearance') body = `
      ${block('Theme', opts('theme', [['system', 'System', 'smartphone'], ['light', 'Light', 'sun'], ['dark', 'Dark', 'moon']], S.theme))}
      ${block('Accent colour', `<div class="swatches">${ACCENTS.map(([k, c, n]) => `<button class="swatch ${u.accent === k ? 'active' : ''}" data-ui="accent" data-v="${k}" aria-label="${n}"><i style="background:${c};color:#0b0d10">${IC('check')}</i></button>`).join('')}</div><div class="small muted" style="margin-top:12px">Buttons, rings, progress bars and highlights use this colour. It is tuned separately for light and dark.</div>`)}
      ${block('Dark mode style', opts('black', [['false', 'Graphite'], ['true', 'Pure black']], u.black) + '<div class="small muted" style="margin-top:12px">Pure black saves battery on AMOLED screens.</div>')}
      ${block('Icons', opts('icons', [['color', 'Colourful', 'palette'], ['mono', 'Accent only', 'circle']], u.icons))}`;

    if (page === 'display') body = `
      ${block('Text size', opts('text', [['s', 'Small'], ['m', 'Default'], ['l', 'Large'], ['xl', 'XL']], u.text) + '<div class="small muted" style="margin-top:12px">Scales every screen evenly, icons and spacing included.</div>')}
      ${block('Density', opts('density', [['comfy', 'Comfortable', 'rows-3'], ['compact', 'Compact', 'layout-list']], u.density) + '<div class="small muted" style="margin-top:12px">Compact fits more on screen with tighter cards.</div>')}`;

    if (page === 'motion') body = block('Feedback', `
      ${uit('motion', 'Animations', 'Page transitions, pulsing timeline, ring fills', u.motion)}
      ${uit('celebrate', 'Celebrations', 'Confetti for badges, level-ups and perfect days', u.celebrate)}
      ${uit('haptics', 'Haptic feedback', 'A light tap when you tick meals, sets, water and tabs', u.haptics)}
      ${life('voice', 'Voice guidance', 'Spoken cues in yoga and meditation', S.voice)}`, false);

    if (page === 'lifestyle') body = block('Modes', `
      ${life('noFridge', '🧊 No fridge', 'Daily small-pack shopping, no-fridge recipes and snacks', P.noFridge)}
      ${life('budget', '💰 Budget mode', 'Eggs + soya instead of most chicken (same protein, cheaper)', P.budget)}
      ${life('busy', '📚 Exam / busy week', '7 days of 15-min workouts, 5-min yoga, ≤10-min meals', busyOn())}`, false);

    if (page === 'reminders') body = `
      ${Notify.isNative() ? '' : '<div class="callout amber small">In the browser, reminders only work while the app is open.</div>'}
      ${block('Notifications', `${tg('enabled', 'All reminders', 'Master switch')}${tg('meals', 'Meal reminders', 'At each meal time with exact quantities')}${tg('workout', 'Workout reminder', "Today's session")}${tg('pack', 'Day-pack reminders', 'Morning yoga, walks, Vajrasana, supplements, lights-off')}${tg('mind', 'Wind-down meditation', 'Bedtime breathing reminder')}${tg('prep', 'Tomorrow planning', 'Soaking, defrosting, fresh items to buy')}${tg('shopping', 'Weekly grocery reminder', 'Full list + budget')}${tg('weighin', 'Monday weigh-in', '07:30')}`, false)}
      ${block('Water', `${tg('water', 'Smart water reminders', 'Skipped automatically when you are on track')}<div class="grid3" style="padding:0 16px 16px"><div><label class="f">Every</label><select id="s_we">${[60, 90, 120].map(v => `<option value="${v}" ${r.waterEvery == v ? 'selected' : ''}>${v / 60} h</option>`).join('')}</select></div><div><label class="f">Wake up</label><input type="time" id="s_wk" value="${r.wake}"></div><div><label class="f">Sleep</label><input type="time" id="s_sl" value="${r.sleep}"></div></div>`, false)}
      ${block('Base times', `<div class="small muted">These feed the <b>Weekly schedule</b>, where each day can differ.</div><div class="grid2">
        <div><label class="f">Base workout</label><input type="time" id="s_wt" value="${r.workoutTime}"></div>
        <div><label class="f">Tomorrow-plan</label><input type="time" id="s_pt" value="${r.prepTime}"></div>
        <div><label class="f">Wind-down</label><input type="time" id="s_mt" value="${r.mindTime}"></div>
        <div><label class="f">Grocery day</label><select id="s_sd">${DAYS_FULL.map((d, i) => `<option value="${i}" ${r.shopDay == i ? 'selected' : ''}>${d}</option>`).join('')}</select></div></div>`)}
      <button class="btn" data-sv>Save reminders</button>
      <div style="height:8px"></div>
      <button class="btn ghost" data-test>Send a test notification</button>`;

    if (page === 'week') {
      const td = Engine.weekdayIdx(new Date());
      body = `<div class="callout small">✨ <b>Smart schedule:</b> college days use your base times, weekends let you sleep in an hour, and meals, walks, yoga, reminders and alarms all follow each day automatically. Change any day below — everything else re-plans itself.</div>
      ${DAYS_FULL.map((d, i) => { const c = dayCfg(i), w = WORKOUT_WEEK[i]; return `<div class="set-group set-pad wk-day" data-wkday="${i}">
        <div class="row between"><div><b>${d}</b>${i === td ? ' <span class="pill green">Today</span>' : ''}<div class="small muted">${c.train ? '💪 ' + w.title : '🚶 Rest day · walk + yoga'}</div></div>${c.custom ? `<button class="mini" data-wkreset="${i}">Smart</button>` : '<span class="pill">auto</span>'}</div>
        <div class="grid3" style="margin-top:4px"><div><label class="f">Wake up</label><input type="time" data-wk="wake" value="${c.wake}"></div><div><label class="f">Workout</label><input type="time" data-wk="workout" value="${c.workout || ''}" ${c.train ? '' : 'disabled placeholder="rest"'}></div><div><label class="f">Sleep</label><input type="time" data-wk="sleep" value="${c.sleep}"></div></div>
        <div class="small muted wk-meals" style="margin-top:12px">🍽️ ${Object.entries(c.meals).map(([k, v]) => `${SLOTS.find(s => s.id === k).label.split(' ')[0]} ${v}`).join(' · ')}</div>
      </div>`; }).join('')}
      <div class="grid2"><button class="btn ghost" data-wkcopy>Copy Monday to Tue–Fri</button><button class="btn ghost" data-wkall>Reset all to smart</button></div>`;
    }

    if (page === 'alarms') {
      const A = S.alarm, nx = alarmPlan(7);
      body = `
      ${block('Alarms that ring', `${['wake', 'workout', 'bed'].map(k => `<div class="toggle"><div><div>${{ wake: '☀️ Wake-up', workout: '💪 Workout', bed: '🌙 Wind-down (30 min before bed)' }[k]}</div><div class="small muted">${{ wake: 'Every day at that day\'s wake time', workout: 'Training days only, at that day\'s workout time', bed: 'A gentle nudge to put the phone away' }[k]}</div></div><button class="switch ${A[k] ? 'on' : ''}" data-alk="${k}" aria-label="${k}"></button></div>`).join('')}`, false)}
      ${block('Snooze', opts('snooze', [[5, '5 min'], [10, '10 min'], [15, '15 min']], A.snooze))}
      ${block('Next 7 days', nx.length ? nx.slice(0, 12).map(a => `<div class="kv"><span>${a.title.split(' — ')[0].replace(/:.*/, '')}</span><b>${DAYS[Engine.weekdayIdx(a.at)]} ${String(a.at.getHours()).padStart(2, '0')}:${String(a.at.getMinutes()).padStart(2, '0')}</b></div>`).join('') : '<p class="small muted" style="margin:0">No alarms on — turn one on above.</p>')}
      <div id="alStat"></div>
      <p class="small muted" style="margin:0 4px 16px">GainForge keeps these alarms itself: they ring on the alarm volume (even on silent), show a full-screen Snooze / Dismiss screen, come back after a restart, and update on their own when your schedule changes.${S.alarmSync ? ` Last synced ${S.alarmSync}.` : ''}</p>
      ${Notify.isNative() ? '<button class="btn ghost" data-testalarm>⏰ Ring a test alarm in 5 seconds</button>' : '<div class="callout amber small">Alarms ring in the Android app only.</div>'}`;
    }

    if (page === 'general') body = `
      ${block('Open the app on', opts('start', Object.entries(TABNAMES), u.start))}
      ${block('Your plan', `<button class="btn ghost" data-prof>Edit profile & goal</button>${S.kcalAdjust ? `<div style="height:8px"></div><button class="btn ghost" data-adj>Reset calorie adjustment (${S.kcalAdjust > 0 ? '+' : ''}${S.kcalAdjust} kcal)</button>` : ''}`)}`;

    if (page === 'data') body = `
      ${block('Backups', `<div class="small muted" style="margin-bottom:12px">${S.lastBackup ? `Auto-backup on this phone runs daily (keeps 7). Last: ${S.lastBackup}.` : 'Auto-backup runs daily in the app.'} Use Export to keep a copy in Google Drive.</div>
        <div class="grid2"><button class="btn ghost" data-expf>📤 Export file</button><label class="btn ghost">📥 Restore file<input type="file" accept=".json,application/json" id="impF" hidden></label></div>
        <div style="height:8px"></div>
        <div class="grid2"><button class="btn ghost" data-exp>📋 Copy as text</button><button class="btn ghost" data-imp>📋 Paste text</button></div>`)}
      ${block('Danger zone', `<div class="small muted" style="margin-bottom:12px">Deletes your profile, logs, weights and photos from this phone.</div><button class="btn danger" data-reset>Reset all data</button>`)}`;

    if (page === 'about') body = `
      <div style="text-align:center;margin:8px 0 20px"><div class="logo about-logo">${IC('dumbbell')}</div><h2>Gain<span style="color:var(--accent)">Forge</span></h2><div class="small muted">Version ${VERSION} · ${Recipes.count().toLocaleString('en-IN')} recipes · ${Object.keys(YOGA).length} yoga poses</div></div>
      ${block('Credits', `<div class="kv"><span>Icons</span><b>Lucide · ISC licence</b></div><div class="kv"><span>Food lookups</span><b>Open Food Facts</b></div><div class="kv"><span>Barcode</span><b>Google ML Kit</b></div>`)}
      <button class="btn ghost" data-repo>View the code on GitHub</button>
      <p class="small muted" style="text-align:center;margin-top:16px">General fitness guidance for a healthy young adult, not medical advice.</p>`;

    const sh = openSheet(head + body);
    const q = s => sh.querySelector(s);
    q('[data-close]').onclick = closeSheet;
    if (q('[data-sback]')) q('[data-sback]').onclick = () => settings('home');
    sh.querySelectorAll('[data-spage]').forEach(b => b.onclick = () => { buzz(); b.dataset.spage === 'profile' ? onboarding(true) : settings(b.dataset.spage); });
    sh.querySelectorAll('[data-ui]').forEach(b => b.onclick = () => {
      const k = b.dataset.ui, raw = b.dataset.v, v = raw === 'true' ? true : raw === 'false' ? false : raw;
      if (k === 'theme') S.theme = v; else if (k === 'snooze') { S.alarm.snooze = +v; reschedule(); } else S.ui[k] = v;
      sh.querySelectorAll(`[data-ui="${k}"]`).forEach(x => x.classList.toggle('active', x === b));
      buzz(); save(); applyTheme(); render();
    });
    sh.querySelectorAll('[data-uit]').forEach(b => b.onclick = () => { const k = b.dataset.uit; S.ui[k] = !S.ui[k]; b.classList.toggle('on', S.ui[k]); buzz(); save(); applyTheme(); });
    sh.querySelectorAll('[data-rk]').forEach(b => b.onclick = () => { r[b.dataset.rk] = !r[b.dataset.rk]; b.classList.toggle('on', r[b.dataset.rk]); buzz(); });
    sh.querySelectorAll('[data-life]').forEach(b => b.onclick = () => {
      const k = b.dataset.life;
      if (k === 'voice') S.voice = !S.voice;
      else if (k === 'busy') S.busy = busyOn() ? null : { until: Engine.fmtDate(Engine.addDays(new Date(), 6)) };
      else S.profile[k] = !S.profile[k];
      b.classList.toggle('on', k === 'voice' ? S.voice : k === 'busy' ? busyOn() : !!S.profile[k]);
      buzz(); save(); render(); if (k !== 'voice') reschedule();
      toast({ noFridge: S.profile.noFridge ? 'No-fridge mode on 🧊' : 'No-fridge mode off', budget: S.profile.budget ? 'Budget mode on 💰' : 'Budget mode off', busy: busyOn() ? 'Busy mode for 7 days 📚 — good luck!' : 'Busy mode off', voice: S.voice ? 'Voice on' : 'Voice off' }[k]);
    });
    if (q('[data-sv]')) q('[data-sv]').onclick = async () => {
      r.workoutTime = q('#s_wt').value || '18:00'; r.prepTime = q('#s_pt').value || '21:30'; r.shopDay = +q('#s_sd').value;
      r.waterEvery = +q('#s_we').value; r.wake = q('#s_wk').value || '07:00'; r.sleep = q('#s_sl').value || '23:00'; r.mindTime = q('#s_mt').value || '22:30';
      save(); if (r.enabled) await Notify.requestPermission().catch(() => {});
      const n = await Notify.scheduleAll(S).catch(() => 0);
      settings('home'); render(); toast(r.enabled ? `${n} reminders scheduled 🔔` : 'Reminders off');
    };
    if (q('[data-test]')) q('[data-test]').onclick = async () => { const ok = await Notify.requestPermission().catch(() => false); if (!ok) return toast('Notifications are blocked — allow them in phone settings'); await Notify.test(); toast('Test sent — arrives in ~3 s'); };
    if (q('[data-prof]')) q('[data-prof]').onclick = () => onboarding(true);
    if (q('[data-adj]')) q('[data-adj]').onclick = () => { S.kcalAdjust = 0; save(); settings('general'); render(); reschedule(); toast('Calorie adjustment reset'); };
    // weekly schedule editor: every change re-plans meals, reminders and alarms straight away
    const replan = () => { clearTimeout(replan.t); replan.t = setTimeout(() => { save(); render(); reschedule(); }, 400); };
    sh.querySelectorAll('[data-wkday] input[data-wk]').forEach(inp => inp.onchange = () => {
      const card = inp.closest('[data-wkday]'), i = +card.dataset.wkday, k = inp.dataset.wk;
      S.week = S.week || []; S.week[i] = { ...(S.week[i] || {}), [k]: inp.value || undefined };
      const c = dayCfg(i);
      card.querySelector('.wk-meals').innerHTML = '🍽️ ' + Object.entries(c.meals).map(([m, v]) => `${SLOTS.find(s => s.id === m).label.split(' ')[0]} ${v}`).join(' · ');
      if (k === 'workout' && c.workout !== inp.value) { inp.value = c.workout; S.week[i].workout = c.workout; toast(`Workout moved to ${c.workout} — it needs 2½ h after lunch and 3 h before bed`); }
      buzz(); replan();
    });
    sh.querySelectorAll('[data-wkreset]').forEach(b => b.onclick = () => { S.week[+b.dataset.wkreset] = null; save(); settings('week'); replan(); toast('Back to the smart schedule'); });
    if (q('[data-wkall]')) q('[data-wkall]').onclick = () => { S.week = []; save(); settings('week'); replan(); toast('Smart schedule for every day ✨'); };
    if (q('[data-wkcopy]')) q('[data-wkcopy]').onclick = () => { const m = dayCfg(0); S.week = S.week || []; for (let i = 1; i <= 4; i++) S.week[i] = { wake: m.wake, sleep: m.sleep, workout: WORKOUT_WEEK[i].rest ? undefined : m.workout }; save(); settings('week'); replan(); toast('Monday copied to Tue–Fri'); };
    // alarms
    sh.querySelectorAll('[data-alk]').forEach(b => b.onclick = () => { const k = b.dataset.alk; S.alarm[k] = !S.alarm[k]; b.classList.toggle('on', S.alarm[k]); buzz(); save(); reschedule(); });
    if (page === 'alarms') {
      const wb = WB();
      if (wb && wb.alarmStatus) wb.alarmStatus().then(st => {
        const miss = [!st.exact && ['exact', 'Allow GainForge to set exact alarms, or they may ring a few minutes late.'], !st.fullScreen && ['fullScreen', 'Allow full-screen alarms so the ring screen shows over the lock screen.'], !st.notifications && ['notif', 'Notifications are off for GainForge, so alarms can\'t ring.']].filter(Boolean);
        const el = q('#alStat'); if (!el || !miss.length) return;
        el.innerHTML = miss.map(([w, t]) => `<div class="callout amber small" style="margin-bottom:8px">⚠️ ${t} ${w === 'notif' ? '' : `<button class="linkbtn" data-alperm="${w}">Allow →</button>`}</div>`).join('');
        el.querySelectorAll('[data-alperm]').forEach(b => b.onclick = () => wb.openAlarmSettings({ which: b.dataset.alperm }));
      }).catch(() => {});
    }
    if (q('[data-testalarm]')) q('[data-testalarm]').onclick = async () => { const wb = WB(); if (!wb || !wb.testAlarm) return toast('Update the app to test alarms'); await wb.testAlarm({ sec: 5 }); toast('Test alarm rings in 5 seconds ⏰ — you can lock the phone'); };
    if (q('[data-repo]')) q('[data-repo]').onclick = () => openLink('https://github.com/vrbalbudhe/GainForge');
    if (q('[data-expf]')) q('[data-expf]').onclick = exportBackup;
    if (q('#impF')) q('#impF').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => restoreFrom(rd.result); rd.readAsText(f); };
    if (q('[data-exp]')) q('[data-exp]').onclick = async () => { const txt = JSON.stringify(S); try { await navigator.clipboard.writeText(txt); toast('Backup copied — paste it into notes / WhatsApp to yourself'); } catch (e) { prompt('Copy this backup text:', txt); } };
    if (q('[data-imp]')) q('[data-imp]').onclick = () => {
      const txt = prompt('Paste your backup text:'); if (!txt) return;
      try { const d = JSON.parse(txt); if (!d.profile) throw 0; S = { ...defaults(), ...d, ui: { ...defaults().ui, ...(d.ui || {}) }, reminders: { ...defaults().reminders, ...(d.reminders || {}) } }; save(); closeSheet(); applyTheme(); render(); reschedule(); toast('Restored ✓'); } catch (e) { toast('That backup text is not valid'); }
    };
    if (q('[data-reset]')) q('[data-reset]').onclick = () => { if (confirm('Delete all progress and start over? This cannot be undone.')) { localStorage.removeItem(KEY); S = defaults(); closeSheet(); Notify.scheduleAll(S).catch(() => {}); render(); } };
  }

  /* ================= RENDER & EVENTS ================= */
  function render() {
    applyTheme();
    if (!S.profile) { $('.tabbar').style.display = 'none'; $('#topSub').textContent = 'Personal muscle-gain coach'; return onboarding(); }
    $('.tabbar').style.display = '';
    const pd = Engine.programDay(S.profile, new Date());
    $('#topSub').textContent = `${S.profile.name} · ${targetsNow().kcal} kcal/day${pd.started && !pd.finished ? ` · Day ${pd.dayNum}/${S.profile.weeks * 7}` : ''}`;
    document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    $('#view').innerHTML = { today: viewToday, meals: viewMeals, recipes: viewRecipes, train: viewTrain, shop: viewShop, progress: viewProgress }[tab]();
    document.documentElement.style.setProperty('--top-h', $('.topbar').offsetHeight + 'px');
    widgetSync();
  }
  /** Render after a navigation: back to the top, with a short slide-in (only on navigation, never on data re-renders). */
  function navRender() {
    render(); window.scrollTo(0, 0);
    const v = $('#view'); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
    clearTimeout(navRender.t); navRender.t = setTimeout(() => v.classList.remove('enter'), 320);
    const a = document.querySelector('.subnav .active'); if (a) a.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function go(t) {
    if (t === tab && getSub(t) !== SUBDEF[t] && t !== 'shop') setSub(t, SUBDEF[t]); // tapping the current tab again returns to its first page
    tab = t; buzz(); navRender();
  }

  function bind() {
    document.querySelectorAll('.tabbar button').forEach(b => b.onclick = () => go(b.dataset.tab));
    $('#settingsBtn').onclick = () => S.profile ? settings() : null;
    $('#modal').onclick = e => { if (e.target.id === 'modal') closeSheet(); };
    $('#timer').querySelector('[data-skip]').onclick = () => { timer.end = Date.now(); };
    $('#timer').querySelector('[data-plus]').onclick = () => { timer.end += 15000; };

    $('#view').addEventListener('input', e => {
      if (e.target.id === 'rQ') { RF.q = e.target.value; RF.limit = 30; clearTimeout(bind.t); bind.t = setTimeout(() => { const pos = e.target.selectionStart; render(); const i = $('#rQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 250); }
    });
    $('#view').addEventListener('change', e => {
      if (e.target.id === 'rSort') { RF.sort = e.target.value; render(); }
      if (e.target.id === 'phIn' && e.target.files[0]) addPhoto(e.target.files[0]);
    });
    $('#view').addEventListener('input', e => {
      if (e.target.id === 'cmpR') { const v = e.target.value; $('#cmpTop').style.width = v + '%'; $('#cmpLine').style.left = v + '%'; }
    });

    $('#view').addEventListener('click', e => {
      const el = e.target.closest('[data-sub],[data-today],[data-ymode],[data-pk],[data-yflow],[data-walk],[data-lv],[data-rp],[data-catch],[data-sq],[data-qswap],[data-supp],[data-pantry],[data-delph],[data-tmode],[data-mind],[data-form],[data-hold],[data-check],[data-toggle],[data-water],[data-day],[data-set],[data-shop],[data-got],[data-go],[data-swap],[data-resetday],[data-recmode],[data-rty],[data-rtag],[data-recipe],[data-delx],[data-delw],[data-act]');
      if (!el) return;
      const d = el.dataset, L = log();
      if (d.sub) { const [t, v] = d.sub.split(':'); if (t !== tab) tab = t; if (getSub(t) === v) return; setSub(t, v); buzz(); return navRender(); }
      if (d.today) { todayMode = d.today; buzz(); return navRender(); }
      if (d.ymode) { yogaMode = d.ymode; buzz(); return navRender(); }
      if (d.check || d.set || d.water || d.got || d.pk) buzz();
      if (d.pk) { e.stopPropagation(); return togglePack(d.pk); }
      if (d.yflow) { e.stopPropagation(); return yogaSheet(d.yflow, d.yslot); }
      if (d.walk) {
        e.stopPropagation(); L.walks = L.walks || {};
        if (L.walks[d.walk]) { L.walks[d.walk] = false; save(); return render(); }
        startTimer(+d.mins * 60, `${d.mins}-min walk`, () => { const L2 = log(); L2.walks = L2.walks || {}; L2.walks[d.walk] = true; save(); render(); toast('Walk done 🚶 +10 XP'); });
        return toast('Walk timer started — go! Brisk = ~100 steps/min');
      }
      if (d.lv) {
        e.stopPropagation(); const ph = phaseOf(new Date()), cur = levelIdx(d.lv, ph), nx = Math.max(0, Math.min(LADDER[d.lv].length - 1, cur + +d.dir));
        S.lvl[d.lv] = nx; if (+d.dir > 0) { S.lvlUps = (S.lvlUps || 0) + 1; celebrate(`📈 Level up: ${LADDER[d.lv][nx]}`); } save(); return render();
      }
      if (d.rp) {
        e.stopPropagation(); const k = d.rp, ds = todayStr(); S.reps[k] = S.reps[k] || {};
        const hist = Object.entries(S.reps[k]).sort((a, b) => a[0].localeCompare(b[0]));
        const w = wk(new Date()), ex = w.list.find(x => x.key === k), base = S.reps[k][ds] != null ? S.reps[k][ds] : hist.length ? hist[hist.length - 1][1] : repRange(ex ? ex.reps : '10')[1];
        S.reps[k][ds] = Math.max(0, base + +d.dv); save(); render();
        if (+d.dv === 0) toast('Reps logged ✓ beat it next time');
        return;
      }
      if (d.catch) { d.catch.split(',').map(Number).forEach(i => { const c = CATCH[i]; L.extras.push({ name: '⚡ ' + c[0], kcal: c[1], p: c[2], c: c[3], f: c[4] }); }); save(); render(); return toast('Gap closed 💪 logged'); }
      if (d.sq) { el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === el)); return; }
      if (d.qswap) { const [slot, rid] = d.qswap.split(':'), ds = todayStr(); S.swaps[ds] = S.swaps[ds] || {}; S.swaps[ds][slot] = 'r:' + rid; save(); render(); reschedule(); return toast('Swapped to the quick version ⚡'); }
      if (d.supp) { S.supp[d.supp] = !S.supp[d.supp]; save(); render(); reschedule(); return toast(S.supp[d.supp] ? 'Added to your day pack + reminders' : 'Removed'); }
      if (d.pantry) { e.stopPropagation(); S.pantry[d.pantry] = !S.pantry[d.pantry]; save(); return render(); }
      if (d.delph !== undefined) { if (!confirm('Delete this photo?')) return; const ph = photosLoad(); ph.splice(+d.delph, 1); photosSave(ph); return render(); }
      if (d.check) { e.stopPropagation(); L.meals[d.check] = !L.meals[d.check]; save(); render(); if (L.meals[d.check]) toast('Logged ✓ keep going!'); return; }
      if (d.swap) { e.stopPropagation(); return swapSheet(d.swap, d.date); }
      if (d.toggle) { openMeals.has(d.toggle) ? openMeals.delete(d.toggle) : openMeals.add(d.toggle); el.parentElement.classList.toggle('open'); return; }
      if (d.water) { const n = +d.water; L.water = L.water === n ? n - 1 : n; save(); render(); clearTimeout(bind.wt); bind.wt = setTimeout(reschedule, 1500); return; }
      if (d.day) { mealDay = +d.day; render(); return; }
      if (d.set) {
        const n = +d.n, was = L.sets[d.set] || 0; L.sets[d.set] = was >= n ? n - 1 : n; save(); render();
        if (L.sets[d.set] > was && +d.rest) startTimer(+d.rest);
        return;
      }
      if (d.tmode) { trainMode = d.tmode; render(); return; }
      if (d.mind) return mindSheet(d.mind);
      if (d.form) { openForm.has(d.form) ? openForm.delete(d.form) : openForm.add(d.form); render(); return; }
      if (d.hold) { startTimer(+d.hold, d.label); return; }
      if (d.shop) { shopMode = d.shop; render(); return; }
      if (d.got) { const { key } = shopDays(); S.shop[key] = S.shop[key] || {}; S.shop[key][d.got] = !S.shop[key][d.got]; save(); render(); return; }
      if (d.go) { if (d.shopmode) shopMode = d.shopmode; return go(d.go); }
      if (d.resetday) { delete S.swaps[d.resetday]; save(); render(); reschedule(); toast('Back to the original plan'); return; }
      if (d.recmode) { recMode = d.recmode; render(); return; }
      if (d.rty) { RF.ty = d.rty; RF.limit = 30; render(); return; }
      if (d.rtag) { RF.tags.has(d.rtag) ? RF.tags.delete(d.rtag) : RF.tags.add(d.rtag); RF.limit = 30; render(); return; }
      if (d.recipe) return recipeSheet(d.recipe);
      if (d.delx !== undefined) { L.extras.splice(+d.delx, 1); save(); render(); return; }
      if (d.delw) { if (S.weights.length <= 1) return toast('Keep at least your start weight'); S.weights = S.weights.filter(w => w.date !== d.delw); save(); render(); return; }
      switch (d.act) {
        case 'addExtra': return extraSheet();
        case 'packAll': packAll = !packAll; return render();
        case 'trophies': return trophySheet();
        case 'week': return settings('week');
        case 'busyOff': S.busy = null; save(); render(); reschedule(); return toast('Busy mode off');
        case 'budgetOn': S.profile.budget = true; save(); render(); reschedule(); return toast('Budget mode on 💰');
        case 'budgetOff': S.profile.budget = false; save(); render(); reschedule(); return toast('Budget mode off');
        case 'setBudget': { const v = +$('#bud').value; S.budget = v > 0 ? v : 0; save(); render(); return toast(S.budget ? `Weekly budget ₹${S.budget}` : 'Budget cleared'); }
        case 'logSleep': {
          const b = $('#slB').value, w = $('#slW').value; if (!b || !w) return toast('Enter both times');
          const h = ((hm(w) - hm(b)) + 1440) % 1440 / 60, q = +(document.querySelector('[data-sq].active') || { dataset: { sq: 3 } }).dataset.sq;
          if (h < 1 || h > 16) return toast('Check the times');
          S.sleep[todayStr()] = { bed: b, wake: w, h, q }; save(); render();
          return toast(h >= 7.5 ? `${h.toFixed(1)} h — great recovery 😴` : `${h.toFixed(1)} h — try lights-off earlier tonight`);
        }
        case 'more': RF.limit += 30; return render();
        case 'logWeight': {
          const kg = parseFloat($('#wIn').value); if (!(kg > 25 && kg < 250)) return toast('Enter a valid weight');
          const ds = todayStr(); S.weights = S.weights.filter(w => w.date !== ds); S.weights.push({ date: ds, kg }); S.weights.sort((a, b) => a.date.localeCompare(b.date));
          save(); render(); reschedule(); return toast('Weight logged — portions updated');
        }
        case 'logMeasure': {
          const v = id => parseFloat($(id).value) || null, m = { date: todayStr(), arm: v('#mArm'), chest: v('#mChest'), waist: v('#mWaist') };
          if (!m.arm && !m.chest && !m.waist) return toast('Enter at least one measurement');
          S.measures = S.measures.filter(x => x.date !== m.date); S.measures.push(m); save(); render(); return toast('Measurements saved');
        }
        case 'applyAdj': S.kcalAdjust += +d.d; save(); render(); reschedule(); return toast('Calories adjusted — portions updated');
        case 'clearShop': { const { key } = shopDays(); delete S.shop[key]; save(); return render(); }
        case 'shareList': {
          const { days, label } = shopDays(), list = Engine.groceries(days, S.profile, targetsNow()).filter(g => shopMode !== 'tomorrow' || g.perishable);
          const txt = `GainForge grocery list — ${label}\n` + list.map(g => `• ${g.name}: ${g.packs} × ${g.packLabel}`).join('\n') + `\nTotal ≈ ₹${list.reduce((a, g) => a + g.cost, 0)}`;
          navigator.clipboard.writeText(txt).then(() => toast('List copied — paste anywhere'), () => prompt('Copy your list:', txt));
        }
      }
    });
  }

  function init() {
    // premium icons: swap emojis for line icons wherever the UI renders text
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1) Icons.swap(n); else if (n.nodeType === 3 && n.parentNode) Icons.swap(n.parentNode);
    }))).observe(document.body, { childList: true, subtree: true });
    if (S.ui.start && S.ui.start !== 'today') tab = S.ui.start;
    bind(); render(); Icons.swap(document.body);
    if (S.profile) { reschedule(); autoBackup(); widgetPull(); setTimeout(checkProgress, 800); setTimeout(migrateClockAlarms, 2500); }
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (S.theme === 'system') render(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && S.profile) { render(); reschedule(); widgetPull(); autoBackup(); } });
    const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capApp) capApp.addListener('backButton', () => { if (sheetOpen()) { if ($('#sheet [data-sback]')) settings('home'); else closeSheet(); } else if (!$('#timer').classList.contains('hidden')) { timer.end = Date.now(); } else if (getSub(tab) !== SUBDEF[tab] && tab !== 'shop') { setSub(tab, SUBDEF[tab]); navRender(); } else if (tab !== 'today') go('today'); else capApp.exitApp(); });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  return { init, dayCfg, alarmPlan, alarmsOn: () => ({ ...S.alarm, native: !!WB() }), targetsNow, planFor, swapsFor, packFor, walksFor, busyOn, state: () => S };
})();

App.init();
