import * as THREE from 'three';
import type { EnvironmentTextures, Materials } from '../materials';

export type Quality = 'high' | 'medium' | 'low';

export interface WorldContext {
  materials: Materials;
  textures: EnvironmentTextures;
  logoTexture: THREE.CanvasTexture;
  boardTexture: THREE.CanvasTexture;
  aboutTexture: THREE.CanvasTexture;
  consultTexture: THREE.CanvasTexture;
  litigationBoard: import('../brand').ServiceBoard;
  windowView: THREE.CanvasTexture;
  windowViewWarm: THREE.CanvasTexture;
  skyView: THREE.CanvasTexture;
  quality: Quality;
}

export interface BuiltArea {
  group: THREE.Group;
  mascots: import('../mascot').Mascot[];
  update?: (dt: number, elapsed: number, progress: number) => void;
}

export function createWindowViewTexture(variant: 'cool' | 'warm' = 'cool') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const sky = ctx.createLinearGradient(0, 0, 0, 768);
  if (variant === 'warm') {
    sky.addColorStop(0, '#2a1442');
    sky.addColorStop(0.5, '#70406b');
    sky.addColorStop(1, '#d09a67');
  } else {
    sky.addColorStop(0, '#160b2a');
    sky.addColorStop(0.52, '#43235f');
    sky.addColorStop(1, '#8f5c72');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 768);

  const sun = ctx.createRadialGradient(730, 470, 20, 730, 470, 420);
  sun.addColorStop(0, 'rgba(255,236,190,0.9)');
  sun.addColorStop(0.3, 'rgba(255,210,150,0.3)');
  sun.addColorStop(1, 'rgba(255,198,130,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1024, 768);

  // Distant trees and landscaping, softly focused.
  const random = (() => {
    let seed = variant === 'warm' ? 42 : 63;
    return () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  })();

  ctx.filter = 'blur(7px)';
  ctx.fillStyle = 'rgba(28,34,38,0.55)';
  for (let i = 0; i < 42; i += 1) {
    const x = random() * 1100 - 40;
    const y = 470 + random() * 70;
    const r = 40 + random() * 130;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(38,34,46,0.68)';
  ctx.fillRect(0, 610, 1024, 158);
  ctx.fillStyle = 'rgba(24,20,34,0.55)';
  for (let i = 0; i < 13; i += 1) {
    const x = random() * 1024;
    const w = 34 + random() * 110;
    const h = 130 + random() * 210;
    ctx.fillRect(x, 610 - h, w, h);
  }
  ctx.filter = 'none';

  const haze = ctx.createLinearGradient(0, 400, 0, 768);
  haze.addColorStop(0, 'rgba(206,170,196,0)');
  haze.addColorStop(1, 'rgba(206,170,196,0.2)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 400, 1024, 368);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function addFloor(
  parent: THREE.Object3D,
  material: THREE.Material,
  x1: number,
  x2: number,
  z1: number,
  z2: number,
  y = 0,
) {
  const width = Math.abs(x2 - x1);
  const depth = Math.abs(z2 - z1);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  floor.receiveShadow = true;
  floor.userData.noMerge = true;
  parent.add(floor);
  return floor;
}

export function addCeiling(
  parent: THREE.Object3D,
  material: THREE.Material,
  x1: number,
  x2: number,
  z1: number,
  z2: number,
  y: number,
) {
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.abs(x2 - x1), Math.abs(z2 - z1)),
    material,
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  ceiling.receiveShadow = true;
  ceiling.userData.noMerge = true;
  parent.add(ceiling);
  return ceiling;
}

export function addWallX(
  parent: THREE.Object3D,
  material: THREE.Material,
  options: {
    x1: number;
    x2: number;
    z: number;
    height: number;
    thickness?: number;
    opening?: { center: number; width: number; height: number };
  },
) {
  const { x1, x2, z, height } = options;
  const thickness = options.thickness ?? 0.16;
  const opening = options.opening;
  if (!opening) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(Math.abs(x2 - x1), height, thickness),
      material,
    );
    wall.position.set((x1 + x2) / 2, height / 2, z);
    wall.castShadow = false;
    wall.receiveShadow = true;
    parent.add(wall);
    return;
  }

  const leftEnd = opening.center - opening.width / 2;
  const rightStart = opening.center + opening.width / 2;
  if (leftEnd > Math.min(x1, x2)) {
    const leftWidth = leftEnd - x1;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(leftWidth, height, thickness), material);
    wall.position.set(x1 + leftWidth / 2, height / 2, z);
    wall.receiveShadow = true;
    parent.add(wall);
  }
  if (rightStart < Math.max(x1, x2)) {
    const rightWidth = x2 - rightStart;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(rightWidth, height, thickness), material);
    wall.position.set(rightStart + rightWidth / 2, height / 2, z);
    wall.receiveShadow = true;
    parent.add(wall);
  }
  if (opening.height < height) {
    const headerHeight = height - opening.height;
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(opening.width, headerHeight, thickness),
      material,
    );
    header.position.set(opening.center, opening.height + headerHeight / 2, z);
    header.receiveShadow = true;
    parent.add(header);
  }
}

export function addWallZ(
  parent: THREE.Object3D,
  material: THREE.Material,
  options: {
    z1: number;
    z2: number;
    x: number;
    height: number;
    thickness?: number;
    opening?: { center: number; width: number; height: number };
  },
) {
  const { z1, z2, x, height } = options;
  const thickness = options.thickness ?? 0.16;
  const opening = options.opening;
  if (!opening) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(thickness, height, Math.abs(z2 - z1)),
      material,
    );
    wall.position.set(x, height / 2, (z1 + z2) / 2);
    wall.receiveShadow = true;
    parent.add(wall);
    return;
  }

  const leftEnd = opening.center - opening.width / 2;
  const rightStart = opening.center + opening.width / 2;
  if (leftEnd > Math.min(z1, z2)) {
    const depth = leftEnd - z1;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, depth), material);
    wall.position.set(x, height / 2, z1 + depth / 2);
    wall.receiveShadow = true;
    parent.add(wall);
  }
  if (rightStart < Math.max(z1, z2)) {
    const depth = z2 - rightStart;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(thickness, height, depth), material);
    wall.position.set(x, height / 2, rightStart + depth / 2);
    wall.receiveShadow = true;
    parent.add(wall);
  }
  if (opening.height < height) {
    const headerHeight = height - opening.height;
    const header = new THREE.Mesh(
      new THREE.BoxGeometry(thickness, headerHeight, opening.width),
      material,
    );
    header.position.set(x, opening.height + headerHeight / 2, opening.center);
    header.receiveShadow = true;
    parent.add(header);
  }
}

export function addBaseTrim(
  parent: THREE.Object3D,
  material: THREE.Material,
  x1: number,
  x2: number,
  z: number,
  rotationY = 0,
) {
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(Math.abs(x2 - x1), 0.1, 0.028),
    material,
  );
  trim.position.set((x1 + x2) / 2, 0.05, z);
  trim.rotation.y = rotationY;
  trim.castShadow = false;
  trim.receiveShadow = true;
  parent.add(trim);
  return trim;
}

export function addSkirtingX(
  parent: THREE.Object3D,
  material: THREE.Material,
  x1: number,
  x2: number,
  z: number,
  height = 0.09,
) {
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(Math.abs(x2 - x1), height, 0.025),
    material,
  );
  trim.position.set((x1 + x2) / 2, height / 2, z);
  trim.castShadow = false;
  parent.add(trim);
  return trim;
}

export function addDoorway(
  parent: THREE.Object3D,
  materials: Materials,
  options: {
    x: number;
    z: number;
    width?: number;
    height?: number;
    orientation?: 'x' | 'z';
    style?: 'glass' | 'timber' | 'metal';
    open?: boolean;
  },
) {
  const width = options.width ?? 1.7;
  const height = options.height ?? 2.75;
  const orientation = options.orientation ?? 'x';
  const style = options.style ?? 'glass';
  const group = new THREE.Group();
  group.position.set(options.x, 0, options.z);
  group.rotation.y = orientation === 'x' ? 0 : Math.PI / 2;

  const frameMaterial = style === 'metal' ? materials.blackMetal : materials.walnut;
  const postGeometry = new THREE.BoxGeometry(0.09, height + 0.1, 0.24);
  const postLeft = new THREE.Mesh(postGeometry, frameMaterial);
  postLeft.position.set(-width / 2 - 0.025, (height + 0.1) / 2, 0);
  postLeft.castShadow = true;
  group.add(postLeft);
  const postRight = postLeft.clone();
  postRight.position.x = width / 2 + 0.025;
  group.add(postRight);

  const header = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.24, 0.11, 0.24),
    frameMaterial,
  );
  header.position.set(0, height + 0.06, 0);
  group.add(header);

  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.2, 0.018, 0.42),
    materials.brass,
  );
  threshold.position.set(0, 0.012, 0);
  threshold.receiveShadow = true;
  group.add(threshold);

  if (style === 'glass') {
    const hinge = width / 2;
    const leafWidth = width / 2 - 0.02;
    ([-1, 1] as const).forEach((side) => {
      const leaf = new THREE.Group();
      leaf.position.set(side * hinge, 0, 0);
      const swing = side * (options.open === false ? 0 : 1.32);
      leaf.rotation.y = swing;
      const railMat = materials.blackMetal;
      const rail = (w: number, h: number, d: number, x: number, y: number) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), railMat);
        mesh.position.set(x, y, 0);
        mesh.castShadow = true;
        leaf.add(mesh);
      };
      rail(leafWidth, 0.06, 0.035, -side * leafWidth / 2, 0.08);
      rail(leafWidth, 0.055, 0.035, -side * leafWidth / 2, height - 0.06);
      rail(0.05, height, 0.035, 0, height / 2);
      rail(0.05, height, 0.035, -side * leafWidth, height / 2);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(leafWidth - 0.08, height - 0.16), materials.glass);
      pane.position.set(-side * leafWidth / 2, height / 2, 0);
      pane.castShadow = false;
      leaf.add(pane);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.32, 0.05), materials.brass);
      handle.position.set(-side * (leafWidth - 0.12), height * 0.48, 0.055);
      leaf.add(handle);
      group.add(leaf);
    });
  } else {
    const doorMaterial = style === 'timber' ? materials.walnut : materials.wallGraphite;
    const hinge = width / 2 - 0.03;
    const leaf = new THREE.Group();
    leaf.position.set(-hinge, 0, 0);
    leaf.rotation.y = options.open === false ? 0 : 1.15;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(width - 0.06, height - 0.07, 0.055), doorMaterial);
    panel.position.set((width - 0.06) / 2, (height - 0.07) / 2, 0);
    panel.castShadow = true;
    leaf.add(panel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.24, 0.05), materials.brass);
    handle.position.set(width - 0.18, height * 0.47, 0.055);
    leaf.add(handle);
    group.add(leaf);
  }

  parent.add(group);
  return group;
}

export function addWindow(
  parent: THREE.Object3D,
  materials: Materials,
  viewTexture: THREE.Texture,
  options: {
    x: number;
    y: number;
    z: number;
    width: number;
    height: number;
    rotationY?: number;
    curtains?: boolean;
    panes?: number;
    sill?: boolean;
  },
) {
  const {
    width,
    height,
    rotationY = 0,
    curtains = false,
    panes = 2,
    sill = true,
  } = options;
  const group = new THREE.Group();
  group.position.set(options.x, options.y, options.z);
  group.rotation.y = rotationY;

  const daylight = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: viewTexture, toneMapped: false }),
  );
  daylight.position.z = -0.055;
  group.add(daylight);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.05, height - 0.05), materials.glass);
  glass.position.z = 0.015;
  group.add(glass);

  const frame = materials.blackMetal;
  const top = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.06, 0.1), frame);
  top.position.set(0, height / 2, 0);
  group.add(top);
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.085, 0.16), frame);
  bottom.position.set(0, -height / 2, 0.02);
  group.add(bottom);
  for (let i = 0; i <= panes; i += 1) {
    const x = -width / 2 + (width / panes) * i;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, 0.075), frame);
    mullion.position.set(x, 0, 0);
    group.add(mullion);
  }
  const transom = new THREE.Mesh(new THREE.BoxGeometry(width, 0.032, 0.065), frame);
  transom.position.set(0, height * 0.2, 0);
  group.add(transom);

  if (curtains) {
    const curtainMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd8c4dc,
      transparent: true,
      opacity: 0.24,
      roughness: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (let i = 0; i < 3; i += 1) {
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(width / 3.6, height - 0.15), curtainMaterial);
      shade.position.set(-width / 2 + width / 3.6 / 2 + i * (width / 2.5), 0, 0.04);
      group.add(shade);
    }
  }

  if (sill) {
    const sillMesh = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.18, 0.045, 0.26),
      materials.stoneTop,
    );
    sillMesh.position.set(0, -height / 2 - 0.04, 0.06);
    sillMesh.castShadow = true;
    group.add(sillMesh);
  }

  parent.add(group);
  return group;
}

export function addDownlights(
  parent: THREE.Object3D,
  materials: Materials,
  positions: [number, number][],
  y: number,
  radius = 0.08,
) {
  positions.forEach(([x, z]) => {
    const trim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.012, 16),
      materials.blackMetal,
    );
    trim.position.set(x, y, z);
    parent.add(trim);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.78, 16), materials.downlight);
    glow.rotation.x = Math.PI / 2;
    glow.position.set(x, y - 0.008, z);
    parent.add(glow);
  });
}

export function addSoftLightPool(
  parent: THREE.Object3D,
  materials: Materials,
  width: number,
  depth: number,
  x: number,
  z: number,
  y = 0.015,
  opacity = 0.22,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,240,210,0.5)');
  gradient.addColorStop(0.5, 'rgba(255,240,210,0.15)');
  gradient.addColorStop(1, 'rgba(255,240,210,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.userData.noMerge = true;
  parent.add(mesh);
  return mesh;
}

export function addGlowTexture(opacity = 0.6, color = '201,162,75') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const gradient = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
  gradient.addColorStop(0, `rgba(${color},${opacity})`);
  gradient.addColorStop(0.35, `rgba(${color},${opacity * 0.4})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function addAccentLine(
  parent: THREE.Object3D,
  materials: Materials,
  width: number,
  x: number,
  y: number,
  z: number,
  rotationY = 0,
) {
  const strip = new THREE.Mesh(new THREE.BoxGeometry(width, 0.012, 0.012), materials.brass);
  strip.position.set(x, y, z);
  strip.rotation.y = rotationY;
  parent.add(strip);
  return strip;
}
