import * as THREE from 'three';

type TextureCache = Partial<{
  carpet: THREE.CanvasTexture;
  hardwood: THREE.CanvasTexture;
  kitchenTile: THREE.CanvasTexture;
  wallpaperBedroom: THREE.CanvasTexture;
  wallpaperLiving: THREE.CanvasTexture;
  wallpaperKitchen: THREE.CanvasTexture;
  tvScreen: THREE.CanvasTexture;
  poster: THREE.CanvasTexture;
  windowView: THREE.CanvasTexture;
  wicker: THREE.CanvasTexture;
  duvetBlue: THREE.CanvasTexture;
  duvetYellow: THREE.CanvasTexture;
  rugPattern: THREE.CanvasTexture;
  trampolineMat: THREE.CanvasTexture;
  brickFireplace: THREE.CanvasTexture;
  ballBump: THREE.CanvasTexture;
  gamingScreen: THREE.CanvasTexture;
  cardboard: THREE.CanvasTexture;
  subwayTile: THREE.CanvasTexture;
  hallwayRug: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
}>;

const cache: TextureCache = {};

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getCarpetTexture(): THREE.CanvasTexture {
  if (cache.carpet) return cache.carpet;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#e7d2b5';
  ctx.fillRect(0, 0, 256, 256);

  // Soft plush shag fiber tufts
  for (let i = 0; i < 4800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const shade = Math.random();
    ctx.fillStyle =
      shade < 0.33
        ? 'rgba(210, 182, 146, 0.55)'
        : shade < 0.66
        ? 'rgba(248, 236, 218, 0.5)'
        : 'rgba(190, 160, 124, 0.42)';
    ctx.fillRect(x, y, 2.5, 4.5);
  }
  cache.carpet = finishTexture(c, 7, 8);
  return cache.carpet;
}

export function getHardwoodTexture(repeatX = 5, repeatY = 6): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#ba7c46';
  ctx.fillRect(0, 0, 512, 512);

  const plankRows = 8;
  const rowH = 512 / plankRows;
  const tones = ['#c8894e', '#b8763e', '#d1955a', '#ad6c35', '#c38348'];

  for (let r = 0; r < plankRows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 140 + (r * 53) % 120;
    for (let seg = -1; seg <= 2; seg++) {
      const x = seg * 256 + offset;
      ctx.fillStyle = tones[(r * 3 + seg + 5) % tones.length];
      ctx.fillRect(x, y, 256, rowH);

      // Subtle wood grain streaks
      for (let g = 0; g < 16; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(92, 46, 14, 0.08)' : 'rgba(255, 226, 186, 0.07)';
        ctx.fillRect(x, y + (g / 16) * rowH, 256, 2);
      }

      // Plank seams
      ctx.strokeStyle = 'rgba(72, 36, 12, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 256, rowH);
    }
  }
  return finishTexture(c, repeatX, repeatY);
}

export function getKitchenTileTexture(): THREE.CanvasTexture {
  if (cache.kitchenTile) return cache.kitchenTile;
  const [c, ctx] = makeCanvas(256, 256);
  const half = 128;
  const colors = ['#f8fafc', '#dbeafe'];
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      ctx.fillStyle = colors[(gx + gy) % 2];
      ctx.fillRect(gx * half, gy * half, half, half);
      // Subtle ceramic specular highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(gx * half + 6, gy * half + 6, half - 18, 10);
      // Grout border
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.strokeRect(gx * half + 2, gy * half + 2, half - 4, half - 4);
    }
  }
  cache.kitchenTile = finishTexture(c, 7, 7);
  return cache.kitchenTile;
}

export function getWallpaperTexture(base: string, stripe: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = stripe;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 12, 256);
  }
  // Subtle plaster grain
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  return finishTexture(c, 6, 2);
}

export function getTvScreenTexture(): THREE.CanvasTexture {
  if (cache.tvScreen) return cache.tvScreen;
  const [c, ctx] = makeCanvas(512, 288);

  // Sunny sky backdrop of a live Golf Broadcast on the 65" OLED TV!
  const sky = ctx.createLinearGradient(0, 0, 0, 170);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 288);

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(110, 62, 24, 0, Math.PI * 2);
  ctx.arc(135, 58, 28, 0, Math.PI * 2);
  ctx.arc(160, 64, 20, 0, Math.PI * 2);
  ctx.fill();

  // Rolling emerald golf hills
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.ellipse(150, 255, 240, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(370, 265, 260, 125, 0, 0, Math.PI * 2);
  ctx.fill();

  // Green & Flagstick
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.ellipse(330, 210, 95, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(344, 122, 4, 88);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(348, 122);
  ctx.lineTo(388, 134);
  ctx.lineTo(348, 146);
  ctx.closePath();
  ctx.fill();

  // Crisp Broadcast HUD bug
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(18, 18, 178, 38);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(18, 18, 10, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('LIVE · PRO GOLF', 36, 43);

  // Lower third ticker
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fillRect(0, 246, 512, 42);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('4K OLED · DO NOT HIT WITH GOLF BALLS', 22, 272);

  cache.tvScreen = finishTexture(c, 1, 1);
  return cache.tvScreen;
}

export function getWindowViewTexture(): THREE.CanvasTexture {
  if (cache.windowView) return cache.windowView;
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.65, '#bae6fd');
  grad.addColorStop(1, '#dcfce7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Sun
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(204, 48, 24, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(64, 74, 20, 0, Math.PI * 2);
  ctx.arc(88, 70, 24, 0, Math.PI * 2);
  ctx.arc(110, 76, 18, 0, Math.PI * 2);
  ctx.fill();

  // Backyard stylized trees silhouette
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(44, 218, 52, 0, Math.PI * 2);
  ctx.arc(122, 230, 56, 0, Math.PI * 2);
  ctx.arc(212, 214, 58, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal glass reflection glint
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(100, 0);
  ctx.lineTo(140, 0);
  ctx.lineTo(0, 80);
  ctx.closePath();
  ctx.fill();

  cache.windowView = finishTexture(c, 1, 1);
  return cache.windowView;
}

export function getPosterTexture(): THREE.CanvasTexture {
  if (cache.poster) return cache.poster;
  const [c, ctx] = makeCanvas(256, 320);
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, '#4c1d95');
  grad.addColorStop(0.55, '#ec4899');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 320);

  // Retro synthwave sun
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(128, 150, 62, 0, Math.PI * 2);
  ctx.fill();

  // Sun stripes
  ctx.fillStyle = '#ec4899';
  for (let y = 152; y < 210; y += 14) {
    ctx.fillRect(62, y, 132, 5);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEND IT!', 128, 282);

  cache.poster = finishTexture(c, 1, 1);
  return cache.poster;
}

export function getWickerTexture(): THREE.CanvasTexture {
  if (cache.wicker) return cache.wicker;
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#7c3aed';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      const alt = ((x + y) / 16) % 2 === 0;
      ctx.fillStyle = alt ? '#a78bfa' : '#8b5cf6';
      ctx.fillRect(x + 1, y + 1, 14, 14);
      ctx.strokeStyle = '#5b21b6';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 1, y + 1, 14, 14);
    }
  }
  cache.wicker = finishTexture(c, 4, 2);
  return cache.wicker;
}

export function getDuvetTexture(primary: string, stripe: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = stripe;
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 10);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  return finishTexture(c, 2, 3);
}

export function getTrampolineMatTexture(): THREE.CanvasTexture {
  if (cache.trampolineMat) return cache.trampolineMat;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle bounce mesh grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  // Bullseye bounce ring
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(128, 128, 24, 0, Math.PI * 2);
  ctx.fill();
  cache.trampolineMat = finishTexture(c, 1, 1);
  return cache.trampolineMat;
}

export function getBrickTexture(): THREE.CanvasTexture {
  if (cache.brickFireplace) return cache.brickFireplace;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#cbd5e1'; // mortar
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const h = 256 / rows;
  const palette = ['#9a3412', '#b45309', '#c2410c', '#7c2d12', '#a16207'];
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 32;
    for (let x = -64; x < 320; x += 64) {
      ctx.fillStyle = palette[(r * 3 + Math.abs(x)) % palette.length];
      ctx.fillRect(x + off + 3, r * h + 3, 58, h - 6);
    }
  }
  cache.brickFireplace = finishTexture(c, 2, 2);
  return cache.brickFireplace;
}

export function getGolfBallBumpTexture(): THREE.CanvasTexture {
  if (cache.ballBump) return cache.ballBump;
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 8; y < 128; y += 14) {
    const rowOff = (Math.floor(y / 14) % 2) * 7;
    for (let x = 0; x < 256; x += 14) {
      const grad = ctx.createRadialGradient(x + rowOff, y, 1, x + rowOff, y, 5);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x + rowOff, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  cache.ballBump = finishTexture(c, 1, 1, false);
  return cache.ballBump;
}

export function getGamingScreenTexture(): THREE.CanvasTexture {
  if (cache.gamingScreen) return cache.gamingScreen;
  const [c, ctx] = makeCanvas(512, 288);
  const bg = ctx.createLinearGradient(0, 0, 512, 288);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#312e81');
  bg.addColorStop(1, '#701a75');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 288);

  // Neon horizon racing grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 2;
  for (let y = 155; y <= 288; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(256 + i * 18, 155);
    ctx.lineTo(256 + i * 74, 288);
    ctx.stroke();
  }

  // Synth sun & racing track chevron
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(256, 118, 48, 0, Math.PI * 2);
  ctx.fill();

  // Corner HUD bars
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(20, 20, 145, 16);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(20, 44, 105, 10);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(360, 20, 130, 26);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('TURBO +240', 372, 38);

  cache.gamingScreen = finishTexture(c, 1, 1);
  return cache.gamingScreen;
}

export function getCardboardTexture(): THREE.CanvasTexture {
  if (cache.cardboard) return cache.cardboard;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c89b65';
  ctx.fillRect(0, 0, 256, 256);

  // Corrugated fiber lines
  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(120, 72, 24, 0.1)' : 'rgba(255, 232, 196, 0.08)';
    ctx.fillRect(0, y, 256, 2);
  }

  // Clear/tan packing tape strip down middle
  ctx.fillStyle = 'rgba(245, 217, 158, 0.55)';
  ctx.fillRect(104, 0, 48, 256);
  ctx.strokeStyle = 'rgba(161, 98, 7, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(104, 0, 48, 256);

  // Printed shipping stamp & arrows
  ctx.fillStyle = '#451a03';
  ctx.fillRect(24, 188, 52, 40);
  ctx.fillStyle = '#c89b65';
  ctx.fillRect(30, 194, 40, 28);
  ctx.fillStyle = '#451a03';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('FORT', 34, 212);

  cache.cardboard = finishTexture(c, 1, 1);
  return cache.cardboard;
}

export function getSubwayTileTexture(): THREE.CanvasTexture {
  if (cache.subwayTile) return cache.subwayTile;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#cbd5e1'; // grout
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  const tileW = 64;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 32;
    for (let x = -64; x < 320; x += tileW) {
      ctx.fillStyle = (r + x / tileW) % 3 === 0 ? '#f8fafc' : '#ffffff';
      ctx.fillRect(x + off + 2, r * rowH + 2, tileW - 4, rowH - 4);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.fillRect(x + off + 4, r * rowH + rowH - 7, tileW - 8, 3);
    }
  }
  cache.subwayTile = finishTexture(c, 5, 2);
  return cache.subwayTile;
}

export function getHallwayRugTexture(): THREE.CanvasTexture {
  if (cache.hallwayRug) return cache.hallwayRug;
  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#9f1239';
  ctx.fillRect(0, 0, 256, 512);

  // Gold woven trim border
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, 228, 484);
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, 200, 456);

  // Geometric diamonds
  for (let y = 76; y < 440; y += 84) {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(128, y - 28);
    ctx.lineTo(176, y);
    ctx.lineTo(128, y + 28);
    ctx.lineTo(80, y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  cache.hallwayRug = finishTexture(c, 1, 2);
  return cache.hallwayRug;
}

const boardGameCache = new Map<string, THREE.CanvasTexture>();

export function getBoardGameTexture(title: string, bg: string, accent: string): THREE.CanvasTexture {
  const key = `${title}-${bg}-${accent}`;
  const existing = boardGameCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(128, 118, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 128);

  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FAMILY EDITION', 128, 212);

  const tex = finishTexture(c, 1, 1);
  boardGameCache.set(key, tex);
  return tex;
}

export function getWoodGrainRoughnessTexture(): THREE.CanvasTexture {
  if (cache.woodRoughness) return cache.woodRoughness;
  const [c, ctx] = makeCanvas(256, 256);
  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const val = 72 + ((r * 37) % 65);
    ctx.fillStyle = `rgb(${val},${val},${val})`;
    ctx.fillRect(0, r * rowH, 256, rowH);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, r * rowH, 256, 2);
  }
  cache.woodRoughness = finishTexture(c, 5, 6, false);
  return cache.woodRoughness;
}

