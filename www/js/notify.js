/* GainForge — reminders. Uses Capacitor LocalNotifications inside the Android app
   (works when the app is closed); falls back to the browser Notification API. */

const Notify = (() => {
  const LN = () => window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()
    ? window.Capacitor.Plugins.LocalNotifications : null;

  const isNative = () => !!LN();

  async function requestPermission() {
    const ln = LN();
    if (ln) {
      const r = await ln.requestPermissions();
      try {
        await ln.createChannel({ id: 'gainforge', name: 'GainForge reminders', description: 'Meals, workouts and shopping', importance: 5, vibration: true });
      } catch (e) { /* channel exists */ }
      return r.display === 'granted';
    }
    if ('Notification' in window) return (await Notification.requestPermission()) === 'granted';
    return false;
  }

  function atTime(date, hhmm) { const [h, m] = hhmm.split(':').map(Number); const d = new Date(date); d.setHours(h, m, 0, 0); return d; }

  /* Build every notification for the next `days` days */
  function build(state, days = 14) {
    const { profile, reminders: r } = state;
    const t = App.targetsNow();
    const out = [];
    const now = new Date();
    for (let i = 0; i < days; i++) {
      const date = Engine.addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), i);
      const di = Engine.weekdayIdx(date);
      const pd = Engine.programDay(profile, date);
      if (!pd.started || pd.finished) continue;
      const plan = App.planFor(date), c = App.dayCfg(date), al = App.alarmsOn();
      const base = i * 20;
      if (r.meals) plan.meals.forEach((m, k) => out.push({
        id: base + k + 1, at: atTime(date, m.slot.time),
        title: `${m.slot.icon} ${m.slot.label}: ${m.name}`,
        body: m.items.map(it => `${FOODS[it.id].name.split(' (')[0]} ${Engine.fmtQty(it.id, it.qty)}`).join(' · ') + ` — ${Math.round(m.total.kcal)} kcal`,
      }));
      if (r.workout && !(al.workout && c.workout)) {
        const w = Engine.workoutFor(profile, date);
        out.push({ id: base + 10, at: atTime(date, c.workout || '17:30'), title: w.rest ? '🚶 Recovery day' : `💪 Workout time: ${w.title}`, body: w.rest ? `${App.walksFor(date).map(x => `${x.time} ${x.title.toLowerCase()} ${x.mins} min`).join(' · ')} + stretching. Still hit your food targets!` : `${w.focus} · ${w.list.length} exercises · ${w.phase.name} phase` });
      }
      if (r.water && i < 7) {
        const glasses = Math.ceil(t.waterL * 4), [wh, wm] = c.wake.split(':').map(Number), [sh, sm] = c.sleep.split(':').map(Number);
        const start = wh * 60 + wm + 60, end = sh * 60 + sm - 60, isToday = i === 0;
        const had = isToday ? ((state.logs[Engine.fmtDate(date)] || {}).water || 0) : 0;
        let k = 0;
        for (let mm = start; mm <= end && k < 12; mm += r.waterEvery, k++) {
          const due = Math.min(glasses, Math.round(glasses * (mm - start + r.waterEvery) / (end - start + r.waterEvery)));
          if (isToday && had >= due) continue; // already on track -> skip
          const tm = `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
          out.push({ id: 300 + i * 12 + k, at: atTime(date, tm), title: '💧 Drink a glass of water', body: `Aim for ${due} of ${glasses} glasses by now (${t.waterL} L today).${isToday ? ` You've logged ${had}.` : ''} Tap a glass in the app after drinking.` });
        }
      }
      if (r.mind) {
        const mt = ['478', 'scan', 'gratitude'][i % 3], mm = MIND.find(x => x.id === mt);
        out.push({ id: base + 12, at: atTime(date, c.mind), title: `🧘 Wind-down: ${mm.name}`, body: `Bedtime unwind flow (8 min) + ${mm.mins[0]}–${mm.mins[1]} min ${mm.name.toLowerCase()}. ${mm.why.split('.')[0]}.` });
      }
      if (r.prep) {
        const tomorrow = Engine.addDays(date, 1);
        const tasks = Engine.prepFor(Engine.weekdayIdx(tomorrow), profile, t, App.swapsFor(tomorrow));
        const buy = Engine.groceries([{ di: Engine.weekdayIdx(tomorrow), ov: App.swapsFor(tomorrow) }], profile, t).filter(g => g.perishable).map(g => g.name.split(' (')[0]);
        out.push({ id: base + 13, at: atTime(date, r.prepTime), title: '🌙 Plan for tomorrow', body: [tasks.length ? 'Prep: ' + tasks.join('; ') : 'No soaking needed.', (profile.noFridge ? 'Buy tomorrow in small packs: ' : 'Check you have: ') + buy.join(', ')].join(' | ') });
      }
      if (r.shopping && di === r.shopDay) {
        const next = Engine.groceries([0, 1, 2, 3, 4, 5, 6], profile, t);
        const cost = next.reduce((a, g) => a + g.cost, 0);
        out.push({ id: base + 14, at: atTime(date, '10:00'), title: '🛒 Weekly grocery run', body: `${next.length} items, approx ₹${cost}. Open the Shop tab for the full list.` });
      }
      if (r.pack !== false) App.packFor(date).filter(x => x.nt).forEach((x, k) => out.push({ id: 500 + i * 12 + k, at: atTime(date, x.time), title: x.nt, body: x.nb }));
      if (di === 6) out.push({ id: base + 16, at: atTime(date, '20:00'), title: '📊 Your weekly report card is ready', body: 'Grades for calories, protein, workouts, water, sleep and yoga — open Stats to see what to focus on next week.' });
      if (r.weighin && di === 0) out.push({ id: base + 15, at: atTime(date, '07:30'), title: '⚖️ Weekly weigh-in', body: 'Weigh yourself after the toilet, before breakfast, and log it in Progress.' });
    }
    // If the app isn't opened for a long time the schedule runs out: nudge on the last two mornings
    const last = Engine.addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), days - 1);
    [1, 0].forEach((back, k) => out.push({ id: 700 + k, at: atTime(Engine.addDays(last, -back), '09:00'), title: '🔄 Open GainForge for a second', body: 'Your reminders are scheduled 2 weeks ahead and run out soon. Opening the app once refreshes them for another 2 weeks.' }));
    return out.filter(n => n.at > now);
  }

  let timers = [];
  async function scheduleAll(state) {
    const list = build(state);
    const ln = LN();
    if (ln) {
      const pending = await ln.getPending();
      if (pending.notifications.length) await ln.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
      if (!state.reminders.enabled) return 0;
      await ln.schedule({ notifications: list.map(n => ({ id: n.id, title: n.title, body: n.body, largeBody: n.body, channelId: 'gainforge', schedule: { at: n.at, allowWhileIdle: true } })) });
      return list.length;
    }
    // Browser fallback: only fires while the page is open
    timers.forEach(clearTimeout); timers = [];
    if (!state.reminders.enabled || !('Notification' in window) || Notification.permission !== 'granted') return 0;
    list.filter(n => n.at - Date.now() < 2 ** 31 - 1).forEach(n => timers.push(setTimeout(() => new Notification(n.title, { body: n.body, icon: 'icon.svg' }), n.at - Date.now())));
    return list.length;
  }

  async function test() {
    const ln = LN();
    const n = { title: '✅ GainForge reminders are on', body: 'You will get meal, workout, prep and shopping reminders.' };
    if (ln) return ln.schedule({ notifications: [{ id: 999, ...n, channelId: 'gainforge', schedule: { at: new Date(Date.now() + 3000) } }] });
    if ('Notification' in window && Notification.permission === 'granted') new Notification(n.title, { body: n.body });
  }

  /* one-off reminder in N seconds (used by long timers so they ring even if the app is closed) */
  async function at(sec, title, body) {
    const ln = LN(); if (!ln) return;
    await ln.schedule({ notifications: [{ id: 998, title, body, channelId: 'gainforge', schedule: { at: new Date(Date.now() + sec * 1000), allowWhileIdle: true } }] });
  }

  return { at, isNative, requestPermission, scheduleAll, test, build };
})();
