// =====================================================================
//  ERAS, RESOLUTIONS, CAMERAS, BRIDGES — ch01-opening (1920x1080, 16:9)
//  Every era uses 320x180 (6px per pixel — exact divisor of 1920x1080) with subtle CRT scanlines & vignette.
// =====================================================================
const ERA_BG = ['#14101e', '#14101e', '#14101e', '#14101e', '#14101e', '#14101e', '#14101e', '#14101e'];
const ERA_RES = [
  [320, 180], [320, 180], [320, 180], [320, 180],
  [320, 180], [320, 180], [320, 180], [320, 180],
];
const ERA_POST = ERA_RES.map(() => ({ scan: 0.14, vignette: 0.28 }));
function pieceCam() { return null; }   // pixel art moves world objects on integer pixels, not camera zoom
const BRIDGES = [];
