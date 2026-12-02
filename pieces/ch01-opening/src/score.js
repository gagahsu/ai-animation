  // SCORE BODY — ch01-opening (inside buildScore(); see kit/score-head.js).
  // 16-bit RPG adventure Chiptune in C Major @ 120 BPM (74.5s) + crisp RPG UI SFX cues.
  const T = TIMELINE, cu = T.cues;
  const chip = (t, n, vel, dur = 0.12, pan = 0, type = 'square', cut = 2800) => {
    if (t >= DURATION - 0.15) return;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut;
    const g = ac.createGain(); env(g, t, 0.004, vel, dur);
    osc(type, typeof n === 'number' ? n : nz(n), t, t + dur + 0.05).connect(lp); lp.connect(g); out(g, pan, 0.1);
  };
  const tri = (t, n, vel, dur = 0.35) => {
    if (t >= DURATION - 0.15) return;
    const g = ac.createGain(); env(g, t, 0.005, vel, dur);
    osc('triangle', nz(n), t, t + dur + 0.05).connect(g); out(g, 0, 0);
  };
  const hat = (t, vel) => { if (t < DURATION - 0.2) noiseHit(t, 0.025, 'highpass', 7200, 0.8, vel, 0.1); };
  const coin = (t) => { chip(t, 'B5', 0.055, 0.06, 0.15); chip(t + 0.065, 'E6', 0.06, 0.22, 0.15); };
  const fanfare = (t) => {
    [['C5', 0, 0.12], ['E5', 0.12, 0.12], ['G5', 0.24, 0.12], ['C6', 0.38, 0.55]].forEach(([n, dt, d]) => {
      chip(t + dt, n, 0.075, d, 0, 'square', 3600);
    });
    tri(t + 0.38, 'C3', 0.14, 0.65);
  };

  // ---- MUSIC BUS (8-bar RPG town loop across 74.5s; export ducks this under voice.wav)
  to = 'm';
  const chords = [
    ['C3', ['C4', 'E4', 'G4', 'B4']],
    ['G2', ['B3', 'D4', 'G4', 'B4']],
    ['A2', ['C4', 'E4', 'A4', 'C5']],
    ['E2', ['B3', 'E4', 'G4', 'B4']],
    ['F2', ['A3', 'C4', 'F4', 'A4']],
    ['C3', ['G3', 'C4', 'E4', 'G4']],
    ['D2', ['A3', 'D4', 'F4', 'A4']],
    ['G2', ['B3', 'D4', 'F4', 'G4']],
  ];
  const mel = [
    [0, 'E5', 0.22], [0.5, 'G5', 0.22], [1.0, 'A5', 0.4], [2.0, 'G5', 0.22], [2.5, 'E5', 0.22], [3.0, 'D5', 0.45],
    [4.0, 'D5', 0.22], [4.5, 'E5', 0.22], [5.0, 'G5', 0.4], [6.0, 'B4', 0.4], [7.0, 'D5', 0.45],
    [8.0, 'C5', 0.22], [8.5, 'E5', 0.22], [9.0, 'A5', 0.4], [10.0, 'G5', 0.22], [10.5, 'E5', 0.22], [11.0, 'C5', 0.45],
    [12.0, 'B4', 0.22], [12.5, 'D5', 0.22], [13.0, 'E5', 0.6], [14.5, 'G5', 0.22], [15.0, 'E5', 0.45],
  ];
  const totalBars = Math.floor((DURATION - 1.0) / 2.0);
  for (let bar = 0; bar < totalBars; bar++) {
    const tBar = bar * 2.0;
    const [bass, arp] = chords[bar % chords.length];
    const fade = tBar > DURATION - 4.0 ? clamp((DURATION - tBar) / 4.0) : 1;
    // Triangle bass on quarter notes
    for (let b = 0; b < 4; b++) tri(tBar + b * BEAT, bass, 0.11 * fade, 0.32);
    // Soft pulse arpeggio on 8ths
    for (let s = 0; s < 8; s++) chip(tBar + s * E8, arp[s % 4], 0.026 * fade, 0.09, (s % 2 ? 0.15 : -0.15), 'square', 2200);
    // Gentle hi-hat on offbeats
    hat(tBar + 0.5, 0.014 * fade);
    hat(tBar + 1.5, 0.014 * fade);
  }
  // Light lead melody every 16s loop
  for (let lp = 0; lp * 16.0 < DURATION - 2.0; lp++) {
    const base = lp * 16.0;
    const gain = (lp === 0 || lp === 4) ? 0.042 : 0.028;
    for (const [dt, note, d] of mel) {
      if (base + dt < DURATION - 2.0) chip(base + dt, note, gain, d, 0.05, 'square', 2600);
    }
  }

  // ---- SFX BUS (RPG blips, chimes, transitions, party fanfare)
  to = 's';
  blip(cu.c1, 880, 1320, 0.06, 0.04);
  blip(cu.c2, 980, 1480, 0.06, 0.04);
  blip(cu.c3, 1100, 1760, 0.08, 0.05);
  coin(cu.banner);
  blip(cu.heroIn, 660, 990, 0.08, 0.045);
  blip(cu.panic, 520, 220, 0.16, 0.055);
  coin(cu.questIn);
  blip(cu.feat1, 900, 1350, 0.06, 0.04);
  blip(cu.feat2, 1050, 1580, 0.06, 0.04);
  sweep(cu.ovIn - 0.25, cu.ovIn, 0.015, 500, 2600, 0);
  blip(cu.ov1, 784, 1046, 0.06, 0.04);
  blip(cu.ov2, 880, 1175, 0.06, 0.04);
  blip(cu.ov3, 988, 1318, 0.06, 0.04);
  coin(cu.feIn);
  coin(cu.beIn);
  coin(cu.dbIn);
  fanfare(cu.partyIn);
  coin(cu.claudeIn);
