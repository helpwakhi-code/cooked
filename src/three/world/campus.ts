import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  addDoorway,
  addDownlights,
  addFloor,
  addGlowTexture,
  addWindow,
  type BuiltArea,
  type WorldContext,
} from './shared';
import { bakeStatic, box, cylinder, place, plane, roundedBox } from '../geometry';
import {
  createBoxStack,
  createPottedPlant,
  createSculpture,
  createSign,
  createTree,
} from '../props';

function createShrub(materials: WorldContext['materials'], seed = 3, radius = 0.55) {
  const group = new THREE.Group();
  let state = seed * 9127;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  const dark: THREE.BufferGeometry[] = [];
  const light: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i += 1) {
    const geometry = new THREE.IcosahedronGeometry(radius * (0.4 + random() * 0.4), 1);
    geometry.scale(1, 0.72, 1);
    geometry.translate(
      (random() - 0.5) * radius * 1.2,
      radius * 0.35 + random() * radius * 0.4,
      (random() - 0.5) * radius * 1.2,
    );
    (random() > 0.4 ? light : dark).push(geometry);
  }
  const mesh = new THREE.Mesh(mergeGeometries(dark, false)!, materials.foliage);
  mesh.castShadow = true;
  group.add(mesh);
  const lightMesh = new THREE.Mesh(mergeGeometries(light, false)!, materials.foliageLight);
  lightMesh.castShadow = true;
  group.add(lightMesh);
  return group;
}

function createPlanter(
  materials: WorldContext['materials'],
  width: number,
  depth: number,
  seed: number,
) {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xaaa294, roughness: 0.86 });
  const rim = box(width, 0.42, depth, stone);
  rim.position.y = 0.21;
  group.add(rim);
  const soil = box(width - 0.16, 0.05, depth - 0.16, materials.soil, { castShadow: false });
  soil.position.y = 0.43;
  group.add(soil);
  const shrub = createShrub(materials, seed, Math.min(width, depth) * 0.34);
  shrub.position.y = 0.45;
  group.add(shrub);
  return group;
}

function createBench(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  const wood = materials.oak;
  for (let i = 0; i < 5; i += 1) {
    const slat = roundedBox(1.85, 0.045, 0.11, wood, 0.012, 2);
    slat.position.set(0, 0.45, -0.22 + i * 0.11);
    group.add(slat);
  }
  for (let i = 0; i < 3; i += 1) {
    const slat = roundedBox(1.85, 0.1, 0.035, wood, 0.012, 2);
    slat.position.set(0, 0.64 + i * 0.12, -0.29);
    group.add(slat);
  }
  for (const x of [-0.7, 0.7]) {
    const leg = box(0.055, 0.45, 0.5, materials.blackMetal);
    leg.position.set(x, 0.225, 0);
    group.add(leg);
    const backSupport = box(0.05, 0.5, 0.055, materials.blackMetal);
    backSupport.position.set(x, 0.56, -0.29);
    backSupport.rotation.x = 0.08;
    group.add(backSupport);
  }
  return group;
}

export function buildCampus(ctx: WorldContext): BuiltArea {
  const { materials, windowView, boardTexture, aboutTexture } = ctx;
  const area = new THREE.Group();
  area.name = 'Campus courtyard';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const facadeMaterial = new THREE.MeshStandardMaterial({
    map: ctx.textures.surface,
    color: 0x6a5a72,
    roughness: 0.78,
    metalness: 0.03,
  });
  const stoneBand = new THREE.MeshStandardMaterial({
    color: 0x8a7a68,
    roughness: 0.72,
  });
  const exteriorDark = new THREE.MeshStandardMaterial({
    color: 0x241b2d,
    roughness: 0.6,
    metalness: 0.15,
  });

  // Paving and a defined approach path.
  addFloor(staticRoot, materials.paving, -26, 26, -31.5, -14, 0);
  const pathMaterial = new THREE.MeshStandardMaterial({
    map: ctx.textures.surface,
    color: 0x8f7f6d,
    roughness: 0.65,
  });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 17.8), pathMaterial);
  path.rotation.x = -Math.PI / 2;
  path.position.set(-1.1, 0.012, -22.7);
  path.receiveShadow = true;
  path.userData.noMerge = true;
  staticRoot.add(path);

  for (const x of [-6.0, 3.8]) {
    const strip = box(0.045, 0.008, 17.6, materials.brass, { castShadow: false });
    strip.position.set(x, 0.021, -22.7);
    staticRoot.add(strip);
  }

  // Reception building facade behind the visitor.
  addWallFrontFacade(staticRoot, materials, facadeMaterial, stoneBand, exteriorDark, {
    z: -14,
    openingX: -5.55,
    width: 52,
    height: 10.5,
  });
  addDoorway(staticRoot, materials, {
    x: -5.55,
    z: -14.08,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'glass',
  });

  // The corporate law building ahead, with the information board and entrance.
  addWallFrontFacade(staticRoot, materials, facadeMaterial, stoneBand, exteriorDark, {
    z: -31.5,
    openingX: 3.65,
    width: 52,
    height: 11.5,
    entranceCanopy: true,
  });
  addDoorway(staticRoot, materials, {
    x: 3.65,
    z: -31.45,
    width: 2.2,
    height: 2.9,
    orientation: 'x',
    style: 'glass',
  });

  // Vestibule into the corporate law office.
  addFloor(staticRoot, materials.floorMarble, 2.45, 5.0, -33.0, -31.5);
  const vestibuleCeiling = box(2.8, 0.08, 1.6, materials.ceiling, { castShadow: false });
  vestibuleCeiling.position.set(3.72, 3.08, -32.25);
  staticRoot.add(vestibuleCeiling);
  const vestibuleWallA = box(0.16, 3.1, 1.6, materials.wall, { castShadow: false });
  vestibuleWallA.position.set(2.45, 1.55, -32.25);
  staticRoot.add(vestibuleWallA);
  const vestibuleWallB = vestibuleWallA.clone();
  vestibuleWallB.position.x = 5.0;
  staticRoot.add(vestibuleWallB);
  addDownlights(staticRoot, materials, [[3.72, -32.2]], 3.04);

  // Physical information board on the plaza facade.
  const boardWidth = 6.4;
  const boardHeight = 3.25;
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-2.9, 2.62, -31.28);
  const boardBacking = box(boardWidth + 0.28, boardHeight + 0.28, 0.12, exteriorDark);
  boardGroup.add(boardBacking);
  const boardFace = plane(
    boardWidth,
    boardHeight,
    new THREE.MeshBasicMaterial({ map: boardTexture, toneMapped: false }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  boardFace.position.z = 0.071;
  boardGroup.add(boardFace);
  // Mission and vision live ON the billboard: a face glued to the board that
  // only fades in while the camera is actually in front of it.
  const aboutMaterial = new THREE.MeshBasicMaterial({
    map: aboutTexture,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    toneMapped: false,
  });
  const aboutFace = plane(boardWidth, boardHeight, aboutMaterial, 0, 0, 0, { noMerge: true, castShadow: false });
  aboutFace.position.z = 0.075;
  aboutFace.visible = false;
  boardGroup.add(aboutFace);
  const frameTop = box(boardWidth + 0.34, 0.05, 0.06, materials.brass, { castShadow: false });
  frameTop.position.set(0, boardHeight / 2 + 0.14, 0.08);
  boardGroup.add(frameTop);
  const frameBottom = frameTop.clone();
  frameBottom.position.y = -boardHeight / 2 - 0.14;
  boardGroup.add(frameBottom);
  for (const x of [-boardWidth / 2 - 0.14, boardWidth / 2 + 0.14]) {
    const side = box(0.05, boardHeight + 0.33, 0.06, materials.brass, { castShadow: false });
    side.position.set(x, 0, 0.08);
    boardGroup.add(side);
  }
  const boardGlow = plane(
    9,
    5,
    new THREE.MeshBasicMaterial({
      map: addGlowTexture(0.22, '240,226,200'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    0,
    0,
    0,
    { noMerge: true },
  );
  boardGlow.position.z = 0.05;
  boardGroup.add(boardGlow);
  staticRoot.add(boardGroup);

  const boardAwning = box(7.6, 0.14, 2.2, stoneBand);
  boardAwning.position.set(-2.9, 4.62, -30.5);
  staticRoot.add(boardAwning);
  for (const x of [-6.2, 0.4]) {
    const support = box(0.07, 4.5, 0.07, materials.brass);
    support.position.set(x, 2.25, -29.5);
    staticRoot.add(support);
  }
  addDownlights(staticRoot, materials, [[-5.1, -30.7], [-2.9, -30.7], [-0.7, -30.7]], 4.54);

  // Entrance signage
  const entrySign = createSign('Corporate', 'ARIS ATTORNEYS AT LAW', materials, {
    width: 1.8,
    height: 0.42,
    light: false,
  });
  entrySign.position.set(3.65, 3.78, -31.24);
  staticRoot.add(entrySign);

  // Upper window bands.
  for (let i = 0; i < 4; i += 1) {
    addWindow(staticRoot, materials, windowView, {
      x: 3.65 + (i - 1.5) * 5.6,
      y: 7.1,
      z: -31.27,
      width: 3.6,
      height: 2.35,
      rotationY: 0,
      panes: 2,
      sill: false,
    });
  }
  addWindow(staticRoot, materials, windowView, {
    x: -12.8,
    y: 6.1,
    z: -31.27,
    width: 6.2,
    height: 2.8,
    rotationY: 0,
    panes: 3,
    sill: false,
  });
  addWindow(staticRoot, materials, windowView, {
    x: 14.0,
    y: 5.4,
    z: -31.27,
    width: 6.0,
    height: 2.6,
    rotationY: 0,
    panes: 3,
    sill: false,
  });

  // Opposite facade windows (only visible when turning around).
  addWindow(staticRoot, materials, ctx.windowViewWarm, {
    x: -14.3,
    y: 6.2,
    z: -14.23,
    width: 6.4,
    height: 2.7,
    rotationY: Math.PI,
    panes: 3,
    sill: false,
  });
  addWindow(staticRoot, materials, ctx.windowViewWarm, {
    x: 13.2,
    y: 5.8,
    z: -14.23,
    width: 6.8,
    height: 2.7,
    rotationY: Math.PI,
    panes: 3,
    sill: false,
  });

  // Side wings frame the plaza.
  const leftWing = new THREE.Group();
  const leftBlock = box(4.5, 9.5, 17.5, facadeMaterial);
  leftBlock.position.set(-22, 4.75, -22.75);
  leftWing.add(leftBlock);
  const leftBand = box(0.25, 0.5, 17.5, stoneBand);
  leftBand.position.set(-19.72, 4.1, -22.75);
  leftWing.add(leftBand);
  staticRoot.add(leftWing);

  const rightBlock = box(4.5, 8.4, 17.5, facadeMaterial);
  rightBlock.position.set(23, 4.2, -22.75);
  staticRoot.add(rightBlock);

  // Planters, trees, benches and a water feature.
  const planterA = createPlanter(materials, 4.6, 2.4, 14);
  planterA.position.set(-11.2, 0, -19.2);
  staticRoot.add(planterA);
  const treeA = createTree(materials, { height: 5.4, spread: 1.6, seed: 5 });
  treeA.position.set(-11.2, 0.42, -19.8);
  staticRoot.add(treeA);

  const planterB = createPlanter(materials, 4.2, 2.0, 31);
  planterB.position.set(11.1, 0, -20.6);
  staticRoot.add(planterB);
  const treeB = createTree(materials, { height: 4.9, spread: 1.45, seed: 9 });
  treeB.position.set(11.1, 0.42, -21.1);
  staticRoot.add(treeB);

  const planterC = createPlanter(materials, 3.6, 1.8, 42);
  planterC.position.set(-13.6, 0, -27.5);
  staticRoot.add(planterC);
  const treeC = createTree(materials, { height: 6.1, spread: 1.8, seed: 17 });
  treeC.position.set(-13.6, 0.4, -28.0);
  staticRoot.add(treeC);

  const planterD = createPlanter(materials, 3.2, 1.8, 53);
  planterD.position.set(7.5, 0, -28.0);
  staticRoot.add(planterD);
  const treeD = createTree(materials, { height: 5.2, spread: 1.5, seed: 23 });
  treeD.position.set(7.5, 0.4, -28.5);
  staticRoot.add(treeD);

  const bench = createBench(materials);
  bench.position.set(7.7, 0, -24.2);
  bench.rotation.y = -0.2;
  staticRoot.add(bench);

  const waterRim = new THREE.Group();
  waterRim.position.set(11.2, 0, -24.9);
  const rimStone = new THREE.MeshStandardMaterial({ color: 0x968e80, roughness: 0.7 });
  const rimA = box(4.2, 0.38, 0.28, rimStone);
  rimA.position.set(0, 0.19, -1.15);
  waterRim.add(rimA);
  const rimB = rimA.clone();
  rimB.position.z = 1.15;
  waterRim.add(rimB);
  const rimC = box(0.28, 0.38, 2.6, rimStone);
  rimC.position.set(-2.0, 0.19, 0);
  waterRim.add(rimC);
  const rimD = rimC.clone();
  rimD.position.x = 2.0;
  waterRim.add(rimD);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x6f8885,
    roughness: 0.06,
    metalness: 0.15,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 2.02), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.3;
  water.userData.noMerge = true;
  waterRim.add(water);
  staticRoot.add(waterRim);

  const plazaSculpture = createSculpture(materials);
  plazaSculpture.position.set(-8.9, 0, -26.0);
  plazaSculpture.scale.setScalar(2.2);
  staticRoot.add(plazaSculpture);
  const sculpturePlinth = box(1.8, 0.32, 1.8, stoneBand);
  sculpturePlinth.position.set(-8.9, 0.16, -26.0);
  staticRoot.add(sculpturePlinth);

  // Soft-edged hedges at the street edges.
  for (let z = -15.8; z > -31; z -= 2.6) {
    const shrubL = createShrub(materials, 60 + z * -1, 0.6);
    shrubL.position.set(-17.9, 0, z);
    staticRoot.add(shrubL);
    const shrubR = createShrub(materials, 90 + z * -1, 0.55);
    shrubR.position.set(17.7, 0, z + 1.1);
    staticRoot.add(shrubR);
  }

  // Low path bollards.
  for (const [x, z] of [
    [-6.8, -16.3],
    [-6.8, -21.2],
    [-6.8, -26.1],
    [4.6, -16.3],
    [4.6, -21.2],
    [4.6, -26.1],
  ]) {
    const bollard = cylinder(0.055, 0.075, 0.68, materials.blackMetal, 12);
    bollard.position.set(x, 0.34, z);
    staticRoot.add(bollard);
    const glow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 0.05, 12),
      materials.lampWarm,
    );
    glow.position.set(x, 0.62, z);
    staticRoot.add(glow);
  }

  // Additional planting to avoid an empty façade at ground level.
  const foregroundPlant = createPottedPlant(materials, { height: 1.4, spread: 0.75, seed: 71 });
  foregroundPlant.position.set(-8.25, 0, -30.3);
  staticRoot.add(foregroundPlant);
  const foregroundPlant2 = createPottedPlant(materials, { height: 1.25, spread: 0.7, seed: 74 });
  foregroundPlant2.position.set(7.4, 0, -30.2);
  staticRoot.add(foregroundPlant2);

  const packageStack = createBoxStack(materials, 2);
  packageStack.position.set(6.4, 0, -30.9);
  packageStack.scale.setScalar(0.7);
  staticRoot.add(packageStack);

  bakeStatic(staticRoot);

  const narrowScreen = window.matchMedia('(max-width: 820px)');
  const ease = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return {
    group: area,
    mascots: [],
    update: (_dt, _elapsed, progress) => {
      const w = narrowScreen.matches ? 0 : ease(0.19, 0.23, progress) * (1 - ease(0.29, 0.33, progress));
      aboutMaterial.opacity = w;
      aboutFace.visible = w > 0.01;
    },
  };
}

function addWallFrontFacade(
  parent: THREE.Object3D,
  materials: WorldContext['materials'],
  facadeMaterial: THREE.Material,
  stoneBand: THREE.Material,
  exteriorDark: THREE.Material,
  options: {
    z: number;
    openingX: number;
    width: number;
    height: number;
    entranceCanopy?: boolean;
  },
) {
  const { z, openingX, width, height } = options;
  const thickness = 0.42;
  const doorWidth = 2.15;
  const doorHeight = 3.0;
  const leftWidth = openingX - doorWidth / 2 + width / 2;
  const rightWidth = width - leftWidth - doorWidth;

  const left = box(leftWidth, height, thickness, facadeMaterial);
  left.position.set(-width / 2 + leftWidth / 2, height / 2, z);
  parent.add(left);

  const right = box(rightWidth, height, thickness, facadeMaterial);
  right.position.set(openingX + doorWidth / 2 + rightWidth / 2, height / 2, z);
  parent.add(right);

  const header = box(doorWidth, height - doorHeight, thickness, facadeMaterial);
  header.position.set(openingX, doorHeight + (height - doorHeight) / 2, z);
  parent.add(header);

  const plinth = box(width, 0.7, 0.5, stoneBand);
  plinth.position.set(0, 0.35, z + 0.03);
  parent.add(plinth);

  const band1 = box(width, 0.18, 0.08, stoneBand);
  band1.position.set(0, 4.4, z + 0.25);
  parent.add(band1);
  const band2 = box(width, 0.12, 0.06, stoneBand);
  band2.position.set(0, 8.7, z + 0.25);
  parent.add(band2);

  // Vertical fins for a more crafted facade.
  for (let x = -width / 2 + 2.4; x < width / 2; x += 3.4) {
    if (Math.abs(x - openingX) < 3.5) continue;
    const fin = box(0.12, height - 0.4, 0.55, exteriorDark);
    fin.position.set(x, height / 2, z + 0.1);
    parent.add(fin);
  }

  if (options.entranceCanopy) {
    const canopy = box(5.4, 0.16, 2.5, materials.blackMetal);
    canopy.position.set(openingX, 3.16, z + 1.3);
    parent.add(canopy);
    for (const x of [openingX - 2.2, openingX + 2.2]) {
      const rod = cylinder(0.025, 0.025, 2.4, materials.brass, 8);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(x, 3.02, z + 1.3);
      parent.add(rod);
    }
  }
}
