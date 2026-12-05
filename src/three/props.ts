import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  addBaseboard,
  box,
  cylinder,
  makeInstancedBoxes,
  place,
  plane,
  roundedBox,
} from './geometry';
import { makeContactShadow, makeSignTexture, type Materials } from './materials';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let seedCounter = 1;
function randomFactory(seed = seedCounter++) {
  let t = seed * 9301 + 49297;
  return () => {
    t = (t * 9301 + 49297) % 233280;
    return t / 233280;
  };
}

export function createDesk(
  materials: Materials,
  options: {
    width?: number;
    depth?: number;
    height?: number;
    top?: THREE.Material;
    frame?: THREE.Material;
    drawers?: 'left' | 'right' | 'none';
    modesty?: boolean;
    slim?: boolean;
  } = {},
) {
  const width = options.width ?? 1.8;
  const depth = options.depth ?? 0.84;
  const height = options.height ?? 0.74;
  const topMat = options.top ?? materials.oak;
  const frameMat = options.frame ?? materials.blackMetal;
  const group = new THREE.Group();
  group.name = 'Desk';

  const top = roundedBox(width, 0.045, depth, topMat, 0.018, 2);
  top.position.y = height;
  group.add(top);

  const apron = box(width - 0.16, 0.09, 0.035, frameMat, { castShadow: false });
  apron.position.set(0, height - 0.075, -depth / 2 + 0.055);
  group.add(apron);

  const legInset = 0.08;
  const legRadius = options.slim ? 0.018 : 0.025;
  const legMaterial = options.slim ? materials.blackMetal : frameMat;
  const legPositions: [number, number][] = [
    [-width / 2 + legInset, -depth / 2 + legInset],
    [width / 2 - legInset, -depth / 2 + legInset],
    [-width / 2 + legInset, depth / 2 - legInset],
    [width / 2 - legInset, depth / 2 - legInset],
  ];
  legPositions.forEach(([x, z]) => {
    const leg = cylinder(legRadius, legRadius, height - 0.04, legMaterial, 8);
    leg.position.set(x, (height - 0.04) / 2, z);
    group.add(leg);
  });

  if (options.modesty !== false) {
    const modesty = box(width - 0.3, height - 0.16, 0.018, frameMat, { castShadow: false });
    modesty.position.set(0, (height - 0.16) / 2 + 0.04, -depth / 2 + 0.12);
    group.add(modesty);
  }

  if (options.drawers && options.drawers !== 'none') {
    const drawerWidth = 0.42;
    const drawer = new THREE.Group();
    drawer.position.set(
      options.drawers === 'left' ? -width / 2 + 0.27 : width / 2 - 0.27,
      height - 0.09,
      0.02,
    );
    const carcass = roundedBox(drawerWidth, 0.62, depth - 0.14, frameMat, 0.01, 2);
    carcass.position.y = -0.31;
    drawer.add(carcass);
    for (let i = 0; i < 3; i += 1) {
      const front = box(drawerWidth - 0.04, 0.17, 0.018, topMat, { castShadow: false });
      front.position.set(0, -0.13 - i * 0.19, (depth - 0.14) / 2);
      drawer.add(front);
      const handle = cylinder(0.008, 0.008, 0.15, materials.brass, 8, { castShadow: false });
      handle.rotation.z = Math.PI / 2;
      handle.position.set(0, -0.13 - i * 0.19, (depth - 0.14) / 2 + 0.02);
      drawer.add(handle);
    }
    group.add(drawer);
  }

  const shadow = makeContactShadow(width + 0.35, depth + 0.35, 0.28);
  shadow.position.y = 0.012;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

export function createOfficeChair(
  materials: Materials,
  options: {
    fabric?: THREE.Material;
    executive?: boolean;
    accent?: THREE.Material;
    rotation?: number;
  } = {},
) {
  const fabric = options.fabric ?? materials.fabricDark;
  const frame = materials.blackMetal;
  const group = new THREE.Group();
  group.name = 'Office chair';
  if (options.rotation) group.rotation.y = options.rotation;

  const seat = roundedBox(0.47, 0.085, 0.46, fabric, 0.035, 3);
  seat.position.y = 0.48;
  group.add(seat);
  const seatEdge = box(0.47, 0.04, 0.44, frame, { castShadow: false });
  seatEdge.position.y = 0.435;
  group.add(seatEdge);

  const back = roundedBox(
    0.45,
    options.executive ? 0.72 : 0.51,
    0.07,
    fabric,
    0.035,
    3,
  );
  back.position.set(0, options.executive ? 0.94 : 0.8, -0.235);
  back.rotation.x = -0.1;
  group.add(back);

  if (options.executive) {
    const headrest = roundedBox(0.33, 0.17, 0.075, fabric, 0.04, 3);
    headrest.position.set(0, 1.36, -0.28);
    headrest.rotation.x = -0.12;
    group.add(headrest);
    const support = box(0.06, 0.16, 0.04, frame);
    support.position.set(0, 1.23, -0.27);
    support.rotation.x = -0.1;
    group.add(support);
  }

  const gas = cylinder(0.035, 0.045, 0.33, frame, 12);
  gas.position.y = 0.28;
  group.add(gas);

  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = box(0.035, 0.035, 0.32, frame, { castShadow: false });
    leg.position.set(Math.sin(angle) * 0.15, 0.09, Math.cos(angle) * 0.15);
    leg.rotation.y = angle;
    group.add(leg);
    const casing = cylinder(0.03, 0.03, 0.04, materials.blackMetal, 8, { castShadow: false });
    casing.position.set(Math.sin(angle) * 0.3, 0.055, Math.cos(angle) * 0.3);
    group.add(casing);
  }

  const armMaterial = options.accent ?? frame;
  ([-1, 1] as const).forEach((side) => {
    const support = box(0.035, 0.22, 0.035, armMaterial, { castShadow: false });
    support.position.set(side * 0.28, 0.63, -0.1);
    group.add(support);
    const arm = roundedBox(0.055, 0.035, 0.3, armMaterial, 0.015, 2, { castShadow: false });
    arm.position.set(side * 0.28, 0.75, -0.02);
    group.add(arm);
  });

  const shadow = makeContactShadow(0.9, 0.9, 0.24);
  shadow.position.y = 0.01;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

export function createMonitor(
  materials: Materials,
  texture: THREE.Texture,
  options: { width?: number; height?: number; stand?: boolean } = {},
) {
  const width = options.width ?? 0.68;
  const height = options.height ?? 0.42;
  const group = new THREE.Group();
  group.name = 'Monitor';

  const bezel = roundedBox(width + 0.035, height + 0.035, 0.035, materials.blackMetal, 0.012, 2, {
    castShadow: false,
  });
  bezel.position.y = height / 2 + 0.28;
  group.add(bezel);

  const screen = plane(
    width,
    height,
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    0,
    0,
    0,
    { noMerge: true },
  );
  screen.position.set(0, height / 2 + 0.28, 0.019);
  group.add(screen);

  const logo = box(0.028, 0.006, 0.005, materials.brushedMetal, { castShadow: false });
  logo.position.set(0, 0.305, 0.022);
  group.add(logo);

  if (options.stand !== false) {
    const neck = box(0.055, 0.25, 0.035, materials.blackMetal, { castShadow: false });
    neck.position.set(0, 0.15, -0.02);
    group.add(neck);
    const foot = roundedBox(0.36, 0.018, 0.21, materials.blackMetal, 0.03, 2, {
      castShadow: false,
    });
    foot.position.y = 0.02;
    group.add(foot);
  }

  return group;
}

export function createLaptop(materials: Materials, texture?: THREE.Texture) {
  const group = new THREE.Group();
  const base = roundedBox(0.34, 0.014, 0.24, materials.brushedMetal, 0.006, 2, {
    castShadow: false,
  });
  base.position.y = 0.01;
  group.add(base);
  const keys = box(0.29, 0.003, 0.17, materials.blackMetal, { castShadow: false });
  keys.position.set(0, 0.019, -0.02);
  group.add(keys);
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 0.015, -0.12);
  screenGroup.rotation.x = -1.9;
  const lid = roundedBox(0.34, 0.23, 0.012, materials.brushedMetal, 0.006, 2, {
    castShadow: false,
  });
  lid.position.y = 0.115;
  screenGroup.add(lid);
  if (texture) {
    const display = plane(
      0.3,
      0.19,
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
      0,
      0,
      0,
      { noMerge: true },
    );
    display.position.set(0, 0.115, 0.008);
    screenGroup.add(display);
  }
  group.add(screenGroup);
  return group;
}

export function createPottedPlant(
  materials: Materials,
  options: { height?: number; spread?: number; pot?: THREE.Material; seed?: number } = {},
) {
  const height = options.height ?? 1.1;
  const spread = options.spread ?? 0.55;
  const random = randomFactory(options.seed ?? seedCounter++);
  const group = new THREE.Group();
  group.name = 'Potted plant';

  const potHeight = height * 0.25;
  const pot = cylinder(0.16, 0.12, potHeight, options.pot ?? materials.stoneTop, 20, {
    castShadow: true,
  });
  pot.position.y = potHeight / 2;
  group.add(pot);

  const rim = cylinder(0.17, 0.17, 0.025, options.pot ?? materials.stoneTop, 20, {
    castShadow: false,
  });
  rim.position.y = potHeight - 0.005;
  group.add(rim);

  const soil = cylinder(0.145, 0.145, 0.01, materials.soil, 18, { castShadow: false });
  soil.position.y = potHeight + 0.005;
  group.add(soil);

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.07, 0.08, 0.08, 0.29, 0, 0.46);
  leafShape.bezierCurveTo(-0.08, 0.29, -0.07, 0.08, 0, 0);

  const stems: THREE.BufferGeometry[] = [];
  const leavesDark: THREE.BufferGeometry[] = [];
  const leavesLight: THREE.BufferGeometry[] = [];
  const stemMaterial = materials.trunk;
  const leafCount = 26;
  for (let i = 0; i < leafCount; i += 1) {
    const angle = random() * Math.PI * 2;
    const lean = 0.35 + random() * 0.9;
    const stemHeight = height * (0.34 + random() * 0.48);
    const stemGeom = new THREE.CylinderGeometry(0.005, 0.008, stemHeight, 5);
    stemGeom.translate(0, stemHeight / 2, 0);
    stemGeom.rotateZ((random() - 0.5) * 0.3);
    stemGeom.rotateX((random() - 0.5) * 0.3);
    stemGeom.rotateY(angle);
    stemGeom.translate(0, potHeight, 0);
    stems.push(stemGeom);

    const leaf = new THREE.ShapeGeometry(leafShape, 6);
    const scale = 0.7 + random() * 0.6;
    leaf.scale(scale * spread, scale * spread * 1.4, scale);
    leaf.rotateX(-Math.PI / 2 + lean + (random() - 0.5) * 0.5);
    leaf.rotateY(angle + (random() - 0.5) * 0.7);
    leaf.translate(
      Math.sin(angle) * (0.08 + random() * spread * 0.3),
      potHeight + stemHeight * (0.7 + random() * 0.25),
      Math.cos(angle) * (0.08 + random() * spread * 0.3),
    );
    (random() > 0.4 ? leavesLight : leavesDark).push(leaf);
  }

  const stemsMesh = new THREE.Mesh(mergeGeometries(stems, false)!, stemMaterial);
  stemsMesh.castShadow = true;
  group.add(stemsMesh);

  const darkMesh = new THREE.Mesh(mergeGeometries(leavesDark, false)!, materials.foliage);
  darkMesh.castShadow = true;
  group.add(darkMesh);

  const lightMesh = new THREE.Mesh(mergeGeometries(leavesLight, false)!, materials.foliageLight);
  lightMesh.castShadow = true;
  group.add(lightMesh);

  const shadow = makeContactShadow(0.7, 0.7, 0.25);
  shadow.position.y = 0.012;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

export function createTree(
  materials: Materials,
  options: { height?: number; spread?: number; seed?: number } = {},
) {
  const height = options.height ?? 4.2;
  const spread = options.spread ?? 1.4;
  const random = randomFactory(options.seed ?? seedCounter++);
  const group = new THREE.Group();
  group.name = 'Tree';

  const trunkGeom = new THREE.CylinderGeometry(0.08, 0.17, height * 0.62, 7);
  trunkGeom.translate(0, height * 0.31, 0);
  const trunk = new THREE.Mesh(trunkGeom, materials.trunk);
  trunk.castShadow = true;
  group.add(trunk);

  const branches: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i += 1) {
    const branch = new THREE.CylinderGeometry(0.025, 0.055, height * 0.32, 5);
    branch.translate(0, height * 0.16, 0);
    branch.rotateZ(0.5 + random() * 0.35);
    branch.rotateY(random() * Math.PI * 2);
    branch.translate(0, height * 0.48, 0);
    branches.push(branch);
  }
  const branchMesh = new THREE.Mesh(mergeGeometries(branches, false)!, materials.trunk);
  branchMesh.castShadow = true;
  group.add(branchMesh);

  const canopiesDark: THREE.BufferGeometry[] = [];
  const canopiesLight: THREE.BufferGeometry[] = [];
  const canopyBase = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 11; i += 1) {
    const geom = canopyBase.clone();
    const scale = spread * (0.45 + random() * 0.55);
    geom.scale(scale, scale * (0.55 + random() * 0.35), scale);
    const angle = random() * Math.PI * 2;
    const radius = spread * (0.15 + random() * 0.55);
    geom.translate(
      Math.cos(angle) * radius,
      height * (0.62 + random() * 0.27),
      Math.sin(angle) * radius,
    );
    (random() > 0.45 ? canopiesLight : canopiesDark).push(geom);
  }
  canopyBase.dispose();

  const canopy = new THREE.Mesh(mergeGeometries(canopiesDark, false)!, materials.foliage);
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  group.add(canopy);
  const canopyLight = new THREE.Mesh(mergeGeometries(canopiesLight, false)!, materials.foliageLight);
  canopyLight.castShadow = true;
  group.add(canopyLight);

  const shadow = makeContactShadow(spread * 2.2, spread * 2.2, 0.3);
  shadow.position.y = 0.013;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

export function createPendant(
  materials: Materials,
  options: { drop?: number; radius?: number; shade?: THREE.Material; glow?: THREE.Material } = {},
) {
  const drop = options.drop ?? 1.3;
  const radius = options.radius ?? 0.24;
  const group = new THREE.Group();
  group.name = 'Pendant light';

  const canopy = cylinder(0.075, 0.085, 0.035, materials.blackMetal, 16, { castShadow: false });
  canopy.position.y = 0;
  group.add(canopy);

  const cable = cylinder(0.006, 0.006, drop, materials.blackMetal, 6, { castShadow: false });
  cable.position.y = -drop / 2;
  group.add(cable);

  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.45, radius, radius * 0.7, 28, 1, true),
    options.shade ?? materials.blackMetal,
  );
  shade.position.y = -drop - radius * 0.1;
  shade.castShadow = true;
  group.add(shade);

  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.44, radius * 0.98, radius * 0.68, 28, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xf2e2c4,
      emissive: 0xf2e2c4,
      emissiveIntensity: 0.8,
      side: THREE.BackSide,
      roughness: 0.9,
    }),
  );
  inner.position.y = -drop - radius * 0.1;
  group.add(inner);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.22, 12, 8),
    options.glow ?? materials.lampWarm,
  );
  bulb.position.y = -drop - radius * 0.1;
  group.add(bulb);

  return group;
}

export function createLinearLight(
  materials: Materials,
  length: number,
  width = 0.16,
  options: { dark?: boolean } = {},
) {
  const group = new THREE.Group();
  group.name = 'Linear light';
  const frame = box(length + 0.08, 0.05, width + 0.08, options.dark ? materials.ceilingDark : materials.blackMetal, {
    castShadow: false,
  });
  group.add(frame);
  const panel = box(length, 0.018, width, materials.lampGlow, { castShadow: false });
  panel.position.y = -0.036;
  group.add(panel);
  return group;
}

export function createDownlight(materials: Materials, radius = 0.09) {
  const group = new THREE.Group();
  const trim = cylinder(radius, radius, 0.012, materials.blackMetal, 20, { castShadow: false });
  group.add(trim);
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.78, 20),
    materials.downlight,
  );
  glow.position.y = -0.01;
  glow.rotation.x = Math.PI / 2;
  group.add(glow);
  return group;
}

export function createWallArt(materials: Materials, variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 340;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const random = randomFactory(31 + variant);

  ctx.fillStyle = variant % 2 === 0 ? '#eae4dc' : '#161519';
  ctx.fillRect(0, 0, 512, 340);
  ctx.fillStyle = variant % 2 === 0 ? 'rgba(138,106,40,0.08)' : 'rgba(201,162,75,0.08)';
  ctx.fillRect(0, 0, 512, 340);

  if (variant % 3 === 0) {
    ctx.strokeStyle = variant % 2 === 0 ? 'rgba(42,38,34,0.45)' : 'rgba(232,207,143,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 6) {
      const y = 192 + Math.sin(x * 0.018) * 46 + Math.cos(x * 0.04) * 16;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = variant % 2 === 0 ? '#2b2830' : '#c9a24b';
    ctx.beginPath();
    ctx.arc(348, 132, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = variant % 2 === 0 ? '#c9a24b' : '#e8cf8f';
    ctx.beginPath();
    ctx.arc(210, 148, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = variant % 2 === 0 ? 'rgba(42,38,34,0.22)' : 'rgba(250,247,241,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(54 + i * 57, 56);
      ctx.lineTo(54 + i * 57, 284);
      ctx.stroke();
    }
  } else if (variant % 3 === 1) {
    ctx.strokeStyle = variant % 2 === 0 ? 'rgba(42,38,34,0.3)' : 'rgba(250,247,241,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i += 1) {
      const r = 28 + i * 15;
      ctx.beginPath();
      ctx.arc(256, 170, r, -0.45 + random() * 0.2, 2.2 + random() * 0.3);
      ctx.stroke();
    }
    ctx.fillStyle = variant % 2 === 0 ? '#232026' : '#eae4dc';
    ctx.fillRect(80, 62, 140, 8);
    ctx.fillRect(80, 78, 54, 3);
    ctx.fillStyle = '#c9a24b';
    ctx.fillRect(360, 252, 74, 22);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, 512, 340);
    gradient.addColorStop(0, variant % 2 === 0 ? '#e3dcd2' : '#1b1a1f');
    gradient.addColorStop(1, variant % 2 === 0 ? '#c9c0b2' : '#0d0c10');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 340);
    ctx.fillStyle = variant % 2 === 0 ? 'rgba(40,36,42,0.52)' : 'rgba(201,162,75,0.38)';
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.lineTo(246, 60);
    ctx.lineTo(512, 220);
    ctx.lineTo(512, 340);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = variant % 2 === 0 ? 'rgba(250,247,241,0.78)' : 'rgba(250,247,241,0.18)';
    ctx.beginPath();
    ctx.moveTo(256, 68);
    ctx.lineTo(290, 68);
    ctx.lineTo(290, 244);
    ctx.lineTo(256, 244);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = variant % 2 === 0 ? 'rgba(42,38,34,0.32)' : 'rgba(250,247,241,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1, 1, 510, 338);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  group.name = 'Framed artwork';
  const frame = box(1.36, 0.94, 0.035, materials.brass, { castShadow: false });
  group.add(frame);
  const matte = box(1.25, 0.83, 0.012, materials.paper, { castShadow: false });
  matte.position.z = 0.023;
  group.add(matte);
  const image = plane(
    1.16,
    0.74,
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  image.position.z = 0.032;
  group.add(image);
  return group;
}

export function createShelving(
  materials: Materials,
  options: {
    width?: number;
    height?: number;
    depth?: number;
    shelves?: number;
    files?: boolean;
    open?: boolean;
    seed?: number;
  } = {},
) {
  const width = options.width ?? 1.4;
  const height = options.height ?? 2.1;
  const depth = options.depth ?? 0.38;
  const shelves = options.shelves ?? 5;
  const random = randomFactory(options.seed ?? seedCounter++);
  const group = new THREE.Group();
  group.name = 'Shelving';

  const panelMat = materials.walnut;
  const sideA = box(0.035, height, depth, panelMat);
  sideA.position.set(-width / 2, height / 2, 0);
  group.add(sideA);
  const sideB = sideA.clone();
  sideB.position.x = width / 2;
  group.add(sideB);

  const back = box(width, height, 0.018, materials.wallGraphite, { castShadow: false });
  back.position.set(0, height / 2, -depth / 2 + 0.01);
  group.add(back);

  const gap = (height - 0.1) / shelves;
  const fileTransforms: { position: [number, number, number]; scale: [number, number, number]; color: string }[] = [];
  for (let i = 0; i <= shelves; i += 1) {
    const y = 0.05 + i * gap;
    const board = box(width, 0.025, depth, panelMat, { castShadow: false });
    board.position.set(0, y, 0);
    group.add(board);
    if (i < shelves && options.files !== false) {
      const rows = 2;
      for (let row = 0; row < rows; row += 1) {
        const z = -depth / 2 + 0.11 + row * 0.14;
        let x = -width / 2 + 0.1;
        while (x < width / 2 - 0.08) {
          const w = 0.06 + random() * 0.04;
          const h = gap * (0.45 + random() * 0.25);
          const cream = random() > 0.35;
          fileTransforms.push({
            position: [x, y + h / 2 + 0.016, z],
            scale: [w, h, 0.09 + random() * 0.035],
            color: cream ? (random() > 0.5 ? '#eae4d8' : '#cec5b6') : '#322b36',
          });
          x += w + 0.015;
        }
      }
    }
  }

  if (fileTransforms.length) {
    const fileMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
    const files = makeInstancedBoxes(fileMaterial, fileTransforms);
    group.add(files);
  }

  return group;
}

export function createFolder(options: { color?: number; size?: number } = {}) {
  const size = options.size ?? 1;
  const group = new THREE.Group();
  group.name = 'Enquiry folder';
  const coverMat = new THREE.MeshStandardMaterial({
    color: options.color ?? 0xbf9560,
    roughness: 0.75,
  });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xe6d8bf, roughness: 0.85 });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.9 });

  const base = roundedBox(0.37 * size, 0.018 * size, 0.27 * size, coverMat, 0.004, 2, {
    castShadow: false,
  });
  group.add(base);

  for (let i = 0; i < 3; i += 1) {
    const paper = box(0.32 * size, 0.005, 0.23 * size, paperMat, { castShadow: false });
    paper.position.y = 0.012 + i * 0.006;
    paper.rotation.y = (i - 1.2) * 0.012;
    group.add(paper);
  }

  const tab = box(0.11 * size, 0.018, 0.055 * size, innerMat, { castShadow: false });
  tab.position.set(-0.09 * size, 0.012, -0.16 * size);
  group.add(tab);

  const coverPivot = new THREE.Group();
  coverPivot.position.set(0, 0.036 * size, -0.135 * size);
  const top = roundedBox(0.37 * size, 0.017 * size, 0.27 * size, coverMat, 0.004, 2, {
    castShadow: false,
  });
  top.position.set(0.006, 0.008 * size, 0.135 * size);
  top.rotation.x = -0.035;
  coverPivot.add(top);

  const label = box(0.13 * size, 0.004, 0.08 * size, paperMat, { castShadow: false });
  label.position.set(0.06 * size, 0.019 * size, 0.165 * size);
  coverPivot.add(label);

  const clasp = box(0.05 * size, 0.006, 0.014 * size, new THREE.MeshStandardMaterial({ color: 0xc9a24b, metalness: 0.88, roughness: 0.28 }), { castShadow: false });
  clasp.position.set(0, 0.018 * size, 0.26 * size);
  coverPivot.add(clasp);

  group.add(coverPivot);
  group.userData.coverPivot = coverPivot;

  return group;
}

export function createLadder(materials: Materials) {
  const group = new THREE.Group();
  group.name = 'Step ladder';
  const rail = materials.brushedMetal;
  ([-1, 1] as const).forEach((side) => {
    const bar = roundedBox(0.06, 2.1, 0.06, rail, 0.012, 2);
    bar.position.set(side * 0.23, 1.05, 0);
    group.add(bar);
  });
  for (let i = 0; i < 5; i += 1) {
    const step = box(0.48, 0.04, 0.08, materials.blackMetal, { castShadow: false });
    step.position.set(0, 0.32 + i * 0.36, 0);
    group.add(step);
  }
  return group;
}

export function createSign(
  title: string,
  subtitle: string,
  materials: Materials,
  options: { width?: number; height?: number; light?: boolean } = {},
) {
  const width = options.width ?? 1.2;
  const height = options.height ?? 0.3;
  const group = new THREE.Group();
  group.name = `Sign: ${title}`;
  const back = box(width + 0.05, height + 0.04, 0.035, options.light ? materials.paper : materials.wallDark, {
    castShadow: false,
  });
  group.add(back);
  const texture = makeSignTexture(title, subtitle, { light: options.light });
  const face = plane(
    width,
    height,
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  face.position.z = 0.02;
  group.add(face);
  return group;
}

export function createClock(materials: Materials) {
  const group = new THREE.Group();
  group.name = 'Clock';
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 10, 32), materials.blackMetal);
  group.add(ring);
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 32),
    new THREE.MeshStandardMaterial({ color: 0xece6d9, roughness: 0.6 }),
  );
  face.position.z = -0.003;
  group.add(face);
  const handMat = materials.blackMetal;
  const hourHand = box(0.009, 0.1, 0.008, handMat, { castShadow: false });
  hourHand.position.set(0.025, 0.04, 0.008);
  hourHand.rotation.z = -0.65;
  group.add(hourHand);
  const minuteHand = box(0.007, 0.15, 0.008, handMat, { castShadow: false });
  minuteHand.position.set(0.04, 0.045, 0.01);
  minuteHand.rotation.z = -1.2;
  group.add(minuteHand);
  const pin = cylinder(0.014, 0.014, 0.016, materials.brass, 12);
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.018;
  group.add(pin);
  return group;
}

export function createVase(materials: Materials) {
  const group = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.05, 0),
    new THREE.Vector2(0.09, 0.04),
    new THREE.Vector2(0.11, 0.16),
    new THREE.Vector2(0.08, 0.28),
    new THREE.Vector2(0.055, 0.34),
    new THREE.Vector2(0.06, 0.37),
  ];
  const geometry = new THREE.LatheGeometry(profile, 24);
  const mesh = new THREE.Mesh(geometry, materials.stoneTop);
  mesh.castShadow = true;
  group.add(mesh);
  const stems: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 5; i += 1) {
    const stem = new THREE.CylinderGeometry(0.0035, 0.0045, 0.5 + i * 0.07, 5);
    stem.translate(0, 0.55, 0);
    stem.rotateZ((i - 2) * 0.12);
    stem.rotateY(i * 1.7);
    stems.push(stem);
  }
  const stemMesh = new THREE.Mesh(mergeGeometries(stems, false)!, materials.trunk);
  group.add(stemMesh);
  return group;
}

export function createSculpture(materials: Materials) {
  const group = new THREE.Group();
  group.name = 'Sculpture';
  const base = cylinder(0.32, 0.36, 0.08, materials.blackMetal, 28);
  base.position.y = 0.04;
  group.add(base);
  for (let i = 0; i < 3; i += 1) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.3 - i * 0.06, 0.018, 10, 40, Math.PI * 1.45),
      i === 1 ? materials.goldPaint : materials.brass,
    );
    mesh.rotation.set(Math.PI / 2 + i * 0.12, 0, i * 0.8);
    mesh.position.y = 0.18 + i * 0.26;
    mesh.castShadow = true;
    group.add(mesh);
  }
  return group;
}

export function createPaperStack(materials: Materials, count = 4) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i += 1) {
    const paper = box(0.28, 0.012, 0.2, materials.paper, { castShadow: false });
    paper.position.set((i % 2 ? 0.005 : -0.003) * i, i * 0.014, (i % 3 ? 0.004 : -0.002) * i);
    paper.rotation.y = (i - 1.5) * 0.018;
    group.add(paper);
  }
  return group;
}

export function createBin(materials: Materials) {
  const group = new THREE.Group();
  const bin = cylinder(0.15, 0.13, 0.38, materials.brushedMetal, 18);
  bin.position.y = 0.19;
  group.add(bin);
  const rim = cylinder(0.155, 0.155, 0.015, materials.blackMetal, 18, { castShadow: false });
  rim.position.y = 0.38;
  group.add(rim);
  return group;
}

export function createWorkbench(materials: Materials, width = 2.4) {
  const group = new THREE.Group();
  group.name = 'Workbench';
  const top = roundedBox(width, 0.08, 0.78, materials.oak, 0.01, 2);
  top.position.y = 0.92;
  group.add(top);
  const frameMat = materials.blackMetal;
  for (const x of [-width / 2 + 0.08, width / 2 - 0.08]) {
    for (const z of [-0.3, 0.3]) {
      const leg = box(0.08, 0.88, 0.08, frameMat);
      leg.position.set(x, 0.44, z);
      group.add(leg);
    }
  }
  const lower = box(width - 0.14, 0.045, 0.68, frameMat, { castShadow: false });
  lower.position.y = 0.22;
  group.add(lower);
  const pegboard = box(width, 0.78, 0.025, materials.wallGraphite, { castShadow: false });
  pegboard.position.set(0, 1.4, -0.37);
  group.add(pegboard);

  const holeMaterial = materials.blackMetal;
  const holes = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.008, 8),
    holeMaterial,
    Math.floor(width / 0.1) * 6,
  );
  const matrix = new THREE.Matrix4();
  let index = 0;
  for (let x = -width / 2 + 0.06; x < width / 2 - 0.05; x += 0.1) {
    for (let y = 1.12; y < 1.72; y += 0.1) {
      matrix.makeTranslation(x, y, -0.355);
      holes.setMatrixAt(index, matrix);
      index += 1;
    }
  }
  holes.count = index;
  holes.instanceMatrix.needsUpdate = true;
  group.add(holes);

  const shadow = makeContactShadow(width + 0.3, 1.2, 0.28);
  shadow.position.y = 0.012;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

export function addRug(
  parent: THREE.Object3D,
  materials: Materials,
  width: number,
  depth: number,
  x: number,
  z: number,
) {
  const rug = plane(width, depth, materials.rug, -Math.PI / 2, 0, 0, {
    receiveShadow: true,
    noMerge: true,
  });
  rug.position.set(x, 0.013, z);
  parent.add(rug);
  return rug;
}

export function addSkirting(
  parent: THREE.Object3D,
  width: number,
  x: number,
  y: number,
  z: number,
  rotationY = 0,
) {
  return addBaseboard(parent, width, new THREE.MeshStandardMaterial({ color: 0xd6cfc0 }), x, z, rotationY);
}

export function createTackBoard(materials: Materials) {
  const group = new THREE.Group();
  const frame = box(2.6, 1.5, 0.045, materials.walnut);
  group.add(frame);
  const cork = box(2.48, 1.38, 0.02, new THREE.MeshStandardMaterial({ color: 0x9d7f5e, roughness: 1 }), {
    castShadow: false,
  });
  cork.position.z = 0.028;
  group.add(cork);
  const random = randomFactory(413);
  for (let i = 0; i < 9; i += 1) {
    const note = box(0.17, 0.22, 0.004, i % 3 === 0 ? materials.paper : materials.paperDark, {
      castShadow: false,
    });
    note.position.set(-0.9 + random() * 1.8, -0.4 + random() * 0.8, 0.042);
    note.rotation.z = (random() - 0.5) * 0.14;
    group.add(note);
  }
  return group;
}

export function createBoxStack(materials: Materials, count = 3) {
  const group = new THREE.Group();
  const cardboard = new THREE.MeshStandardMaterial({ color: 0xa7865e, roughness: 0.9 });
  for (let i = 0; i < count; i += 1) {
    const size = 0.38 - i * 0.035;
    const carton = roundedBox(size, size * 0.62, size * 0.8, cardboard, 0.01, 2);
    carton.position.y = size * 0.31 + i * size * 0.58;
    carton.rotation.y = (i - 1) * 0.2;
    group.add(carton);
    const tape = box(size * 0.12, 0.002, size * 0.8, materials.paper, { castShadow: false });
    tape.position.y = size * 0.62 + i * size * 0.58 + 0.001;
    tape.rotation.y = (i - 1) * 0.2;
    group.add(tape);
  }
  return group;
}

export function createFileBox(materials: Materials, label = '') {
  const group = new THREE.Group();
  const boxMat = materials.paperDark;
  const body = box(0.36, 0.27, 0.48, boxMat, { castShadow: false });
  body.position.y = 0.135;
  group.add(body);
  const lid = box(0.36, 0.02, 0.48, materials.paper, { castShadow: false });
  lid.position.y = 0.284;
  group.add(lid);
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.007, 6, 12, Math.PI),
    materials.blackMetal,
  );
  handle.position.set(0, 0.29, 0.1);
  group.add(handle);
  if (label) {
    const texture = makeSignTexture(label, '', { light: true });
    const tag = plane(
      0.14,
      0.045,
      new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
      0,
      0,
      0,
      { noMerge: true, castShadow: false },
    );
    tag.position.set(0, 0.2, 0.242);
    group.add(tag);
  }
  return group;
}

export { RoundedBoxGeometry };
