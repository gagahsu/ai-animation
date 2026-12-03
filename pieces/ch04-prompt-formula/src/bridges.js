// =====================================================================
//  ERAS, RESOLUTIONS, CAMERAS, BRIDGES — ch04-prompt-formula (1920x1080, 16:9)
//  Every era uses 320x180 (6px per pixel) with subtle CRT scanlines & vignette, same as Ch 1.
// =====================================================================
const ERA_BG = ERA_LIST.map(() => '#14101e');
const ERA_RES = ERA_LIST.map(() => [320, 180]);
const ERA_POST = ERA_RES.map(() => ({ scan: 0.14, vignette: 0.28 }));
function pieceCam() { return null; }   // pixel art moves objects on integer pixels, not camera zoom
const BRIDGES = [];
