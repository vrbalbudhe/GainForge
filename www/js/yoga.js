/* GainForge — traditional Indian yoga (asanas), Surya Namaskar and desi strength drills.
   Every pose has an animated side-view figure (same engine as the workout figures),
   step-by-step instructions, the benefit for a lean bulk, and a caution. */

(() => {
  const st = { h: [100, 28], n: [100, 40], hp: [100, 72], k: [101, 90], f: [100, 108], t: [110, 108], e: [102, 56], w: [104, 72] };
  const mat = [{ t: 'mat', x: 20, w: 150 }];
  // Surya Namaskar: the 12 classic positions
  const S1 = { h: [96, 28], n: [96, 40], hp: [96, 72], k: [97, 90], f: [96, 108], t: [106, 108], e: [104, 56], w: [102, 46] };
  const S2 = { h: [92, 28], n: [94, 40], hp: [97, 72], k: [97, 90], f: [96, 108], t: [106, 108], e: [90, 24], w: [86, 9] };
  const S3 = { h: [105, 100], n: [111, 92], hp: [93, 72], k: [95, 90], f: [94, 108], t: [104, 108], e: [115, 100], w: [117, 108] };
  const S4 = { h: [122, 60], n: [114, 70], hp: [90, 92], k: [68, 102], f: [46, 106], t: [42, 108], k2: [108, 88], f2: [108, 108], e: [117, 90], w: [118, 108] };
  const S5 = { h: [134, 76], n: [122, 82], hp: [82, 94], k: [62, 100], f: [42, 106], t: [40, 108], e: [121, 95], w: [120, 108] };
  const S6 = { h: [124, 104], n: [112, 102], hp: [82, 92], k: [64, 107], f: [42, 106], t: [40, 108], e: [106, 92], w: [118, 108] };
  const S7 = { h: [115, 75], n: [108, 86], hp: [80, 104], k: [60, 107], f: [40, 107], t: [36, 108], e: [110, 98], w: [118, 108] };
  const S8 = { h: [110, 93], n: [106, 82], hp: [80, 58], k: [68, 83], f: [56, 108], t: [64, 108], e: [113, 95], w: [120, 108] };

  Fig.add({
    surya:       { props: mat, seq: [S1, S2, S3, S4, S5, S6, S7, S8, S4, S3, S2, S1], dur: 31 },
    tadasana:    { props: [], A: { ...st }, B: { ...st, h: [100, 26], n: [100, 38], e: [106, 24], w: [110, 9] }, dur: 5 },
    vrikshasana: { props: [], A: { ...st, k2: [118, 80], f2: [103, 78], e: [110, 54], w: [106, 46] }, B: { ...st, k2: [118, 80], f2: [103, 78], e: [107, 24], w: [104, 9] }, dur: 5 },
    virabhadra:  { props: mat, A: { h: [96, 28], n: [96, 40], hp: [96, 72], k: [110, 90], f: [120, 108], t: [129, 108], k2: [84, 90], f2: [70, 108], e: [98, 56], w: [100, 72] },
                   B: { h: [96, 44], n: [96, 56], hp: [96, 88], k: [116, 86], f: [118, 108], t: [127, 108], k2: [80, 98], f2: [62, 108], e: [102, 42], w: [107, 27] }, dur: 5 },
    utkatasana:  { props: [], A: { ...st, e: [106, 24], w: [110, 9] }, B: { h: [106, 47], n: [100, 58], hp: [84, 86], k: [106, 88], f: [102, 108], t: [112, 108], e: [112, 44], w: [122, 30] }, dur: 5 },
    bhujangasana:{ props: mat, A: { h: [130, 101], n: [118, 103], hp: [86, 106], k: [62, 107], f: [40, 107], t: [34, 108], e: [108, 96], w: [120, 108] },
                   B: { h: [120, 75], n: [114, 86], hp: [88, 104], k: [62, 107], f: [40, 107], t: [34, 108], e: [110, 98], w: [120, 108] }, dur: 5 },
    dhanurasana: { props: mat, A: { h: [130, 102], n: [118, 104], hp: [86, 106], k: [62, 107], f: [40, 107], t: [34, 108], e: [100, 104], w: [84, 104] },
                   B: { h: [123, 84], n: [112, 90], hp: [86, 104], k: [66, 96], f: [76, 78], t: [74, 72], e: [95, 84], w: [78, 78] }, dur: 5 },
    paschimottan:{ props: mat, A: { h: [70, 62], n: [70, 74], hp: [70, 106], k: [90, 106], f: [110, 106], t: [112, 98], e: [71, 58], w: [72, 42] },
                   B: { h: [108, 96], n: [96, 96], hp: [70, 106], k: [90, 106], f: [110, 106], t: [112, 98], e: [106, 102], w: [116, 104] }, dur: 6 },
    vajrasana:   { props: mat, A: { h: [97, 54], n: [97, 66], hp: [96, 98], k: [116, 106], f: [96, 108], t: [86, 108], e: [104, 82], w: [114, 100] },
                   B: { h: [97, 52], n: [97, 64], hp: [96, 98], k: [116, 106], f: [96, 108], t: [86, 108], e: [104, 81], w: [114, 100] }, dur: 5 },
    balasana:    { props: mat, A: { h: [128, 104], n: [118, 100], hp: [88, 96], k: [114, 106], f: [90, 108], t: [82, 108], e: [134, 106], w: [150, 107] },
                   B: { h: [128, 103], n: [118, 98], hp: [88, 95], k: [114, 106], f: [90, 108], t: [82, 108], e: [134, 106], w: [150, 107] }, dur: 5 },
    marjari:     { props: mat, A: { h: [118, 76], n: [108, 86], hp: [76, 86], k: [76, 106], f: [54, 108], t: [48, 108], e: [108, 97], w: [108, 108] },
                   B: { h: [114, 98], n: [106, 82], hp: [78, 84], k: [76, 106], f: [54, 108], t: [48, 108], e: [107, 95], w: [108, 108] }, dur: 4 },
    adhomukha:   { props: mat, A: { h: [110, 93], n: [106, 82], hp: [80, 58], k: [68, 83], f: [56, 108], t: [64, 108], e: [113, 95], w: [120, 108] },
                   B: { h: [110, 93], n: [106, 82], hp: [80, 58], k: [70, 82], f: [58, 102], t: [66, 108], e: [113, 95], w: [120, 108] }, dur: 2.4 },
    naukasana:   { props: mat, A: { h: [88, 62], n: [88, 74], hp: [90, 106], k: [110, 106], f: [128, 106], t: [131, 99], e: [92, 88], w: [104, 96] },
                   B: { h: [62, 70], n: [70, 80], hp: [90, 104], k: [106, 88], f: [122, 72], t: [126, 66], e: [86, 82], w: [102, 82] }, dur: 5 },
    malasana:    { props: [], A: { ...st, e: [110, 54], w: [106, 46] }, B: { h: [102, 58], n: [100, 70], hp: [92, 100], k: [112, 90], f: [104, 108], t: [114, 108], e: [112, 84], w: [110, 74] }, dur: 5 },
    shavasana:   { props: mat, A: { h: [30, 103], n: [43, 106], hp: [78, 106], k: [100, 106], f: [120, 106], t: [124, 100], e: [60, 108], w: [76, 108] } },
    pawanmukta:  { props: mat, A: { h: [30, 103], n: [43, 106], hp: [78, 106], k: [100, 106], f: [120, 106], t: [124, 100], e: [60, 108], w: [76, 108] },
                   B: { h: [52, 94], n: [46, 104], hp: [78, 106], k: [82, 84], f: [100, 92], t: [104, 86], e: [66, 92], w: [86, 86] }, dur: 5 },
    sukhasana:   { props: mat, A: { h: [94, 60], n: [94, 72], hp: [94, 104], k: [114, 102], f: [100, 108], t: [108, 108], e: [100, 88], w: [112, 100] },
                   B: { h: [94, 58], n: [94, 70], hp: [94, 104], k: [114, 102], f: [100, 108], t: [108, 108], e: [100, 87], w: [112, 100] }, dur: 5 },
    // Desi strength (akhada style)
    dand:        { props: mat, hold: false, dur: 4.2, seq: [
                   { h: [116, 96], n: [106, 84], hp: [84, 60], k: [64, 84], f: [44, 107], t: [50, 108], e: [115, 97], w: [124, 108] },
                   { h: [124, 100], n: [112, 100], hp: [78, 92], k: [60, 100], f: [44, 107], t: [50, 108], e: [118, 94], w: [124, 108] },
                   { h: [115, 72], n: [108, 82], hp: [80, 100], k: [60, 104], f: [44, 107], t: [50, 108], e: [118, 94], w: [124, 108] }] },
    baithak:     { props: [], dur: 2.2, A: { ...st, e: [116, 42], w: [132, 42] },
                   B: { h: [104, 52], n: [100, 64], hp: [88, 96], k: [112, 90], f: [102, 104], t: [110, 108], e: [90, 76], w: [82, 90] } },
  });

  const SURYA_NAMES = ['Pranamasana — palms together', 'Hasta Uttanasana — arms up, gentle backbend', 'Padahastasana — fold forward', 'Ashwa Sanchalanasana — right leg back, look up', 'Dandasana — plank', 'Ashtanga Namaskara — knees, chest, chin down', 'Bhujangasana — cobra', 'Parvatasana — mountain (inverted V)', 'Ashwa Sanchalanasana — right foot forward', 'Padahastasana — fold forward', 'Hasta Uttanasana — arms up', 'Pranamasana — palms together'];

  /* hold: seconds per side/round; e: emoji; why: benefit for a student on a lean bulk */
  const YOGA = {
    surya:       { name: 'Surya Namaskar', sk: 'सूर्य नमस्कार', e: '🌞', hold: 60, unit: 'round', why: '12 linked poses that warm up every joint, stretch and strengthen the whole body. 1 round ≈ 1 minute. The traditional way to start the day.', seq: SURYA_NAMES,
                   s: ['Stand at the front of the mat. Inhale/exhale as shown under the figure.', 'Move through all 12 positions slowly — one breath per position.', 'Second half of the round: step the LEFT leg back in position 4. Two halves = 1 full round.', 'Start with 3 rounds; add 1 round each week (max 12).'], x: 'Rushing with jerky movements, or holding your breath. Bend your knees in the forward fold if your hamstrings are tight.' },
    tadasana:    { name: 'Mountain pose', sk: 'Tadasana', e: '🏔️', hold: 30, why: 'Posture reset after long hours at the desk. Teaches you to stand tall — you look bigger instantly.', s: ['Feet together, weight even on both feet.', 'Inhale and raise the arms overhead, interlock the fingers, palms up.', 'Stretch up, rising onto the toes if you can. Hold and breathe.', 'Exhale, lower down.'], x: 'Arching the lower back — keep the ribs down.' },
    vrikshasana: { name: 'Tree pose', sk: 'Vrikshasana', e: '🌳', hold: 30, unit: 'side', why: 'Balance and focus. Strengthens ankles and the core — protects your knees for leg day.', s: ['Stand on one leg. Place the other foot on the inner calf or thigh (never on the knee).', 'Palms together at the chest, then raise them overhead.', 'Fix your eyes on one point. Hold, then switch sides.'], x: 'Pushing the foot against the knee joint.' },
    virabhadra:  { name: 'Warrior pose', sk: 'Virabhadrasana I', e: '⚔️', hold: 30, unit: 'side', why: 'Builds strong legs and opens tight hip flexors from sitting in class.', s: ['Step one foot back about 1 m, back foot angled 45°.', 'Bend the front knee to 90° — knee over the ankle.', 'Raise the arms overhead, chest up. Hold, switch sides.'], x: 'Front knee falling inwards or going past the toes.' },
    utkatasana:  { name: 'Chair pose', sk: 'Utkatasana', e: '🪑', hold: 30, why: 'Isometric squat — burns the thighs and glutes, great on lower-body days.', s: ['Feet together, arms up.', 'Sit back as if into a chair until thighs are nearly parallel.', 'Weight in the heels, chest lifted. Hold and breathe.'], x: 'Knees shooting forward and heels lifting.' },
    bhujangasana:{ name: 'Cobra pose', sk: 'Bhujangasana', e: '🐍', hold: 20, why: 'Opens the chest and strengthens the lower back — undoes slouching over the phone.', s: ['Lie on your belly, palms under the shoulders.', 'Inhale and lift the chest using the back muscles; elbows stay slightly bent and close.', 'Shoulders away from the ears. Hold, exhale down.'], x: 'Pushing up with straight arms and crunching the lower back.' },
    dhanurasana: { name: 'Bow pose', sk: 'Dhanurasana', e: '🏹', hold: 15, why: 'Strong backbend for the spine, chest and shoulders. Traditionally said to stimulate digestion and appetite.', s: ['Lie on your belly, bend the knees.', 'Hold your ankles from the outside.', 'Inhale, kick the feet back and lift chest and thighs. Hold, then release slowly.'], x: 'Doing it right after a meal — wait 3 hours.' },
    paschimottan:{ name: 'Seated forward bend', sk: 'Paschimottanasana', e: '🙇', hold: 40, why: 'Stretches hamstrings and the lower back; calms the mind. Good after leg days.', s: ['Sit with legs straight together.', 'Inhale, arms up; exhale, hinge from the hips and reach for the shins or feet.', 'Keep the back long. Breathe and relax deeper with each exhale.'], x: 'Rounding the back to touch the toes. Bend the knees if needed.' },
    vajrasana:   { name: 'Thunderbolt pose', sk: 'Vajrasana', e: '⚡', hold: 300, why: 'The only asana done AFTER a meal. 5 minutes after lunch/dinner helps digestion and reduces bloating — useful when eating 3,000 kcal a day.', s: ['Kneel, big toes touching, heels apart.', 'Sit back on the heels, spine straight, hands on the knees.', 'Breathe slowly through the nose for 5 minutes.'], x: 'Forcing it with painful knees — put a folded towel under the ankles.' },
    balasana:    { name: "Child's pose", sk: 'Balasana', e: '🧎', hold: 60, why: 'Deep rest for the back and shoulders between hard sets or before sleep.', s: ['Kneel, sit back on the heels.', 'Fold forward, forehead on the floor, arms stretched in front.', 'Breathe into the back for 1 minute.'], x: 'None — this is a resting pose. Widen the knees if the belly is full.' },
    marjari:     { name: 'Cat-cow', sk: 'Marjariasana-Bitilasana', e: '🐈', hold: 60, why: 'Mobilises the whole spine. Perfect warm-up before push-ups and rows.', s: ['On hands and knees: wrists under shoulders, knees under hips.', 'Inhale: drop the belly, lift chest and head (cow).', 'Exhale: round the back, tuck chin and tailbone (cat). 10 slow rounds.'], x: 'Moving only the neck — move the whole spine.' },
    adhomukha:   { name: 'Downward dog', sk: 'Adho Mukha Svanasana', e: '🐕', hold: 30, why: 'Strengthens shoulders and stretches calves and hamstrings in one pose.', s: ['From hands and knees, lift the hips up and back into an inverted V.', 'Press the floor away, head between the arms.', 'Pedal the heels toward the floor. Hold.'], x: 'Rounding the back — bend the knees to keep the spine long.' },
    naukasana:   { name: 'Boat pose', sk: 'Naukasana', e: '⛵', hold: 20, why: 'Core strength without crunches — a solid base for every lift.', s: ['Sit with knees bent, lean back slightly.', 'Lift the feet, then straighten the legs to 45°.', 'Arms forward, parallel to the floor. Hold 3 × 20 s.'], x: 'Rounding the back and collapsing the chest.' },
    malasana:    { name: 'Garland squat', sk: 'Malasana', e: '🙏', hold: 45, why: 'Deep Indian squat — opens hips and ankles so your regular squats get deeper.', s: ['Feet wider than hips, toes out.', 'Squat all the way down, heels on the floor if possible.', 'Palms together, elbows pressing the knees apart. Chest up.'], x: 'Heels lifting — put a folded towel under them.' },
    shavasana:   { name: 'Corpse pose', sk: 'Shavasana', e: '😌', hold: 300, why: 'Total relaxation. Lowers stress hormones that eat into muscle and appetite.', s: ['Lie on your back, feet apart, arms away from the body, palms up.', 'Close your eyes and let the body feel heavy.', 'Breathe naturally. Stay 5 minutes.'], x: 'Falling asleep is fine at night — but in the morning, set a timer.' },
    pawanmukta:  { name: 'Wind-relieving pose', sk: 'Pawanmuktasana', e: '💨', hold: 30, why: 'Releases gas and bloating from big meals; massages the lower back.', s: ['Lie on your back.', 'Bend both knees, hug them to the chest.', 'Optionally lift the head toward the knees. Hold, breathe, release.'], x: 'Doing it on a full stomach — wait at least 2 hours after eating.' },
    sukhasana:   { name: 'Easy seat + Anulom Vilom', sk: 'Sukhasana · अनुलोम विलोम', e: '🧘', hold: 180, why: 'Classic pranayama posture. 3 minutes of alternate-nostril breathing improves focus before studying.', s: ['Sit cross-legged, spine tall, hands on the knees.', 'Close the right nostril with the thumb, inhale through the left.', 'Close the left with the ring finger, exhale through the right. Inhale right, exhale left. Continue.'], x: 'Slouching — sit on a folded blanket so the hips are above the knees.' },
    bridge:      { name: 'Bridge pose', sk: 'Setu Bandhasana', e: '🌉', hold: 30, why: 'Opens the chest, strengthens glutes and the lower back.', s: ['Lie on your back, knees bent, feet flat.', 'Lift the hips, interlock the fingers under the back.', 'Hold and breathe, then roll down slowly.'], x: 'Turning the head while in the pose.' },
    dand:        { name: 'Hindu push-ups (Dand)', sk: 'दंड', e: '🤸', hold: 0, reps: '8–15', why: 'The akhada (Indian wrestler) classic. Works chest, shoulders, triceps AND spine mobility in one flowing rep.', s: ['Start in downward dog, hands shoulder-width, feet wider.', 'Bend the arms and swoop the chest forward close to the floor, like diving under a fence.', 'Push up into cobra, hips low, looking up.', 'Push the hips back up to downward dog. That is 1 rep.'], x: 'Letting the lower back collapse at the bottom — keep the abs tight.' },
    baithak:     { name: 'Hindu squats (Baithak)', sk: 'बैठक', e: '🦵', hold: 0, reps: '20–50', why: 'Wrestler squats on the toes with an arm swing — builds leg endurance and burns out the quads without any weight.', s: ['Stand with feet shoulder-width, arms forward.', 'Squat down onto the balls of your feet, swinging the arms back.', 'Stand up, swinging the arms forward. Breathe out on the way up.', 'Keep a steady rhythm — about 1 rep per 2 seconds.'], x: 'Bouncing hard on sore knees. Do it on a mat or carpet.' },
  };
  Object.keys(YOGA).forEach(k => { Fig.FORM[k] = Fig.FORM[k] || { s: YOGA[k].s, x: YOGA[k].x }; });

  /* Daily flows: morning (energy), post-meal (digestion), night (recovery). Doses: [key, seconds or rounds/reps] */
  const FLOWS = {
    sunrise:  { name: 'Sunrise flow', e: '🌅', when: 'Morning, empty stomach', list: [['marjari', 45], ['surya', 3], ['tadasana', 30], ['vrikshasana', 30], ['bhujangasana', 20], ['adhomukha', 30], ['sukhasana', 180]] },
    power:    { name: 'Leg-day yoga', e: '🦵', when: 'Morning, empty stomach', list: [['surya', 3], ['utkatasana', 30], ['virabhadra', 30], ['malasana', 45], ['naukasana', 20], ['balasana', 45], ['sukhasana', 120]] },
    recovery: { name: 'Recovery flow (rest day)', e: '🌿', when: 'Rest-day morning', list: [['marjari', 60], ['surya', 5], ['malasana', 45], ['paschimottan', 45], ['dhanurasana', 15], ['bridge', 30], ['balasana', 60], ['sukhasana', 180]] },
    desi:     { name: 'Akhada finisher', e: '🤸', when: 'After your workout (optional)', list: [['dand', 10], ['baithak', 30], ['balasana', 45]] },
    digest:   { name: 'After-meal Vajrasana', e: '⚡', when: 'Right after lunch or dinner', list: [['vajrasana', 300]] },
    night:    { name: 'Bedtime unwind', e: '🌙', when: 'Before sleep, 2 h after dinner', list: [['pawanmukta', 30], ['paschimottan', 40], ['bridge', 30], ['shavasana', 300]] },
  };
  // weekday (Mon=0) -> morning flow, matched to the workout split
  const MORNING = ['sunrise', 'power', 'recovery', 'sunrise', 'power', 'sunrise', 'recovery'];

  const flowMinutes = (id, phase = 0) => Math.round(FLOWS[id].list.reduce((a, [k, d]) => a + (k === 'surya' ? (d + phase) * 60 : YOGA[k].hold ? d * (YOGA[k].unit === 'side' ? 2 : 1) : d * 3), 0) / 60);
  window.YOGA = YOGA; window.FLOWS = FLOWS; window.MORNING_FLOW = MORNING; window.flowMinutes = flowMinutes;
})();
