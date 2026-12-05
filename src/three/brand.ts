import * as THREE from 'three';
import { about, stations } from '../content';

let cachedMarkImage: HTMLImageElement | null = null;

export async function loadBrandMarkImage(): Promise<HTMLImageElement> {
  if (cachedMarkImage) return cachedMarkImage;
  const load = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Brand mark could not be loaded: ${src}`));
      image.src = src;
    });

  try {
    cachedMarkImage = await load('/brand/aris-logo.png');
  } catch {
    cachedMarkImage = await load('/brand/mark.svg');
  }
  return cachedMarkImage;
}

function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  gradient.addColorStop(0, '#f8e6a6');
  gradient.addColorStop(0.5, '#d9b563');
  gradient.addColorStop(1, '#a8782f');
  return gradient;
}

function makeTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export async function createReceptionLogoTexture(image: HTMLImageElement): Promise<THREE.CanvasTexture> {
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Subtle architectural champagne-gold backlight behind the jewel A-mark.
  const aura = ctx.createRadialGradient(512, 340, 20, 512, 340, 410);
  aura.addColorStop(0, 'rgba(232,207,143,0.18)');
  aura.addColorStop(0.45, 'rgba(124,58,237,0.12)');
  aura.addColorStop(1, 'rgba(16,15,20,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural brushed-brass medallion ring around the mark.
  ctx.strokeStyle = 'rgba(201,162,75,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(512, 342, 266, 0, Math.PI * 2);
  ctx.stroke();

  const markSize = 460;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(image, (canvas.width - markSize) / 2, 112, markSize, markSize);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.save();
  ctx.shadowColor = 'rgba(232,207,143,0.34)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = goldGradient(ctx, 320, 620, 704, 740);
  ctx.font = '800 132px "Manrope", sans-serif';
  ctx.letterSpacing = '14px';
  ctx.fillText('ARIS', canvas.width / 2 + 7, 732);
  ctx.restore();

  ctx.fillStyle = 'rgba(250,247,241,0.86)';
  ctx.font = '600 26px "Manrope", sans-serif';
  ctx.letterSpacing = '12px';
  ctx.fillText('ATTORNEYS AT LAW', canvas.width / 2 + 6, 788);

  ctx.strokeStyle = 'rgba(201,162,75,0.58)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 190, 826);
  ctx.lineTo(canvas.width / 2 + 190, 826);
  ctx.stroke();

  ctx.fillStyle = 'rgba(232,207,143,0.94)';
  ctx.font = 'italic 500 38px "Cormorant Garamond", serif';
  ctx.letterSpacing = '2px';
  ctx.fillText('Counsel with conviction.', canvas.width / 2, 878);

  ctx.fillStyle = 'rgba(250,247,241,0.44)';
  ctx.font = '600 16px "Manrope", sans-serif';
  ctx.letterSpacing = '9px';
  ctx.fillText('MBABANE · ESWATINI', canvas.width / 2 + 4, 926);

  return makeTexture(canvas);
}

export async function createBoardBrandTexture(image: HTMLImageElement): Promise<THREE.CanvasTexture> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 524;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#121116';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const glow = ctx.createRadialGradient(512, 200, 20, 512, 200, 480);
  glow.addColorStop(0, 'rgba(201, 162, 75, 0.14)');
  glow.addColorStop(0.55, 'rgba(30, 28, 36, 0.1)');
  glow.addColorStop(1, 'rgba(8, 8, 12, 0.72)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(201,162,75,0.38)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20.5, 20.5, canvas.width - 41, canvas.height - 41);

  const markSize = 180;
  ctx.drawImage(image, (canvas.width - markSize) / 2, 42, markSize, markSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = goldGradient(ctx, 320, 240, 704, 340);
  ctx.font = '800 76px "Manrope", sans-serif';
  ctx.letterSpacing = '8px';
  ctx.fillText('ARIS', canvas.width / 2 + 4, 312);

  ctx.fillStyle = 'rgba(250,247,241,0.82)';
  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.letterSpacing = '9px';
  ctx.fillText('ATTORNEYS AT LAW', canvas.width / 2 + 4, 348);

  ctx.fillStyle = 'rgba(232,207,143,0.92)';
  ctx.font = 'italic 500 38px "Cormorant Garamond", serif';
  ctx.letterSpacing = '2px';
  ctx.fillText('Counsel with conviction.', canvas.width / 2, 404);

  ctx.strokeStyle = 'rgba(201,162,75,0.36)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 160, 434);
  ctx.lineTo(canvas.width / 2 + 160, 434);
  ctx.stroke();

  ctx.fillStyle = 'rgba(250,247,241,0.44)';
  ctx.font = '600 13px "Manrope", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('CORPORATE LAW · LITIGATION · CONTRACTS', canvas.width / 2 + 3, 466);

  return makeTexture(canvas);
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  let line = '';
  let cy = y;
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(test).width > maxWidth) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, cy);
}

export async function createAboutBoardTexture(image: HTMLImageElement): Promise<THREE.CanvasTexture> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 710;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Fully opaque obsidian-slate surface so nothing beneath ever bleeds through.
  ctx.fillStyle = '#111015';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const glow = ctx.createRadialGradient(700, 260, 40, 700, 260, 740);
  glow.addColorStop(0, 'rgba(201, 162, 75, 0.1)');
  glow.addColorStop(0.6, 'rgba(30, 26, 38, 0.14)');
  glow.addColorStop(1, 'rgba(7, 7, 10, 0.72)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(201,162,75,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

  ctx.drawImage(image, 62, 44, 68, 68);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(250,247,241,0.9)';
  ctx.font = '700 20px "Manrope", sans-serif';
  ctx.letterSpacing = '7px';
  ctx.fillText('ARIS ATTORNEYS AT LAW', 148, 86);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(232,207,143,0.9)';
  ctx.font = '600 16px "Manrope", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('FIRM PROFILE', 1338, 84);
  ctx.strokeStyle = 'rgba(201,162,75,0.32)';
  ctx.beginPath();
  ctx.moveTo(62, 128);
  ctx.lineTo(1338, 128);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.letterSpacing = '-1px';
  ctx.fillStyle = 'rgba(250,247,241,0.96)';
  ctx.font = '300 62px "Manrope", sans-serif';
  ctx.fillText('A practice built', 62, 214);
  const lead = ctx.measureText('A practice built ').width;
  ctx.fillStyle = 'rgba(232,207,143,0.98)';
  ctx.font = 'italic 500 70px "Cormorant Garamond", serif';
  ctx.fillText('on clarity.', 62 + lead, 214);

  const cols = [
    { x: 62, w: 540, label: 'MISSION', no: '03', text: `\u201C${about.mission}\u201D`, serif: true },
    { x: 752, w: 586, label: 'VISION', no: '04', text: about.vision, serif: false },
  ];
  for (const col of cols) {
    ctx.letterSpacing = '6px';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(201,162,75,0.95)';
    ctx.font = '800 18px "Manrope", sans-serif';
    ctx.fillText(col.label, col.x, 298);
    ctx.textAlign = 'right';
    ctx.font = 'italic 500 24px "Cormorant Garamond", serif';
    ctx.letterSpacing = '1px';
    ctx.fillText(col.no, col.x + col.w, 298);
    ctx.strokeStyle = 'rgba(201,162,75,0.28)';
    ctx.beginPath();
    ctx.moveTo(col.x, 316);
    ctx.lineTo(col.x + col.w, 316);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.letterSpacing = '0px';
    if (col.serif) {
      ctx.fillStyle = 'rgba(244,228,180,0.98)';
      ctx.font = 'italic 500 46px "Cormorant Garamond", serif';
      wrapLines(ctx, col.text, col.x, 384, col.w, 58);
    } else {
      ctx.fillStyle = 'rgba(250,247,241,0.92)';
      ctx.font = '400 29px "Manrope", sans-serif';
      wrapLines(ctx, col.text, col.x, 380, col.w, 46);
    }
  }

  ctx.strokeStyle = 'rgba(201,162,75,0.28)';
  ctx.beginPath();
  ctx.moveTo(62, 600);
  ctx.lineTo(1338, 600);
  ctx.stroke();
  ctx.fillStyle = 'rgba(201,162,75,0.95)';
  ctx.font = '800 15px "Manrope", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('VALUES', 62, 646);
  ctx.fillStyle = 'rgba(250,247,241,0.78)';
  ctx.font = '400 22px "Manrope", sans-serif';
  ctx.letterSpacing = '0px';
  ctx.fillText(about.values, 200, 648);
  return makeTexture(canvas);
}

export interface ServiceBoard {
  texture: THREE.CanvasTexture;
  count: number;
  setActive: (index: number) => void;
}

export async function createServiceBoard(image: HTMLImageElement, stationId: string): Promise<ServiceBoard> {
  await document.fonts.ready;
  const station = stations.find((s) => s.id === stationId);
  if (!station) throw new Error(`Unknown station ${stationId}`);
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 658;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const draw = (active: number) => {
    ctx.fillStyle = '#111015';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const glow = ctx.createRadialGradient(512, 220, 30, 512, 220, 620);
    glow.addColorStop(0, 'rgba(201, 162, 75, 0.12)');
    glow.addColorStop(0.6, 'rgba(30, 26, 38, 0.12)');
    glow.addColorStop(1, 'rgba(7, 7, 10, 0.72)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(image, 50, 38, 64, 64);
    ctx.textAlign = 'left';
    ctx.letterSpacing = '6px';
    ctx.fillStyle = 'rgba(250,247,241,0.88)';
    ctx.font = '800 21px "Manrope", sans-serif';
    ctx.fillText('ARIS', 130, 78);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(232,207,143,0.95)';
    ctx.font = '700 18px "Manrope", sans-serif';
    ctx.fillText(station.eyebrow.toUpperCase(), 972, 78);
    ctx.strokeStyle = 'rgba(201,162,75,0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(50, 122);
    ctx.lineTo(972, 122);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.letterSpacing = '0px';
    ctx.fillStyle = 'rgba(244,228,180,0.97)';
    ctx.font = 'italic 500 72px "Cormorant Garamond", serif';
    ctx.fillText(station.title, 50, 206);

    station.items.forEach((item, i) => {
      const y = 290 + i * 54;
      const on = i === active;
      if (on) {
        ctx.fillStyle = 'rgba(124,58,237,0.28)';
        ctx.fillRect(50, y - 36, 922, 50);
        ctx.fillStyle = 'rgba(232,207,143,0.98)';
        ctx.fillRect(50, y - 36, 6, 50);
      }
      ctx.fillStyle = on ? 'rgba(232,207,143,1)' : 'rgba(201,162,75,0.6)';
      ctx.font = 'italic 500 26px "Cormorant Garamond", serif';
      ctx.fillText(String(i + 1).padStart(2, '0'), 76, y);
      ctx.fillStyle = on ? 'rgba(255,252,246,1)' : 'rgba(250,247,241,0.64)';
      ctx.font = `${on ? 700 : 400} 36px "Manrope", sans-serif`;
      ctx.fillText(item, 144, y);
      ctx.strokeStyle = 'rgba(201,162,75,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(50, y + 14);
      ctx.lineTo(972, y + 14);
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(250,247,241,0.36)';
    ctx.font = '600 14px "Manrope", sans-serif';
    ctx.letterSpacing = '5px';
    ctx.fillText('ACTIVE ADVOCACY FOCUS · ARIS LITIGATION', 50, 628);
  };
  draw(0);
  const texture = makeTexture(canvas);
  return {
    texture,
    count: station.items.length,
    setActive: (index) => {
      draw(index);
      texture.needsUpdate = true;
    },
  };
}

export async function createDigitalBoardTexture(image: HTMLImageElement): Promise<THREE.CanvasTexture> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 658;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#111015';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createRadialGradient(600, 250, 30, 600, 250, 620);
  gradient.addColorStop(0, 'rgba(201, 162, 75, 0.14)');
  gradient.addColorStop(0.55, 'rgba(30, 26, 38, 0.1)');
  gradient.addColorStop(1, 'rgba(7, 7, 10, 0.7)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(201,162,75,0.16)';
  ctx.lineWidth = 1;
  for (let x = 66; x < 960; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 446);
    ctx.lineTo(x, 606);
    ctx.stroke();
  }
  for (let y = 446; y <= 606; y += 32) {
    ctx.beginPath();
    ctx.moveTo(66, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }
  const plot = [0.18, 0.3, 0.26, 0.44, 0.4, 0.58, 0.55, 0.72, 0.86];
  ctx.beginPath();
  plot.forEach((value, index) => {
    const x = 88 + index * 101;
    const y = 592 - value * 140;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = 'rgba(232,207,143,0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.lineTo(966, 606);
  ctx.lineTo(88, 606);
  ctx.closePath();
  ctx.fillStyle = 'rgba(201, 162, 75, 0.14)';
  ctx.fill();

  ctx.drawImage(image, 62, 62, 196, 196);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f7f3ea';
  ctx.font = '800 70px "Manrope", sans-serif';
  ctx.letterSpacing = '5px';
  ctx.fillText('ARIS', 298, 154);

  ctx.fillStyle = 'rgba(232,207,143,0.92)';
  ctx.font = '600 18px "Manrope", sans-serif';
  ctx.letterSpacing = '7px';
  ctx.fillText('LITIGATION & DISPUTES', 302, 204);

  ctx.fillStyle = 'rgba(250,247,241,0.58)';
  ctx.font = 'italic 500 39px "Cormorant Garamond", serif';
  ctx.letterSpacing = '1px';
  ctx.fillText('Advocacy with poise.', 302, 272);

  ctx.strokeStyle = 'rgba(201,162,75,0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36.5, 36.5, canvas.width - 73, canvas.height - 73);

  return makeTexture(canvas);
}
