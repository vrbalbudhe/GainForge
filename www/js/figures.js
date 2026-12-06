/* GainForge — animated exercise posture figures + form guides.
   Each exercise has two poses (A = start, B = end). The SVG animates A → B → A
   so you can copy the movement. Side view, facing right. Floor at y = 110. */

const Fig = (() => {
  // joints: h head, n neck/shoulder, hp hip, k knee, f ankle, t toe, e elbow, w wrist; *2 = far-side limb
  const stand = { h: [100, 28], n: [100, 40], hp: [100, 72], k: [101, 90], f: [100, 108], t: [110, 108], e: [102, 56], w: [104, 72] };
  const P = {
    pushup: { props: [], A: { h: [142, 74], n: [130, 80], hp: [85, 93], k: [62, 101], f: [40, 107], e: [130, 94], w: [130, 108] },
                          B: { h: [142, 92], n: [130, 97], hp: [85, 102], k: [62, 105], f: [40, 107], e: [116, 99], w: [130, 108] } },
    pike:   { props: [], A: { h: [118, 92], n: [110, 82], hp: [86, 58], k: [72, 82], f: [60, 107], e: [115, 95], w: [120, 108] },
                         B: { h: [124, 101], n: [113, 94], hp: [88, 62], k: [73, 84], f: [60, 107], e: [104, 100], w: [120, 108] } },
    dips:   { props: [{ t: 'chair', x: 40, y: 80, w: 32, back: true }], A: { h: [82, 38], n: [80, 50], hp: [80, 80], k: [112, 80], f: [124, 107], e: [75, 65], w: [71, 80] },
                         B: { h: [82, 60], n: [80, 72], hp: [81, 101], k: [114, 92], f: [124, 107], e: [60, 72], w: [71, 80] } },
    bpPress:{ props: [{ t: 'bag', j: 'w' }], A: { ...stand, e: [110, 52], w: [106, 38] }, B: { ...stand, e: [104, 22], w: [102, 6] } },
    plank:  { props: [], A: { h: [141, 84], n: [128, 88], hp: [85, 95], k: [62, 101], f: [40, 107], e: [128, 107], w: [146, 107] } },
    squat:  { props: [{ t: 'bag', j: 'w' }], A: { ...stand, e: [110, 54], w: [112, 46] },
                         B: { h: [106, 48], n: [102, 58], hp: [80, 88], k: [112, 88], f: [100, 108], t: [110, 108], e: [114, 70], w: [118, 62] } },
    bss:    { props: [{ t: 'chair', x: 28, y: 84, w: 30 }], A: { h: [98, 28], n: [97, 40], hp: [95, 72], k: [114, 90], f: [116, 108], t: [126, 108], k2: [78, 92], f2: [52, 84], e: [99, 56], w: [101, 72] },
                         B: { h: [101, 46], n: [98, 58], hp: [94, 90], k: [122, 92], f: [116, 108], t: [126, 108], k2: [74, 106], f2: [52, 84], e: [100, 74], w: [102, 90] } },
    bridge: { props: [], A: { h: [32, 103], n: [45, 106], hp: [80, 106], k: [103, 86], f: [118, 107], e: [60, 108], w: [76, 108] },
                         B: { h: [32, 103], n: [45, 105], hp: [80, 84], k: [106, 80], f: [118, 107], e: [60, 108], w: [76, 108] } },
    calf:   { props: [], A: { ...stand }, B: { h: [100, 19], n: [100, 31], hp: [100, 63], k: [101, 82], f: [102, 99], t: [111, 108], e: [102, 47], w: [104, 63] } },
    wallsit:{ props: [{ t: 'wall', x: 56 }], A: { h: [70, 46], n: [69, 58], hp: [68, 88], k: [98, 88], f: [98, 108], t: [108, 108], e: [75, 74], w: [83, 86] } },
    legraise:{ props: [], A: { h: [30, 103], n: [43, 106], hp: [88, 106], k: [102, 80], f: [108, 54], e: [60, 108], w: [76, 108] },
                         B: { h: [30, 103], n: [43, 106], hp: [88, 106], k: [114, 101], f: [140, 98], e: [60, 108], w: [76, 108] } },
    tableRow:{ props: [{ t: 'table', x: 96, y: 50, w: 80 }], A: { h: [118, 92], n: [106, 94], hp: [64, 101], k: [42, 104], f: [22, 107], e: [109, 76], w: [110, 56] },
                         B: { h: [116, 64], n: [104, 70], hp: [64, 90], k: [42, 99], f: [22, 107], e: [88, 60], w: [110, 56] } },
    bpRow:  { props: [{ t: 'bag', j: 'w' }], A: { h: [137, 52], n: [125, 57], hp: [88, 70], k: [103, 89], f: [100, 108], t: [110, 108], e: [125, 74], w: [125, 90] },
                         B: { h: [137, 52], n: [125, 57], hp: [88, 70], k: [103, 89], f: [100, 108], t: [110, 108], e: [106, 52], w: [113, 70] } },
    curl:   { props: [{ t: 'bag', j: 'w' }], A: { ...stand, e: [103, 57], w: [106, 76] }, B: { ...stand, e: [103, 57], w: [116, 44] } },
    snowAngel:{ props: [], A: { h: [141, 100], n: [128, 104], hp: [80, 105], k: [55, 106], f: [30, 106], e: [110, 103], w: [92, 103] },
                         B: { h: [141, 100], n: [128, 104], hp: [80, 105], k: [55, 106], f: [30, 106], e: [146, 98], w: [164, 96] } },
    superman:{ props: [], A: { h: [141, 101], n: [128, 105], hp: [80, 106], k: [55, 106], f: [30, 106], e: [148, 104], w: [166, 104] },
                         B: { h: [143, 90], n: [129, 97], hp: [80, 105], k: [55, 101], f: [31, 96], e: [148, 90], w: [166, 84] } },
    lunge:  { props: [], A: { ...stand, k2: [100, 90], f2: [99, 108] },
                         B: { h: [98, 44], n: [97, 56], hp: [95, 88], k: [114, 88], f: [112, 108], t: [122, 108], k2: [78, 105], f2: [58, 104], e: [99, 72], w: [101, 88] } },
    rdl:    { props: [{ t: 'bag', j: 'w' }], A: { ...stand, e: [102, 58], w: [104, 74] },
                         B: { h: [133, 58], n: [121, 62], hp: [84, 72], k: [99, 90], f: [100, 108], t: [110, 108], e: [118, 78], w: [116, 94] } },
    stepup: { props: [{ t: 'chair', x: 112, y: 88, w: 30 }], A: { h: [98, 30], n: [97, 42], hp: [96, 74], k: [116, 74], f: [122, 87], t: [131, 87], k2: [96, 92], f2: [96, 108], e: [99, 58], w: [101, 74] },
                         B: { h: [120, 10], n: [119, 22], hp: [118, 54], k: [121, 71], f: [122, 87], t: [131, 87], k2: [116, 71], f2: [118, 87], e: [121, 38], w: [123, 54] } },
    sideplank:{ props: [], A: { h: [142, 64], n: [130, 70], hp: [88, 88], k: [62, 98], f: [38, 106], e: [130, 107], w: [148, 107], e2: [118, 74], w2: [104, 84] },
                         B: { h: [142, 66], n: [130, 71], hp: [88, 96], k: [62, 102], f: [38, 106], e: [130, 107], w: [148, 107], e2: [118, 76], w2: [104, 90] } },
    climber:{ props: [], A: { h: [142, 75], n: [130, 80], hp: [86, 90], k: [112, 96], f: [100, 106], k2: [62, 99], f2: [40, 107], e: [130, 94], w: [130, 108] },
                         B: { h: [142, 75], n: [130, 80], hp: [86, 90], k: [62, 99], f: [40, 107], k2: [112, 96], f2: [100, 106], e: [130, 94], w: [130, 108] } },
    walk:   { props: [], A: { h: [100, 28], n: [100, 40], hp: [100, 72], k: [110, 89], f: [114, 107], t: [123, 108], k2: [94, 90], f2: [84, 104], e: [92, 55], w: [88, 70], e2: [108, 55], w2: [114, 68] },
                         B: { h: [100, 28], n: [100, 40], hp: [100, 72], k: [94, 90], f: [84, 104], t: [92, 108], k2: [110, 89], f2: [114, 107], e: [108, 55], w: [114, 68], e2: [92, 55], w2: [88, 70] } },
    stretch:{ props: [], A: { ...stand, e: [101, 22], w: [102, 6] },
                         B: { h: [116, 98], n: [112, 88], hp: [96, 72], k: [99, 90], f: [100, 108], t: [110, 108], e: [112, 100], w: [110, 108] } },
  };
  P.diamond = { props: [], A: { ...P.pushup.A, w: [124, 108], e: [127, 94] }, B: { ...P.pushup.B, w: [124, 108], e: [112, 100] } };

  const LIMBS = [['n', 'hp'], ['n', 'e'], ['e', 'w'], ['hp', 'k'], ['k', 'f'], ['f', 't']];
  const FAR = [['hp', 'k2'], ['k2', 'f2'], ['n', 'e2'], ['e2', 'w2']];
  const DUR = { plank: 0, wallsit: 0, walk: 1.1, climber: 0.8, calf: 1.6 };

  // frames: list of poses the figure moves through (A,B,A for two-pose moves; longer for flows)
  function framesOf(p) {
    if (p.seq) { const f = []; p.seq.forEach(x => { f.push(x); if (p.hold !== false) f.push(x); }); f.push(p.seq[0]); return f; }
    return p.B ? [p.A, p.B, p.A] : [p.A];
  }
  function anim(attr, vals, dur) {
    if (!dur || vals.every(v => v === vals[0])) return '';
    const n = vals.length - 1, kt = vals.map((_, i) => +(i / n).toFixed(4)).join(';'), ks = Array(n).fill('.45 0 .55 1').join(';');
    return `<animate attributeName="${attr}" values="${vals.join(';')}" keyTimes="${kt}" calcMode="spline" keySplines="${ks}" dur="${dur}s" repeatCount="indefinite"/>`;
  }
  // a far-side joint missing in a frame falls back to the near-side one (legs/arms together)
  const J = (pose, j) => pose[j] || pose[j.replace('2', '')] || null;
  function line(F, p, q, dur, cls) {
    if (!J(F[0], p) || !J(F[0], q)) return '';
    const P1 = F.map(f => J(f, p) || J(F[0], p)), P2 = F.map(f => J(f, q) || J(F[0], q));
    return `<line class="${cls}" x1="${P1[0][0]}" y1="${P1[0][1]}" x2="${P2[0][0]}" y2="${P2[0][1]}">${anim('x1', P1.map(v => v[0]), dur)}${anim('y1', P1.map(v => v[1]), dur)}${anim('x2', P2.map(v => v[0]), dur)}${anim('y2', P2.map(v => v[1]), dur)}</line>`;
  }
  function prop(pr, F, dur) {
    if (pr.t === 'chair') return `<g class="fp"><line x1="${pr.x}" y1="${pr.y}" x2="${pr.x + pr.w}" y2="${pr.y}"/><line x1="${pr.x + 3}" y1="${pr.y}" x2="${pr.x + 3}" y2="110"/><line x1="${pr.x + pr.w - 3}" y1="${pr.y}" x2="${pr.x + pr.w - 3}" y2="110"/>${pr.back ? `<line x1="${pr.x + 3}" y1="${pr.y}" x2="${pr.x + 3}" y2="${pr.y - 30}"/>` : ''}</g>`;
    if (pr.t === 'table') return `<g class="fp"><line x1="${pr.x}" y1="${pr.y}" x2="${pr.x + pr.w}" y2="${pr.y}" style="stroke-width:5"/><line x1="${pr.x + pr.w - 6}" y1="${pr.y}" x2="${pr.x + pr.w - 6}" y2="110"/><line x1="${pr.x + 30}" y1="${pr.y}" x2="${pr.x + 30}" y2="110"/></g>`;
    if (pr.t === 'wall') return `<g class="fp"><line x1="${pr.x}" y1="10" x2="${pr.x}" y2="110" style="stroke-width:4"/></g>`;
    if (pr.t === 'mat') return `<rect class="fmat" x="${pr.x}" y="110" width="${pr.w}" height="3" rx="1.5"/>`;
    if (pr.t === 'bag') {
      const V = F.map(f => f[pr.j] || F[0][pr.j]);
      return `<rect class="fbag" x="${V[0][0] - 8}" y="${V[0][1] - 2}" width="16" height="13" rx="3">${anim('x', V.map(v => v[0] - 8), dur)}${anim('y', V.map(v => v[1] - 2), dur)}</rect>`;
    }
    return '';
  }

  function svg(key) {
    const p = P[key]; if (!p) return '';
    const F = framesOf(p);
    const dur = p.dur !== undefined ? p.dur : DUR[key] !== undefined ? DUR[key] : p.seq ? p.seq.length * 2.6 : 2.4;
    const far = FAR.map(([a, b]) => line(F, a, b, dur, 'ffar')).join('');
    const near = LIMBS.map(([a, b]) => line(F, a, b, dur, 'fl')).join('');
    const H = F.map(f => f.h);
    const head = `<circle class="fh" cx="${H[0][0]}" cy="${H[0][1]}" r="7.5">${anim('cx', H.map(v => v[0]), dur)}${anim('cy', H.map(v => v[1]), dur)}</circle>`;
    // auto-frame: fit the box to every joint of every frame (+ props), floor always at the bottom
    const xs = [], ys = [];
    F.forEach(pp => Object.values(pp).forEach(([x, y]) => { xs.push(x); ys.push(y); }));
    p.props.forEach(pr => { if (pr.t === 'chair' || pr.t === 'table') { xs.push(pr.x, pr.x + pr.w); ys.push(pr.y - (pr.back ? 30 : 0)); } if (pr.t === 'wall') xs.push(pr.x); });
    let x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16, y0 = Math.min(...ys) - 14;
    const y1 = 116;
    y0 = Math.min(y0, y1 - (x1 - x0) / 2.6); // lying poses: keep a sensible height
    const wMin = (y1 - y0) * 1.6; if (x1 - x0 < wMin) { const c = (x0 + x1) / 2; x0 = c - wMin / 2; x1 = c + wMin / 2; }
    return `<svg class="fig" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" role="img" aria-label="${key} posture animation" data-fig="${key}" data-dur="${dur}">
      <line class="ffloor" x1="${x0}" y1="111" x2="${x1}" y2="111"/>
      ${p.props.filter(x => x.t !== 'bag').map(x => prop(x, F, dur)).join('')}
      ${far}${near}${head}
      ${p.props.filter(x => x.t === 'bag').map(x => prop(x, F, dur)).join('')}
    </svg>`;
  }
  /* which pose of a sequence is showing right now (drives the step caption under flows) */
  function seqIndex(svgEl) {
    const p = P[svgEl.dataset.fig]; if (!p || !p.seq) return -1;
    const dur = +svgEl.dataset.dur, n = p.seq.length, t = (svgEl.getCurrentTime() % dur) / dur;
    return Math.min(n - 1, Math.floor(t * (n * 2 + 1) / 2));
  }

  /* Form guide: numbered steps + the most common mistake */
  const FORM = {
    pushup:   { s: ['Hands just wider than shoulders, fingers forward.', 'Squeeze glutes + brace abs: head-to-heels straight line.', 'Lower for 2 s until chest is a fist from the floor, elbows ~45° from the body.', 'Push the floor away to straight arms.'], x: 'Hips sagging or piking up; elbows flared out to 90°.' },
    pike:     { s: ['Start in push-up, walk feet in so hips point to the ceiling (inverted V).', 'Bend elbows and lower the top of your head toward the floor between your hands.', 'Press back up, pushing hips up and back.'], x: 'Turning it into a push-up — keep hips high so the shoulders do the work.' },
    dips:     { s: ['Hands on the front edge of a sturdy chair, fingers forward.', 'Slide hips off the chair, legs bent (easier) or straight (harder).', 'Lower until elbows are at 90°, keeping your back close to the chair.', 'Press up until arms are straight.'], x: 'Shrugging shoulders to the ears or going too deep — stop at 90°.' },
    bpPress:  { s: ['Stand tall, feet hip-width, hold the backpack at shoulder height.', 'Brace abs and squeeze glutes.', 'Press straight overhead until arms lock out, biceps by your ears.', 'Lower slowly to the shoulders.'], x: 'Leaning back / arching the lower back to push the weight.' },
    diamond:  { s: ['Hands together under your chest, thumbs and index fingers making a diamond.', 'Body straight like a push-up.', 'Lower chest to your hands, elbows close to the ribs.', 'Push back up.'], x: 'Elbows flaring out — keep them tucked to work the triceps.' },
    plank:    { s: ['Forearms on the floor, elbows under shoulders.', 'Legs straight, on toes; squeeze glutes and pull belly button in.', 'Look at the floor, breathe slowly and hold.'], x: 'Hips too high or sagging. Stop the set when form breaks.' },
    squat:    { s: ['Feet shoulder-width, toes slightly out; hold the backpack at your chest.', 'Push hips back and bend knees together, chest up.', 'Go until thighs are at least parallel to the floor.', 'Drive through the whole foot to stand.'], x: 'Knees caving inwards or heels lifting off the floor.' },
    bss:      { s: ['Stand ~2 feet in front of a chair, put the top of your rear foot on the seat.', 'Lower straight down until the back knee nearly touches the floor.', 'Front knee stays over the mid-foot; slight forward lean is fine.', 'Push through the front heel to rise. Do all reps, then switch legs.'], x: 'Front foot too close to the chair, so the knee shoots far past the toes.' },
    bridge:   { s: ['Lie on your back, knees bent, feet flat near your hips.', 'Press heels into the floor and lift hips.', 'Squeeze glutes hard at the top (shoulders-hips-knees straight) for 1 s.', 'Lower slowly.'], x: 'Arching the lower back instead of squeezing the glutes.' },
    calf:     { s: ['Stand tall, hold a wall for balance.', 'Rise onto the balls of your feet as high as possible.', 'Pause 1 s at the top, lower slowly until heels touch (or below the step).'], x: 'Bouncing fast — slow reps build the calves.' },
    wallsit:  { s: ['Back flat against a wall.', 'Slide down until knees and hips are at 90°, knees over ankles.', 'Hands off the thighs, breathe and hold.'], x: 'Sitting too high — thighs must be parallel to the floor.' },
    legraise: { s: ['Lie flat, hands by your sides or under your hips.', 'Press the lower back into the floor.', 'Lift straight legs to vertical, then lower slowly to just above the floor.'], x: 'Lower back lifting off the floor — bend the knees to make it easier.' },
    tableRow: { s: ['Lie under a STURDY table, grip its edge shoulder-width.', 'Body straight from heels to head (bend knees to make it easier).', 'Pull your chest to the table edge, squeezing shoulder blades together.', 'Lower slowly until arms are straight.'], x: 'Using a light/wobbly table. Test it first. Towel-door rows are the safe alternative.' },
    bpRow:    { s: ['Hold the backpack, soft knees, hinge forward ~45° with a flat back.', 'Let it hang below your shoulders.', 'Pull the bag to your belly button, elbows close to the body.', 'Squeeze shoulder blades 1 s, lower slowly.'], x: 'Rounding the back or jerking the weight with your body.' },
    curl:     { s: ['Stand tall, hold the backpack straps with palms up.', 'Elbows pinned to your sides.', 'Curl up to the shoulders, squeeze the biceps.', 'Lower for 2–3 s.'], x: 'Swinging the body or letting elbows move forward.' },
    snowAngel:{ s: ['Lie face down, arms by your hips, palms down, forehead just off the floor.', 'Lift arms slightly and sweep them in a wide arc to overhead.', 'Sweep back to the hips. Arms stay off the floor the whole time.'], x: 'Moving too fast — slow and controlled works the upper back.' },
    superman: { s: ['Lie face down, arms stretched forward.', 'Lift chest, arms and legs together off the floor.', 'Squeeze lower back and glutes; hold.', 'Lower with control.'], x: 'Cranking the neck up — keep looking at the floor.' },
    lunge:    { s: ['Stand tall, hands on hips.', 'Take a big step BACK, lower until the back knee nearly touches the floor.', 'Front knee at 90°, torso upright.', 'Push through the front heel back to standing. Alternate legs.'], x: 'Short steps that push the front knee way past the toes.' },
    rdl:      { s: ['Hold the backpack in front of your thighs, soft knees.', 'Push hips BACK, sliding the bag down your legs with a flat back.', 'Stop when you feel a strong hamstring stretch (around mid-shin).', 'Squeeze glutes and drive hips forward to stand.'], x: 'Rounding the back or squatting down instead of hinging at the hips.' },
    stepup:   { s: ['Put the chair against a wall. Place one whole foot on the seat.', 'Push through that foot to stand on the chair (don\'t push off the floor foot).', 'Step down slowly with the same order. Do all reps, then switch.'], x: 'Using a rolling or weak chair. Safety first.' },
    sideplank:{ s: ['Lie on your side, elbow under shoulder, feet stacked.', 'Lift hips so the body is a straight line.', 'Top hand on the hip, hold and breathe. Switch sides.'], x: 'Hips dropping toward the floor.' },
    climber:  { s: ['Start in a high plank, hands under shoulders.', 'Drive one knee toward the chest, then switch legs quickly.', 'Keep hips level and abs tight. Count each leg as 1 rep.'], x: 'Hips bouncing up and down.' },
    walk:     { s: ['Pace: brisk — about 100 steps per minute (≈5 km/h).', 'Talk test: you can talk in sentences but can\'t sing.', 'Stand tall, swing arms, land heel to toe.', 'Use the timer below; no phone scrolling while walking.'], x: 'Turning it into a long run. You are gaining weight — keep cardio easy and under 40 min.' },
    stretch:  { s: ['Hamstring: fold forward, soft knees — 30 s.', 'Hip flexor: half-kneeling lunge, squeeze back glute — 30 s per side.', 'Quad: hold foot behind you — 30 s per side.', 'Chest: forearm on a door frame, step through — 30 s per side.', 'Shoulder: arm across the chest — 30 s per side.', 'Child\'s pose — 45 s, then 10 slow cat-cows.'], x: 'Bouncing in stretches. Hold still and breathe slowly.' },
  };

  return { svg, FORM, seqIndex, has: k => !!P[k], add: o => Object.assign(P, o), pose: k => P[k] };
})();
