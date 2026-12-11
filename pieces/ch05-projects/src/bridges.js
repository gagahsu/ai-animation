// =====================================================================
//  ERAS, CAMERAS, BRIDGES — ch05-projects (one era, no morphs, a hard-cut-free continuous scene)
// =====================================================================
const ERA_BG = [PAL.paper];
function pieceCam(era, t) {   // slow pushes keep long holds alive; each resets with its scene
  if (t < 11.4) return push(t, 0.5, 11.4, { z: 1.05, p: [960, 500], to: [960, 500] });
  if (t < 23.5) return push(t, 11.4, 23.5, { z: 1.04, p: [960, 520], to: [960, 520] });
  return push(t, 24.2, 34.5, { z: 1.04, p: [860, 500], to: [860, 500] });
}
const BRIDGES = [];
