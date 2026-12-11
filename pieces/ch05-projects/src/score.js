  // SCORE BODY — ch05-projects (inside buildScore(); see kit/score-head.js). Quiet synth, 120 BPM.
  // Calm pad all the way; repeated plucks sink in pitch while windows pile up; a full stop 23.4-24.1;
  // the loudest hit is the chime when the base rises (24.12, in the pause before the narration names it)
  // with a smaller one when the LED lights (27.86).
  const T = TIMELINE, q = T.cues;
  to = 'm';
  pad(0.0, 11.5, ['D3', 'A3', 'E4'], 0.028, { type: 'triangle', cut: 1400, att: 0.8, rel: 0.5, send: 0.5 });
  pad(11.4, 23.4, ['B2', 'F#3', 'D4'], 0.03, { type: 'triangle', cut: 1200, att: 0.6, rel: 0.3, send: 0.5 });
  // silence 23.4 - 24.1 (nothing on the music bus)
  pad(24.1, 26.9, ['G2', 'D3', 'B3'], 0.022, { type: 'triangle', cut: 1500, att: 0.5, rel: 0.5, send: 0.5 });
  // silence 26.9 - 27.86, then the loudest hit and a full pad at the LED
  pad(27.86, 36.1, ['G2', 'D3', 'B3', 'D4', 'G4'], 0.05, { type: 'triangle', cut: 2200, att: 0.3, rel: 1.6, send: 0.6 });
  pluck(q.mug, nz('A4'), 0.12, 0.1, 0.6, 2200, 0.35);
  [q.w1, q.w2, q.w3].forEach((t, i) => pluck(t, nz(['E4', 'D4', 'C4'][i]), 0.1, -0.1 + i * 0.1, 0.5, 2000, 0.3));
  [q.angular, q.spring, q.mysql].forEach((t, i) => pluck(t, nz(['E4', 'D4', 'C4'][i]), 0.09, 0.1, 0.4, 1800, 0.3));
  chime(q.base, [nz('G5'), nz('D6'), nz('B5')], 0.08, 0);
  chime(q.led, [nz('B5'), nz('D6'), nz('G6')], 0.22, 0);
  sweep(q.led - 0.5, q.led, 0.02, 300, 1800, 0);
  to = 's';
  for (let i = 0; i < 12; i++) blip(q.tiles + i * 0.17, 900 + i * 90, 700, 0.03, 0.02, i % 2 ? 0.2 : -0.2);          // tiles rising
  [q.doc1, q.doc2, q.doc3].forEach((t, i) => blip(t + 0.35, 700 - i * 90, 400, 0.08, 0.05));                         // docs landing
  [q.again1, q.again1 + 0.16, q.again1 + 0.32, q.again2, q.again2 + 0.16, q.again2 + 0.32].forEach((t) => blip(t, 1500, 900, 0.04, 0.03));
  for (let i = 0; i < 3; i++) blip(q.docsIn + 0.3 + i * 0.28, 800, 500, 0.06, 0.04);
  for (let i = 0; i < 3; i++) blip(q.blocksIn + 0.35 + i * 0.4, 600, 330, 0.09, 0.06);
  sweep(q.sink - 0.1, q.sink + 0.5, 0.01, 1800, 300, 0);
