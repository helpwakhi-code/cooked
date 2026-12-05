import * as THREE from 'three';

export const palette = {
  ink: 0x1a1820,
  charcoal: 0x242228,
  charcoalDeep: 0x0d0c10,
  violet: 0x7c3aed,
  violetDeep: 0x4c1d95,
  plum: 0x29232c,
  gold: 0xc9a24b,
  goldBright: 0xe8cf8f,
  paper: 0xf4f0ea,
  cream: 0xfaf7f1,
  wall: 0x3b383d,
  warmWall: 0x575049,
  stone: 0xc4bcb0,
  concrete: 0x464442,
  glass: 0xd6d8de,
  walnut: 0x3a2418,
  oak: 0x7a5a40,
};

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TextureOptions {
  repeat?: [number, number];
  anisotropy?: number;
}

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  options: TextureOptions = {},
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable.');
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  const [rx, ry] = options.repeat ?? [1, 1];
  texture.repeat.set(rx, ry);
  texture.anisotropy = options.anisotropy ?? 4;
  texture.needsUpdate = true;
  return texture;
}

function fastSpeckle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  count: number,
  seed: number,
  lightColor: string,
  darkColor: string,
  sizeMax = 2.5,
) {
  const random = mulberry32(seed);
  for (let i = 0; i < count; i += 1) {
    ctx.fillStyle = random() > 0.48 ? lightColor : darkColor;
    const s = 0.8 + random() * sizeMax;
    ctx.fillRect(random() * width, random() * height, s, s);
  }
}

export function createEnvironmentTextures(maxAnisotropy = 4) {
  const anisotropy = Math.min(8, Math.max(1, maxAnisotropy));

  // Nero Marquina architectural marble: deep charcoal stone with warm ivory & champagne veins.
  const marble = canvasTexture(
    512,
    512,
    (ctx) => {
      const random = mulberry32(19);
      ctx.fillStyle = '#242327';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 65; i += 1) {
        const x = random() * 512;
        const y = random() * 512;
        const radius = 14 + random() * 64;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, random() > 0.45 ? 'rgba(214,206,192,0.12)' : 'rgba(10,10,12,0.2)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      for (let v = 0; v < 14; v += 1) {
        let x = random() * 512;
        let y = random() * 512;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 10; s += 1) {
          x += (random() - 0.4) * 54;
          y += (random() - 0.5) * 28;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          v % 4 === 0
            ? `rgba(216,184,116,${0.08 + random() * 0.08})`
            : `rgba(220,214,204,${0.07 + random() * 0.09})`;
        ctx.lineWidth = 0.6 + random() * 1.4;
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(8,8,10,0.42)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= 512; i += 128) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      fastSpeckle(ctx, 512, 512, 900, 33, 'rgba(255,250,240,0.035)', 'rgba(0,0,0,0.05)');
    },
    { repeat: [8, 8], anisotropy },
  );

  const oak = canvasTexture(
    512,
    256,
    (ctx) => {
      const random = mulberry32(51);
      ctx.fillStyle = '#6e4c38';
      ctx.fillRect(0, 0, 512, 256);
      for (let plank = 0; plank < 4; plank += 1) {
        const y = plank * 64;
        const shade = 0.94 + random() * 0.12;
        ctx.fillStyle = `rgba(${Math.round(112 * shade)},${Math.round(78 * shade)},${Math.round(56 * shade)},0.65)`;
        ctx.fillRect(0, y, 512, 64);
        ctx.strokeStyle = 'rgba(28,16,8,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y + 63);
        ctx.lineTo(512, y + 63);
        ctx.stroke();
        for (let g = 0; g < 14; g += 1) {
          let x = random() * 512;
          let gy = y + random() * 64;
          ctx.beginPath();
          ctx.moveTo(x, gy);
          for (let s = 0; s < 6; s += 1) {
            x += 18 + random() * 26;
            gy += (random() - 0.5) * 4;
            ctx.lineTo(x, gy);
          }
          ctx.strokeStyle = `rgba(38,22,12,${0.06 + random() * 0.08})`;
          ctx.lineWidth = 0.6 + random() * 0.9;
          ctx.stroke();
        }
      }
      fastSpeckle(ctx, 512, 256, 600, 68, 'rgba(255,235,210,0.04)', 'rgba(20,10,4,0.06)');
    },
    { repeat: [5, 5], anisotropy },
  );

  const walnut = canvasTexture(
    512,
    256,
    (ctx) => {
      const random = mulberry32(114);
      ctx.fillStyle = '#3b2418';
      ctx.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 48; i += 1) {
        const y = random() * 256;
        const amplitude = 2 + random() * 5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let s = 0; s <= 12; s += 1) {
          ctx.lineTo(s * 44, y + Math.sin(s * 0.6 + i) * amplitude);
        }
        ctx.strokeStyle = `rgba(${random() > 0.5 ? '20,10,6' : '96,64,44'},${0.05 + random() * 0.09})`;
        ctx.lineWidth = 0.7 + random() * 1.4;
        ctx.stroke();
      }
      fastSpeckle(ctx, 512, 256, 500, 172, 'rgba(220,180,140,0.03)', 'rgba(10,5,2,0.06)');
    },
    { repeat: [3, 3], anisotropy },
  );

  // Tailored charcoal-taupe architectural wool carpet.
  const carpet = canvasTexture(
    256,
    256,
    (ctx) => {
      ctx.fillStyle = '#2d2b2e';
      ctx.fillRect(0, 0, 256, 256);
      fastSpeckle(ctx, 256, 256, 1800, 211, 'rgba(130,124,118,0.12)', 'rgba(14,13,16,0.18)', 1.8);
      ctx.strokeStyle = 'rgba(14,13,16,0.26)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 256; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
    },
    { repeat: [10, 10], anisotropy },
  );

  const concrete = canvasTexture(
    256,
    256,
    (ctx) => {
      const random = mulberry32(301);
      ctx.fillStyle = '#4a4846';
      ctx.fillRect(0, 0, 256, 256);
      fastSpeckle(ctx, 256, 256, 1200, 410, 'rgba(165,160,152,0.08)', 'rgba(24,22,20,0.1)', 2.2);
      for (let i = 0; i < 12; i += 1) {
        ctx.beginPath();
        const y = random() * 256;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(80, y + (random() - 0.5) * 12, 175, y + (random() - 0.5) * 12, 256, y);
        ctx.strokeStyle = `rgba(24,22,20,${0.04 + random() * 0.05})`;
        ctx.lineWidth = 1 + random() * 1.4;
        ctx.stroke();
      }
    },
    { repeat: [4, 4], anisotropy },
  );

  // Warm honed limestone courtyard pavers.
  const paving = canvasTexture(
    512,
    512,
    (ctx) => {
      const random = mulberry32(911);
      ctx.fillStyle = '#8b8276';
      ctx.fillRect(0, 0, 512, 512);
      const tile = 128;
      for (let x = 0; x < 512; x += tile) {
        for (let y = 0; y < 512; y += tile) {
          const tint = 0.94 + random() * 0.1;
          ctx.fillStyle = `rgba(${Math.round(145 * tint)},${Math.round(136 * tint)},${Math.round(124 * tint)},0.76)`;
          ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        }
      }
      fastSpeckle(ctx, 512, 512, 1200, 66, 'rgba(235,226,212,0.08)', 'rgba(42,38,34,0.09)', 2);
      ctx.strokeStyle = 'rgba(34,30,26,0.38)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += tile) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
    },
    { repeat: [10, 10], anisotropy },
  );

  // Warm architectural plaster (neutral stone undertone, not purple!).
  const plaster = canvasTexture(
    256,
    256,
    (ctx) => {
      const random = mulberry32(61);
      ctx.fillStyle = '#ded8cf';
      ctx.fillRect(0, 0, 256, 256);
      fastSpeckle(ctx, 256, 256, 900, 521, 'rgba(255,252,246,0.07)', 'rgba(84,78,70,0.06)', 2.4);
      for (let i = 0; i < 40; i += 1) {
        ctx.strokeStyle = `rgba(98,90,82,${random() * 0.04})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const y = random() * 256;
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + random() * 3);
        ctx.stroke();
      }
    },
    { repeat: [2, 1], anisotropy },
  );

  const fabric = canvasTexture(
    128,
    128,
    (ctx) => {
      ctx.fillStyle = '#29272b';
      ctx.fillRect(0, 0, 128, 128);
      fastSpeckle(ctx, 128, 128, 600, 31, 'rgba(130,126,134,0.08)', 'rgba(10,10,12,0.1)', 1.5);
      ctx.strokeStyle = 'rgba(8,8,10,0.22)';
      for (let i = 0; i < 128; i += 3) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(128, i);
        ctx.stroke();
      }
    },
    { repeat: [2, 2], anisotropy },
  );

  // Tailored charcoal-espresso wool rug with understated champagne-gold border.
  const rug = canvasTexture(
    512,
    320,
    (ctx) => {
      ctx.fillStyle = '#211e21';
      ctx.fillRect(0, 0, 512, 320);
      fastSpeckle(ctx, 512, 320, 1400, 77, 'rgba(110,102,96,0.12)', 'rgba(12,10,12,0.18)', 2);
      ctx.strokeStyle = 'rgba(232,207,143,0.34)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 20, 472, 280);
      ctx.strokeStyle = 'rgba(232,207,143,0.16)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(30, 30, 452, 260);
    },
    { repeat: [1, 1], anisotropy },
  );

  const surface = canvasTexture(
    256,
    256,
    (ctx) => {
      ctx.fillStyle = '#d8d2c8';
      ctx.fillRect(0, 0, 256, 256);
      fastSpeckle(ctx, 256, 256, 1200, 131, 'rgba(255,252,246,0.08)', 'rgba(72,66,58,0.06)', 1.8);
    },
    { repeat: [2, 2], anisotropy },
  );

  return { marble, oak, walnut, carpet, concrete, paving, plaster, fabric, rug, surface };
}

export type EnvironmentTextures = ReturnType<typeof createEnvironmentTextures>;

export function createMaterials(textures: EnvironmentTextures) {
  const floorMarble = new THREE.MeshPhysicalMaterial({
    map: textures.marble,
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.05,
  });

  const floorOak = new THREE.MeshStandardMaterial({
    map: textures.oak,
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.02,
  });

  const floorCarpet = new THREE.MeshStandardMaterial({
    map: textures.carpet,
    color: 0x625d59,
    roughness: 0.94,
    metalness: 0,
  });

  const floorConcrete = new THREE.MeshStandardMaterial({
    map: textures.concrete,
    color: 0x6c6864,
    roughness: 0.68,
    metalness: 0.03,
  });

  const paving = new THREE.MeshStandardMaterial({
    map: textures.paving,
    color: 0x9b9284,
    roughness: 0.82,
    metalness: 0.02,
  });

  // Neutral architectural walls — warm charcoal slate and limestone plaster (not purple!).
  const wall = new THREE.MeshStandardMaterial({
    map: textures.plaster,
    color: 0x3b383d,
    roughness: 0.86,
    metalness: 0,
  });

  const wallWarm = new THREE.MeshStandardMaterial({
    map: textures.plaster,
    color: 0x575049,
    roughness: 0.85,
  });

  const wallDark = new THREE.MeshStandardMaterial({
    color: 0x18171c,
    roughness: 0.65,
    metalness: 0.05,
  });

  const wallGraphite = new THREE.MeshStandardMaterial({
    color: 0x28272c,
    roughness: 0.78,
  });

  const wallPlum = new THREE.MeshStandardMaterial({
    color: 0x242024,
    roughness: 0.78,
    metalness: 0.04,
  });

  const ceiling = new THREE.MeshStandardMaterial({
    color: 0x2f2d31,
    roughness: 0.92,
  });

  const ceilingDark = new THREE.MeshStandardMaterial({
    color: 0x1c1b20,
    roughness: 0.9,
  });

  const ceilingPlum = new THREE.MeshStandardMaterial({
    color: 0x252226,
    roughness: 0.9,
  });

  const walnut = new THREE.MeshStandardMaterial({
    map: textures.walnut,
    color: 0xffffff,
    roughness: 0.36,
    metalness: 0.02,
  });

  const oak = new THREE.MeshStandardMaterial({
    map: textures.oak,
    color: 0xd9c6aa,
    roughness: 0.46,
  });

  const stoneTop = new THREE.MeshPhysicalMaterial({
    map: textures.surface,
    color: 0xece6dc,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
  });

  const fabricDark = new THREE.MeshStandardMaterial({
    map: textures.fabric,
    color: 0x343238,
    roughness: 0.92,
  });

  // Subtle royal aubergine accent upholstery only for selective executive seating.
  const fabricViolet = new THREE.MeshStandardMaterial({
    map: textures.fabric,
    color: 0x453556,
    roughness: 0.92,
  });

  const fabricGold = new THREE.MeshStandardMaterial({
    map: textures.fabric,
    color: 0x8e7958,
    roughness: 0.92,
  });

  const rug = new THREE.MeshStandardMaterial({
    map: textures.rug,
    roughness: 0.96,
    color: 0x9b8f88,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xc9a24b,
    roughness: 0.25,
    metalness: 0.92,
    envMapIntensity: 1.25,
  });

  const blackMetal = new THREE.MeshStandardMaterial({
    color: 0x17161a,
    roughness: 0.38,
    metalness: 0.76,
  });

  const brushedMetal = new THREE.MeshStandardMaterial({
    color: 0x8e8b92,
    roughness: 0.3,
    metalness: 0.86,
  });

  const paper = new THREE.MeshStandardMaterial({
    color: 0xf4f0ea,
    roughness: 0.88,
  });

  const paperDark = new THREE.MeshStandardMaterial({
    color: 0xcbc4ba,
    roughness: 0.9,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xd6dae2,
    roughness: 0.04,
    metalness: 0,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    envMapIntensity: 1.3,
    side: THREE.DoubleSide,
  });

  const glassFrosted = new THREE.MeshPhysicalMaterial({
    color: 0xdad7de,
    roughness: 0.45,
    metalness: 0,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    envMapIntensity: 0.95,
    side: THREE.DoubleSide,
  });

  const screen = new THREE.MeshStandardMaterial({
    color: 0x0d0d12,
    roughness: 0.2,
    metalness: 0.2,
    emissive: 0x261c3a,
    emissiveIntensity: 0.45,
  });

  const screenWarm = new THREE.MeshStandardMaterial({
    color: 0x16141a,
    roughness: 0.25,
    emissive: 0x8a5a2a,
    emissiveIntensity: 0.3,
  });

  const lampGlow = new THREE.MeshBasicMaterial({
    color: 0xffe3b8,
    toneMapped: false,
  });

  const lampWarm = new THREE.MeshBasicMaterial({
    color: 0xffd9a0,
    toneMapped: false,
  });

  const downlight = new THREE.MeshBasicMaterial({
    color: 0xffe9c4,
    toneMapped: false,
  });

  const foliage = new THREE.MeshStandardMaterial({
    color: 0x384a36,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });

  const foliageLight = new THREE.MeshStandardMaterial({
    color: 0x5a6a4a,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x3e3028,
    roughness: 0.95,
  });

  const soil = new THREE.MeshStandardMaterial({
    color: 0x2a2118,
    roughness: 1,
  });

  const violetPaint = new THREE.MeshStandardMaterial({
    color: 0x3c2b4e,
    roughness: 0.58,
  });

  const goldPaint = new THREE.MeshStandardMaterial({
    color: 0xa87c34,
    roughness: 0.5,
  });

  const darkFabric = new THREE.MeshStandardMaterial({
    color: 0x1e1d22,
    roughness: 0.95,
  });

  return {
    floorMarble,
    floorOak,
    floorCarpet,
    floorConcrete,
    paving,
    wall,
    wallWarm,
    wallDark,
    wallGraphite,
    wallPlum,
    ceiling,
    ceilingDark,
    ceilingPlum,
    walnut,
    oak,
    stoneTop,
    fabricDark,
    fabricViolet,
    fabricGold,
    rug,
    brass,
    blackMetal,
    brushedMetal,
    paper,
    paperDark,
    glass,
    glassFrosted,
    screen,
    screenWarm,
    lampGlow,
    lampWarm,
    downlight,
    foliage,
    foliageLight,
    trunk,
    soil,
    violetPaint,
    goldPaint,
    darkFabric,
  };
}

export type Materials = ReturnType<typeof createMaterials>;

let contactShadowTexture: THREE.CanvasTexture | null = null;

export function getContactShadowMaterial(opacity = 0.42) {
  if (!contactShadowTexture) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    const gradient = ctx.createRadialGradient(64, 64, 6, 64, 64, 63);
    gradient.addColorStop(0, 'rgba(0,0,0,0.75)');
    gradient.addColorStop(0.45, 'rgba(0,0,0,0.38)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    contactShadowTexture = new THREE.CanvasTexture(canvas);
    contactShadowTexture.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.MeshBasicMaterial({
    map: contactShadowTexture,
    opacity,
    transparent: true,
    depthWrite: false,
    color: 0x000000,
    toneMapped: false,
  });
}

export function makeContactShadow(width: number, depth: number, opacity = 0.4) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    getContactShadowMaterial(opacity),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 1;
  return mesh;
}

export function makeScreenTexture(kind: 'chart' | 'report' | 'calendar' | 'files', accent = '#c9a24b') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.fillStyle = '#111015';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fillRect(22, 16, 88, 7);
  ctx.fillStyle = accent;
  ctx.fillRect(123, 16, 32, 7);

  if (kind === 'chart') {
    const bars = [72, 110, 88, 146, 123, 176, 154, 208];
    const random = mulberry32(12);
    bars.forEach((h, i) => {
      const x = 46 + i * 54;
      const grad = ctx.createLinearGradient(0, 280 - h, 0, 280);
      grad.addColorStop(0, 'rgba(232,207,143,0.85)');
      grad.addColorStop(1, 'rgba(124,58,237,0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 280 - h, 24, h);
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.fillRect(x, 294, 24, 3);
      if (random() > 0.7) {
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x - 4, 96, 32, 2);
      }
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(30, 284);
    ctx.lineTo(486, 284);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 12px Manrope, sans-serif';
    ctx.fillText('GOVERNANCE STRUCTURE', 34, 72);
    ctx.fillStyle = 'rgba(232,207,143,0.92)';
    ctx.font = 'italic 15px "Cormorant Garamond", serif';
    ctx.fillText('clean, considered, clear.', 34, 94);
  } else if (kind === 'report') {
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText('MATTER BRIEF', 34, 78);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '500 24px Manrope, sans-serif';
    ctx.fillText('A clear record', 34, 112);
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i === 0 ? accent : 'rgba(255,255,255,0.16)';
      ctx.fillRect(34, 144 + i * 25, i === 0 ? 230 : 280 - i * 13, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(400, 144 + i * 25, 66, 3);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.strokeRect(318, 74, 150, 160);
    ctx.beginPath();
    ctx.moveTo(332, 206);
    ctx.lineTo(360, 174);
    ctx.lineTo(384, 188);
    ctx.lineTo(412, 126);
    ctx.lineTo(452, 144);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (kind === 'calendar') {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '500 19px Manrope, sans-serif';
    ctx.fillText('Docket & Deadlines', 34, 78);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        const x = 34 + col * 88;
        const y = 104 + row * 32;
        ctx.strokeRect(x, y, 72, 22);
        if ((row * 5 + col) % 4 === 0) {
          ctx.fillStyle = 'rgba(201,162,75,0.45)';
          ctx.fillRect(x + 5, y + 5, 30, 3);
        }
        if ((row * 5 + col) % 7 === 0) {
          ctx.fillStyle = 'rgba(167,139,250,0.45)';
          ctx.fillRect(x + 48, y + 5, 16, 3);
        }
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText('CLAUSE SCHEDULE', 34, 74);
    for (let i = 0; i < 4; i += 1) {
      const y = 100 + i * 45;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(34, y, 320, 34);
      ctx.fillStyle = i === 1 ? accent : 'rgba(255,255,255,0.18)';
      ctx.fillRect(46, y + 13, 120 + i * 13, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(380, y + 11, 30, 12);
    }
  }

  ctx.strokeStyle = 'rgba(201,162,75,0.24)';
  ctx.strokeRect(0.5, 0.5, 511, 319);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeSignTexture(
  title: string,
  subtitle = 'ARIS ATTORNEYS AT LAW',
  options: { light?: boolean } = {},
) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.clearRect(0, 0, 512, 128);
  if (options.light) {
    ctx.fillStyle = 'rgba(244,240,234,0.96)';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#1f1d24';
  } else {
    ctx.fillStyle = '#121116';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#faf7f1';
  }
  ctx.textAlign = 'center';
  ctx.font = '700 15px Manrope, sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText(subtitle.toUpperCase(), 256, 45);
  ctx.font = '300 32px Manrope, sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText(title.toUpperCase(), 256, 89);
  ctx.fillStyle = options.light ? 'rgba(138,106,31,0.88)' : 'rgba(201,162,75,0.92)';
  ctx.fillRect(216, 104, 80, 1.5);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makeDocumentTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 256, 360);
  ctx.fillStyle = '#d4ccb8';
  ctx.fillRect(26, 30, 80, 5);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(26, 48, 36, 3);
  const random = mulberry32(45);
  for (let i = 0; i < 15; i += 1) {
    ctx.fillStyle = `rgba(56,52,48,${0.16 + random() * 0.1})`;
    ctx.fillRect(26, 84 + i * 15, 170 + random() * 32, 2);
  }
  ctx.strokeStyle = 'rgba(80,74,64,0.18)';
  ctx.strokeRect(16, 16, 224, 328);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
