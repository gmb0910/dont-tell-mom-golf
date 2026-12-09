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
  carpetBump: THREE.CanvasTexture;
  persianRug: THREE.CanvasTexture;
  marble: THREE.CanvasTexture;
}>;

const cache: TextureCache = {};
const hardwoodCache = new Map<string, THREE.CanvasTexture>();
const woodBumpCache = new Map<string, THREE.CanvasTexture>();
const wainscotCache = new Map<string, THREE.CanvasTexture>();
const fabricWeaveCache = new Map<string, THREE.CanvasTexture>();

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
  ctx.fillStyle = '#e6d6c0';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle berber grid weave undercoat
  ctx.fillStyle = 'rgba(182, 152, 118, 0.14)';
  for (let y = 0; y < 256; y += 6) {
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    ctx.fillRect(x, 0, 2, 256);
  }

  // Deterministic multi-tone warm oatmeal plush tufts
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 5600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const shade = rand();
    ctx.fillStyle =
      shade < 0.32
        ? 'rgba(196, 166, 130, 0.52)'
        : shade < 0.68
        ? 'rgba(247, 238, 224, 0.55)'
        : 'rgba(170, 140, 106, 0.42)';
    ctx.fillRect(x, y, 2.2, 4.2);
  }
  cache.carpet = finishTexture(c, 6, 7);
  return cache.carpet;
}

export function getHardwoodTexture(repeatX = 5, repeatY = 6): THREE.CanvasTexture {
  const key = `${repeatX}:${repeatY}`;
  const existing = hardwoodCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#bd8249';
  ctx.fillRect(0, 0, 512, 512);

  const plankRows = 8;
  const rowH = 512 / plankRows;
  const tones = ['#cb9054', '#b97b42', '#d39a5f', '#b2723b', '#c6884d', '#be8147'];

  for (let r = 0; r < plankRows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 144 + ((r * 67) % 112);
    for (let seg = -1; seg <= 2; seg++) {
      const x = seg * 256 + offset;
      ctx.fillStyle = tones[(r * 3 + seg + 6) % tones.length];
      ctx.fillRect(x, y, 256, rowH);

      // Soft plank sheen gradient across plank width
      const grad = ctx.createLinearGradient(x, y, x, y + rowH);
      grad.addColorStop(0, 'rgba(255, 236, 204, 0.09)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, 'rgba(78, 38, 12, 0.12)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, 256, rowH);

      // Richer oak grain lines
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = g % 3 === 0 ? 'rgba(88, 44, 14, 0.1)' : 'rgba(255, 224, 182, 0.07)';
        const gy = y + (g / 18) * rowH + Math.sin(g + seg) * 1.4;
        ctx.fillRect(x, gy, 256, 1.6);
      }

      // Micro bevel seam
      ctx.strokeStyle = 'rgba(64, 31, 10, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 256, rowH);
    }
  }
  const tex = finishTexture(c, repeatX, repeatY);
  hardwoodCache.set(key, tex);
  return tex;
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

  // Continuous seamless left/right runner trim borders (no mid-hallway horizontal seam!)
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(10, 0, 12, 512);
  ctx.fillRect(234, 0, 12, 512);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(26, 0, 5, 512);
  ctx.fillRect(225, 0, 5, 512);

  // Subtle woven carpet rib lines
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(32, y, 192, 2);
  }

  // Evenly spaced repeating medallion diamonds (tiles cleanly at 512 / 4 = 128px)
  for (let y = 64; y < 512; y += 128) {
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(128, y - 34);
    ctx.lineTo(182, y);
    ctx.lineTo(128, y + 34);
    ctx.lineTo(74, y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(128, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  cache.hallwayRug = finishTexture(c, 1, 2);
  return cache.hallwayRug;
}

const boardGameCache = new Map<string, THREE.CanvasTexture>();

export function getBoardGameTexture(
  title: string,
  bg: string,
  accent: string,
  subtitle = 'FAMILY EDITION'
): THREE.CanvasTexture {
  const key = `${title}-${bg}-${accent}-${subtitle}`;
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
  ctx.fillText(subtitle, 128, 212);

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

export function getCarpetBumpTexture(): THREE.CanvasTexture {
  if (cache.carpetBump) return cache.carpetBump;
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#787878';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 6200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const lum = 85 + Math.floor(rand() * 145);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(x, y, 2.2, 3.8);
  }
  cache.carpetBump = finishTexture(c, 6, 7, false);
  return cache.carpetBump;
}

export function getWoodBumpTexture(repeatX = 5, repeatY = 6): THREE.CanvasTexture {
  const key = `${repeatX}:${repeatY}`;
  const existing = woodBumpCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b4b4b4';
  ctx.fillRect(0, 0, 256, 256);

  const plankRows = 8;
  const rowH = 256 / plankRows;
  for (let r = 0; r < plankRows; r++) {
    const y = r * rowH;
    const offset = (r % 2) * 72 + ((r * 33) % 56);
    for (let seg = -1; seg <= 2; seg++) {
      const x = seg * 128 + offset;
      for (let g = 0; g < 12; g++) {
        const v = g % 2 === 0 ? 155 : 196;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y + (g / 12) * rowH, 128, 1.4);
      }
      ctx.strokeStyle = '#363636';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 128, rowH);
    }
  }
  const tex = finishTexture(c, repeatX, repeatY, false);
  woodBumpCache.set(key, tex);
  return tex;
}

export function getWainscotWallTexture(
  upperColor: string,
  lowerColor: string,
  wainscotColor = '#f8fafc'
): THREE.CanvasTexture {
  const key = `${upperColor}:${lowerColor}:${wainscotColor}`;
  const existing = wainscotCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 256);
  // Smooth matte painted drywall gradient
  const upperGrad = ctx.createLinearGradient(0, 0, 0, 158);
  upperGrad.addColorStop(0, upperColor);
  upperGrad.addColorStop(1, lowerColor);
  ctx.fillStyle = upperGrad;
  ctx.fillRect(0, 0, 256, 158);

  // Subtle plaster micro-stipple
  let seed = 9001;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 950; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.025)';
    ctx.fillRect(rand() * 256, rand() * 154, 2, 2);
  }

  // Lower wainscoting millwork
  ctx.fillStyle = wainscotColor;
  ctx.fillRect(0, 158, 256, 98);

  // Chair rail molding strip
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 154, 256, 5);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.fillRect(0, 159, 256, 3);

  // Recessed Shaker panels
  const panelCount = 3;
  const gap = 14;
  const pw = (256 - gap * (panelCount + 1)) / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const px = gap + i * (pw + gap);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.fillRect(px, 169, pw, 62);
    ctx.fillStyle = wainscotColor;
    ctx.fillRect(px + 3, 172, pw - 6, 56);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 3, 172, pw - 6, 56);
  }

  // Crisp baseboard lip
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 238, 256, 18);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
  ctx.fillRect(0, 236, 256, 2);

  const tex = finishTexture(c, 3, 1);
  wainscotCache.set(key, tex);
  return tex;
}

export function getPersianRugTexture(): THREE.CanvasTexture {
  if (cache.persianRug) return cache.persianRug;
  const [c, ctx] = makeCanvas(512, 512);

  // Deep heirloom crimson field
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(0, 0, 512, 512);

  // Fringed cream borders on top & bottom
  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 498, 512, 14);
  ctx.fillStyle = 'rgba(120, 90, 60, 0.35)';
  for (let x = 4; x < 512; x += 8) {
    ctx.fillRect(x, 0, 2, 14);
    ctx.fillRect(x, 498, 2, 14);
  }

  // Navy + warm gold outer border frames
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 38;
  ctx.strokeRect(32, 34, 448, 444);

  ctx.strokeStyle = '#d4a34a';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 22, 472, 468);
  ctx.strokeRect(50, 52, 412, 408);

  // Geometric border repeating diamonds
  ctx.fillStyle = '#e7c27a';
  for (let p = 52; p <= 460; p += 28) {
    ctx.fillRect(p - 4, 28, 8, 8);
    ctx.fillRect(p - 4, 476, 8, 8);
    ctx.fillRect(28, p - 4, 8, 8);
    ctx.fillRect(476, p - 4, 8, 8);
  }

  // Corner floral spandrels
  ctx.fillStyle = '#1e3a5f';
  const spandrelCorners: [number, number][] = [
    [54, 56],
    [458, 56],
    [54, 456],
    [458, 456],
  ];
  for (const [cx, cy] of spandrelCorners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e7c27a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Central Persian medallion
  ctx.save();
  ctx.translate(256, 256);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(-78, -78, 156, 156);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 5;
  ctx.strokeRect(-78, -78, 156, 156);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-46, -46, 92, 92);
  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(-20, -20, 40, 40);
  ctx.restore();

  // Woven tapestry thread grain
  for (let y = 16; y < 496; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, y, 512, 1.5);
  }

  cache.persianRug = finishTexture(c, 1, 1);
  return cache.persianRug;
}

export function getMarbleTexture(): THREE.CanvasTexture {
  if (cache.marble) return cache.marble;
  const [c, ctx] = makeCanvas(512, 512);

  // Soft Carrara white/ivory marble ground
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#f8fafc');
  grad.addColorStop(0.5, '#f1f5f9');
  grad.addColorStop(1, '#e7ece8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Organic grey & faint champagne veins
  let seed = 7711;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let v = 0; v < 18; v++) {
    ctx.beginPath();
    let x = rand() * 512;
    let y = rand() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += 24 + rand() * 26;
      y += (rand() - 0.35) * 34;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 4 === 0 ? 'rgba(180, 155, 115, 0.22)' : 'rgba(100, 116, 139, 0.24)';
    ctx.lineWidth = 1.2 + rand() * 2.8;
    ctx.stroke();
  }

  cache.marble = finishTexture(c, 1.5, 1.5);
  return cache.marble;
}

export function getFabricWeaveTexture(baseColor: string): THREE.CanvasTexture {
  const existing = fabricWeaveCache.get(baseColor);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 128);

  // Cross-hatch linen upholstery weave
  for (let i = 0; i < 128; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(0, i, 128, 2);
    ctx.fillRect(i, 0, 2, 128);
  }

  const tex = finishTexture(c, 4, 4);
  fabricWeaveCache.set(baseColor, tex);
  return tex;
}


