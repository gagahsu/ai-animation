  // SCORE BODY — ch04-prompt-formula (inside buildScore(); see kit/score-head.js).
  // 8-bit RPG chiptune @ 120 BPM. Thin at the start, fuller toward the shields, a breath at 68.4-73.0,
  // a full drop at 112.2-112.95 (silence before the payoff), then the loudest hit of the piece at 112.95.
  const T = TIMELINE, cu = T.cues;
  const chip = (t, n, vel, dur = 0.12, pan = 0, type = 'square', cut = 2800) => {
    if (t >= DURATION - 0.1) return;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut;
    const g = ac.createGain(); env(g, t, 0.004, vel, dur);
    osc(type, typeof n === 'number' ? n : nz(n), t, t + dur + 0.05).connect(lp); lp.connect(g); out(g, pan, 0.1);
  };
  const tri = (t, n, vel, dur = 0.35) => {
    if (t >= DURATION - 0.1) return;
    const g = ac.createGain(); env(g, t, 0.005, vel, dur);
    osc('triangle', nz(n), t, t + dur + 0.05).connect(g); out(g, 0, 0);
  };
  const hat = (t, vel) => { if (t < DURATION - 0.2) noiseHit(t, 0.025, 'highpass', 7200, 0.8, vel, 0.1); };
  const coin = (t, hi = 'E6') => { chip(t, 'B5', 0.055, 0.06, 0.15); chip(t + 0.065, hi, 0.06, 0.22, 0.15); };
  const stab = (t, vel = 0.07) => { chip(t, 'C5', vel, 0.2, 0, 'square', 3400); chip(t, 'G5', vel, 0.2, 0, 'square', 3400); tri(t, 'C3', vel * 1.6, 0.3); noiseHit(t, 0.06, 'lowpass', 900, 0.8, vel * 1.2, 0); };
  const fanfare = (t, big = 1) => {
    [['C5', 0, 0.12], ['E5', 0.12, 0.12], ['G5', 0.24, 0.12], ['C6', 0.38, 1.2]].forEach(([n, dt, d]) => chip(t + dt, n, 0.09 * big, d, 0, 'square', 3800));
    [['E6', 0.38, 1.2], ['G6', 0.38, 1.2]].forEach(([n, dt, d]) => chip(t + dt, n, 0.05 * big, d, 0, 'square', 4200));
    tri(t, 'C2', 0.18 * big, 1.6); tri(t + 0.38, 'C3', 0.18 * big, 1.6);
    noiseHit(t, 0.12, 'lowpass', 1400, 0.7, 0.16 * big, 0);
  };

  // ---- MUSIC BUS (ducked under the voice by export)
  to = 'm';
  const chords = [
    ['C3', ['C4', 'E4', 'G4', 'B4']], ['G2', ['B3', 'D4', 'G4', 'B4']], ['A2', ['C4', 'E4', 'A4', 'C5']], ['E2', ['B3', 'E4', 'G4', 'B4']],
    ['F2', ['A3', 'C4', 'F4', 'A4']], ['C3', ['G3', 'C4', 'E4', 'G4']], ['D2', ['A3', 'D4', 'F4', 'A4']], ['G2', ['B3', 'D4', 'F4', 'G4']],
  ];
  const mel = [
    [0, 'E5', 0.22], [0.5, 'G5', 0.22], [1.0, 'A5', 0.4], [2.0, 'G5', 0.22], [2.5, 'E5', 0.22], [3.0, 'D5', 0.45],
    [4.0, 'D5', 0.22], [4.5, 'E5', 0.22], [5.0, 'G5', 0.4], [6.0, 'B4', 0.4], [7.0, 'D5', 0.45],
    [8.0, 'C5', 0.22], [8.5, 'E5', 0.22], [9.0, 'A5', 0.4], [10.0, 'G5', 0.22], [10.5, 'E5', 0.22], [11.0, 'C5', 0.45],
    [12.0, 'B4', 0.22], [12.5, 'D5', 0.22], [13.0, 'E5', 0.6], [14.5, 'G5', 0.22], [15.0, 'E5', 0.45],
  ];
  const QUIET0 = cu.quiet, QUIET1 = cu.equip;      // full silence of the music bus
  const BREATH0 = 68.4, BREATH1 = 73.0;            // bass only
  const bars = Math.floor(QUIET0 / 2.0);
  for (let bar = 0; bar < bars; bar++) {
    const tBar = bar * 2.0, [bass, arp] = chords[bar % chords.length];
    const inBreath = tBar >= BREATH0 - 0.01 && tBar < BREATH1;
    const lvl = tBar < 13.3 ? 0.7 : 1;
    for (let b = 0; b < 4; b++) if (tBar + b * BEAT < QUIET0) tri(tBar + b * BEAT, bass, (inBreath ? 0.07 : 0.11) * lvl, 0.32);
    if (!inBreath) for (let s = 0; s < 8; s++) if (tBar + s * E8 < QUIET0) chip(tBar + s * E8, arp[s % 4], 0.026 * lvl, 0.09, (s % 2 ? 0.15 : -0.15), 'square', 2200);
    if (tBar >= 27.4 && !inBreath) { hat(tBar + 0.5, 0.014); hat(tBar + 1.5, 0.014); }
    if (tBar >= 73.0) { hat(tBar + 0.25, 0.01); hat(tBar + 1.25, 0.01); }
  }
  for (let lp = 0; lp * 16.0 < QUIET0; lp++) {
    const base = lp * 16.0;
    for (const [dt, note, d] of mel) {
      const t = base + dt;
      if (t < 59.8 || (t >= BREATH0 && t < BREATH1) || t >= QUIET0 - 0.3) continue;
      chip(t, note, t >= 73 ? 0.04 : 0.03, d, 0.05, 'square', 2600);
    }
  }
  // sustained pad under the final payoff (starts after the silence)
  tri(QUIET1, 'C3', 0.07, 2.2); tri(QUIET1, 'G3', 0.05, 2.2);

  // ---- SFX BUS
  to = 's';
  blip(cu.newClick, 1200, 800, 0.05, 0.05);
  [cu.task1, cu.task2, cu.task3].forEach((t, i) => blip(t, 880 + i * 160, 1320 + i * 160, 0.06, 0.04));
  coin(cu.slipIn); blip(cu.aha, 660, 990, 0.08, 0.045);
  blip(cu.mdDrag, 500, 900, 0.1, 0.04); coin(cu.mdLand, 'G6');
  [cu.n1, cu.n2, cu.n3, cu.n4, cu.n5].forEach((t, i) => blip(t, 700 + i * 110, 900 + i * 110, 0.05, 0.04));
  [['f1e', 'E6'], ['f2e', 'G6'], ['f3e', 'A6'], ['f4e', 'B6'], ['f5e', 'C7']].forEach(([k, n]) => { noiseHit(cu[k], 0.05, 'lowpass', 700, 0.8, 0.05, 0); coin(cu[k] + 0.02, n); });
  sweep(cu.sendGo - 0.1, cu.think, 0.02, 400, 1800, 0);
  [cu.out1, cu.out2, cu.out3].forEach((t) => coin(t));
  blip(cu.ask, 900, 1250, 0.06, 0.04);
  blip(cu.invIn, 523, 784, 0.12, 0.04);
  // four shields: a hit each, growing
  [[cu.s1, 0.06], [cu.s2, 0.07], [cu.s3, 0.08], [cu.s4, 0.09]].forEach(([t, v]) => stab(t, v));
  [75.6, 76.4, 77.2, 78.0, 78.8].forEach((t) => blip(t, 600, 480, 0.04, 0.03));
  [79.5, 80.4, 81.3, 82.2, 83.0].forEach((t, i) => blip(t, 300 + i * 40, 260, 0.05, 0.03));
  sweep(84.3, 90.0, 0.015, 300, 1200, 0);
  blip(88.4, 700, 160, 0.3, 0.05);
  noiseHit(cu.hitCache, 0.25, 'highpass', 2400, 0.8, 0.07, 0); blip(cu.hitCache, 800, 120, 0.3, 0.06);
  sweep(cu.drain, cu.drain + 3.2, 0.02, 1400, 200, 0);
  coin(cu.swordShine, 'G6');
  // silence 112.2 → 112.95, then the loudest hit of the piece
  fanfare(cu.equip, 1.5);
