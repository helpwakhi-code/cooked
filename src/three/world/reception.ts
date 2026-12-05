import * as THREE from 'three';
import { createMascot } from '../mascot';
import {
  addBaseTrim,
  addCeiling,
  addDoorway,
  addDownlights,
  addFloor,
  addGlowTexture,
  addSoftLightPool,
  addWallX,
  addWallZ,
  addWindow,
  type BuiltArea,
  type WorldContext,
} from './shared';
import {
  box,
  cylinder,
  makeInstancedBoxes,
  plane,
  roundedBox,
  bakeStatic,
} from '../geometry';
import {
  createDesk,
  createOfficeChair,
  createPaperStack,
  createPottedPlant,
  createSculpture,
  createSign,
  createVase,
  createWallArt,
  addRug,
} from '../props';
import { makeContactShadow } from '../materials';

function createSofa(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Lounge sofa';
  const frameMat = materials.walnut;
  const fabric = materials.fabricViolet;

  const base = roundedBox(2.1, 0.28, 0.82, frameMat, 0.03, 3);
  base.position.y = 0.25;
  group.add(base);

  const seat = roundedBox(1.92, 0.18, 0.7, fabric, 0.07, 4);
  seat.position.y = 0.47;
  group.add(seat);

  for (const x of [-0.63, 0.63]) {
    const cushion = roundedBox(0.9, 0.15, 0.68, fabric, 0.07, 4);
    cushion.position.set(x, 0.54, 0);
    group.add(cushion);
  }

  const back = roundedBox(2.1, 0.52, 0.2, fabric, 0.09, 4);
  back.position.set(0, 0.76, -0.32);
  back.rotation.x = -0.07;
  group.add(back);

  for (const side of [-1, 1]) {
    const arm = roundedBox(0.18, 0.3, 0.78, fabric, 0.07, 3);
    arm.position.set(side * 0.98, 0.65, 0.01);
    group.add(arm);
    const leg = cylinder(0.026, 0.022, 0.17, materials.brass, 8);
    leg.position.set(side * 0.82, 0.085, 0.28);
    group.add(leg);
    const legBack = leg.clone();
    legBack.position.z = -0.28;
    group.add(legBack);
  }

  const shadow = makeContactShadow(2.4, 1.15, 0.3);
  shadow.position.y = 0.012;
  shadow.userData.noMerge = true;
  group.add(shadow);

  return group;
}

function createCoffeeTable(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Coffee table';
  const top = roundedBox(1.25, 0.055, 0.68, materials.stoneTop, 0.03, 3);
  top.position.y = 0.42;
  group.add(top);
  const shelf = box(1.05, 0.025, 0.54, materials.walnut, { castShadow: false });
  shelf.position.y = 0.17;
  group.add(shelf);
  for (const x of [-0.5, 0.5]) {
    for (const z of [-0.23, 0.23]) {
      const leg = cylinder(0.018, 0.018, 0.42, materials.brass, 8);
      leg.position.set(x, 0.21, z);
      group.add(leg);
    }
  }
  return group;
}

function createFloorLamp(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Floor lamp';
  const base = cylinder(0.2, 0.24, 0.025, materials.brass, 24);
  base.position.y = 0.02;
  group.add(base);
  const stem = cylinder(0.012, 0.012, 1.5, materials.brass, 8);
  stem.position.y = 0.78;
  group.add(stem);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 0.3, 24, 1, true),
    materials.paper,
  );
  shade.position.y = 1.55;
  group.add(shade);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 12, 8),
    materials.lampWarm,
  );
  glow.position.y = 1.5;
  group.add(glow);
  return group;
}

function addFeatureWall(area: THREE.Group, ctx: WorldContext) {
  const { materials, logoTexture } = ctx;
  const backing = box(10.4, 4.35, 0.22, materials.wallDark, { castShadow: false });
  backing.position.set(0, 2.175, -8.55);
  area.add(backing);

  const centralPanel = box(5.6, 4.0, 0.08, materials.wallPlum, { castShadow: false });
  centralPanel.position.set(0, 2.15, -8.41);
  area.add(centralPanel);
  const centralOverlay = box(5.35, 3.75, 0.01, materials.wallGraphite, { castShadow: false });
  centralOverlay.position.set(0, 2.15, -8.365);
  area.add(centralOverlay);

  const frameMat = materials.brass;
  for (const x of [-2.83, 2.83]) {
    const trim = box(0.045, 4.05, 0.045, frameMat, { castShadow: false });
    trim.position.set(x, 2.15, -8.35);
    area.add(trim);
  }
  const topTrim = box(5.7, 0.045, 0.045, frameMat, { castShadow: false });
  topTrim.position.set(0, 4.17, -8.35);
  area.add(topTrim);
  const bottomTrim = topTrim.clone();
  bottomTrim.position.y = 0.13;
  area.add(bottomTrim);

  const slatMaterial = materials.walnut;
  const slatTransforms: {
    position: [number, number, number];
    scale: [number, number, number];
  }[] = [];
  const slatFields = [
    [-5.1, -2.9],
    [2.9, 5.1],
  ];
  slatFields.forEach(([start, end]) => {
    for (let x = start; x < end; x += 0.16) {
      slatTransforms.push({
        position: [x, 2.12, -8.39],
        scale: [0.08, 4.1, 0.075],
      });
    }
  });
  area.add(makeInstancedBoxes(slatMaterial, slatTransforms));

  // Keep the Aris mark vivid while the surrounding room stays neutral.
  const violetGlow = plane(
    7.0,
    4.8,
    new THREE.MeshBasicMaterial({
      map: addGlowTexture(0.16, '124,58,237'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  violetGlow.position.set(0, 2.4, -8.34);
  area.add(violetGlow);

  const glow = plane(
    6.6,
    5.1,
    new THREE.MeshBasicMaterial({
      map: addGlowTexture(0.25, '232,207,143'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  glow.position.set(0, 2.4, -8.33);
  area.add(glow);

  const logo = plane(
    4.2,
    4.2,
    new THREE.MeshBasicMaterial({
      map: logoTexture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  logo.position.set(0, 2.15, -8.31);
  area.add(logo);

  // Tall brass sconces wash the slatted wall.
  for (const x of [-3.35, 3.35]) {
    const sconceBack = box(0.06, 1.65, 0.055, materials.brass, { castShadow: false });
    sconceBack.position.set(x, 2.35, -8.32);
    area.add(sconceBack);
    const strip = box(0.02, 1.45, 0.012, materials.lampWarm, { castShadow: false });
    strip.position.set(x, 2.35, -8.28);
    area.add(strip);
    const sconceGlow = plane(
      0.7,
      2.2,
      new THREE.MeshBasicMaterial({
        map: addGlowTexture(0.26, '255,221,175'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      0,
      0,
      0,
      { noMerge: true, castShadow: false },
    );
    sconceGlow.position.set(x, 2.35, -8.26);
    area.add(sconceGlow);
  }
}

function createReceptionPendant(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Reception pendant';

  const canopy = cylinder(0.1, 0.115, 0.045, materials.brass, 20, { castShadow: false });
  group.add(canopy);

  const cable = cylinder(0.008, 0.008, 1.02, materials.brass, 6, { castShadow: false });
  cable.position.y = -0.51;
  group.add(cable);

  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.36, 0.28, 32, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xb08a3e,
      roughness: 0.3,
      metalness: 0.85,
      envMapIntensity: 1.1,
      side: THREE.DoubleSide,
    }),
  );
  shade.position.set(0, -1.06, -0.16);
  shade.rotation.x = -0.52;
  shade.castShadow = true;
  group.add(shade);

  const innerGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.34, 0.265, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffdfb0, side: THREE.BackSide, toneMapped: false }),
  );
  innerGlow.position.copy(shade.position);
  innerGlow.rotation.copy(shade.rotation);
  group.add(innerGlow);

  const shadeRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.355, 0.012, 8, 32),
    materials.brass,
  );
  shadeRim.position.set(0, -1.185, -0.248);
  shadeRim.rotation.x = Math.PI / 2 - 0.52;
  group.add(shadeRim);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), materials.lampGlow);
  bulb.position.set(0, -1.17, -0.26);
  group.add(bulb);

  return { group, bulb };
}

export function buildReception(ctx: WorldContext): BuiltArea {
  const { materials, windowView } = ctx;
  const area = new THREE.Group();
  area.name = 'Reception';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 4.35;

  const floorMaterial = new THREE.MeshPhysicalMaterial({
    map: ctx.textures.marble,
    color: 0xb6a5c4,
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 0.5,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.0,
  });

  addFloor(staticRoot, floorMaterial, -7, 7, -9, 11);
  addCeiling(staticRoot, materials.ceilingPlum, -7, 7, -9, 11, height);

  const wallMat = materials.wall;
  addWallX(staticRoot, wallMat, {
    x1: -7,
    x2: 7,
    z: -9,
    height,
    opening: { center: -5.55, width: 1.72, height: 2.9 },
  });
  addWallZ(staticRoot, wallMat, { z1: -9, z2: 11, x: -7, height });
  addWallZ(staticRoot, wallMat, { z1: -9, z2: 11, x: 7, height });
  addWallX(staticRoot, wallMat, {
    x1: -7,
    x2: 7,
    z: 11,
    height,
    opening: { center: 0, width: 5.4, height: 3.3 },
  });

  addBaseTrim(staticRoot, materials.brass, -6.9, 3.0, -8.89);
  addBaseTrim(staticRoot, materials.brass, -6.9, -6.45, -8.89);

  // Window wall to the garden.
  addWindow(staticRoot, materials, windowView, {
    x: 6.94,
    y: 2.35,
    z: -1.0,
    width: 7.2,
    height: 2.75,
    rotationY: -Math.PI / 2,
    curtains: true,
    panes: 3,
  });

  // Timber slat ceiling detail above the reception desk.
  const ceilingFrame = box(9.6, 0.1, 0.12, materials.blackMetal, { castShadow: false });
  ceilingFrame.position.set(0, 4.22, -6.35);
  staticRoot.add(ceilingFrame);
  for (let z = -7.6; z < -1.2; z += 0.24) {
    const slat = box(9.0, 0.055, 0.13, materials.walnut, { castShadow: false });
    slat.position.set(0, 4.19, z);
    staticRoot.add(slat);
  }
  const ceilingLight = box(6.8, 0.012, 0.08, materials.lampGlow, { castShadow: false });
  ceilingLight.position.set(0, 4.155, -4.2);
  staticRoot.add(ceilingLight);

  addDownlights(staticRoot, materials, [
    [-5.5, 5.8],
    [-2.7, 5.8],
    [2.8, 5.8],
    [5.7, 5.8],
    [-5.5, 1.6],
    [-2.7, 1.6],
    [2.8, 1.6],
    [5.7, 1.6],
    [-4.8, -6.3],
    [4.8, -6.3],
  ], height - 0.012);

  addSoftLightPool(staticRoot, materials, 9, 6, 0, 1.5, 0.016, 0.18);
  addSoftLightPool(staticRoot, materials, 6, 4, 0, -4.2, 0.016, 0.28);

  addFeatureWall(area, ctx);

  // Reception desk
  const desk = new THREE.Group();
  desk.position.set(0.25, 0, -3.25);
  const deskWidth = 4.6;
  const deskDepth = 1.12;
  const deskHeight = 1.04;

  const top = roundedBox(deskWidth + 0.3, 0.075, deskDepth + 0.16, materials.stoneTop, 0.025, 3);
  top.position.y = deskHeight;
  desk.add(top);

  const body = roundedBox(deskWidth, 0.78, deskDepth - 0.12, materials.walnut, 0.025, 3);
  body.position.set(0, 0.53, -0.08);
  desk.add(body);

  const plinth = box(deskWidth - 0.25, 0.14, deskDepth - 0.32, materials.blackMetal, {
    castShadow: false,
  });
  plinth.position.set(0, 0.07, -0.08);
  desk.add(plinth);

  const brassInlay = box(deskWidth - 0.3, 0.012, 0.012, materials.brass, { castShadow: false });
  brassInlay.position.set(0, 0.925, deskDepth / 2 - 0.04);
  desk.add(brassInlay);

  // Concealed warm LED line under the counter lip gives the desk a crisp edge.
  const counterGlow = box(deskWidth - 0.24, 0.012, 0.018, materials.lampWarm, {
    castShadow: false,
  });
  counterGlow.position.set(0, 0.905, deskDepth / 2 + 0.012);
  desk.add(counterGlow);

  const frontSlatMaterial = new THREE.MeshStandardMaterial({ color: 0x3a2348, roughness: 0.48 });
  for (let x = -2.1; x <= 2.1; x += 0.19) {
    const slat = box(0.06, 0.66, 0.025, frontSlatMaterial, { castShadow: false });
    slat.position.set(x, 0.58, deskDepth / 2 - 0.02);
    desk.add(slat);
  }

  const plaque = createSign('Reception', 'ARIS', materials, {
    width: 0.7,
    height: 0.175,
    light: false,
  });
  plaque.position.set(0, 0.38, deskDepth / 2 + 0.005);
  desk.add(plaque);

  const staffChair = createOfficeChair(materials, { fabric: materials.fabricDark, executive: true });
  staffChair.position.set(0.2, 0, -4.35);
  staffChair.rotation.y = Math.PI;
  desk.add(staffChair);

  const deskPlant = createPottedPlant(materials, {
    height: 0.46,
    spread: 0.22,
    seed: 11,
  });
  deskPlant.position.set(1.72, 1.078, -0.18);
  desk.add(deskPlant);
  deskPlant.scale.setScalar(0.9);

  const brochureStack = createPaperStack(materials, 5);
  brochureStack.position.set(0.75, 1.08, 0.14);
  brochureStack.rotation.y = -0.08;
  desk.add(brochureStack);

  const tray = box(0.34, 0.02, 0.24, materials.blackMetal, { castShadow: false });
  tray.position.set(1.25, 1.085, 0.2);
  desk.add(tray);

  const deskShadow = makeContactShadow(5.3, 1.9, 0.32);
  deskShadow.position.y = 0.012;
  deskShadow.position.z = 0;
  deskShadow.userData.noMerge = true;
  desk.add(deskShadow);
  staticRoot.add(desk);

  // A deep plum rug grounds the desk and warms the centre of the room.
  addRug(staticRoot, materials, 8.8, 5.4, 0, -2.25);

  // Lounge corner
  const lounge = new THREE.Group();
  lounge.position.set(4.55, 0, 1.8);
  const sofa = createSofa(materials);
  sofa.rotation.y = -Math.PI / 2;
  sofa.position.set(1.0, 0, 0);
  lounge.add(sofa);
  const table = createCoffeeTable(materials);
  table.position.set(-0.75, 0, 0);
  lounge.add(table);
  const vase = createVase(materials);
  vase.position.set(-0.75, 0.45, 0);
  lounge.add(vase);
  const lamp = createFloorLamp(materials);
  lamp.position.set(1.55, 0, -1.2);
  lounge.add(lamp);
  const loungeRug = addRug(lounge, materials, 3.7, 3.0, 0.2, 0);
  void loungeRug;
  staticRoot.add(lounge);

  const loungeArt = createWallArt(materials, 2);
  loungeArt.position.set(6.88, 2.35, 3.15);
  loungeArt.rotation.y = -Math.PI / 2;
  loungeArt.scale.setScalar(0.95);
  staticRoot.add(loungeArt);

  // Left console, art and planting
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-6.5, 0, 2.4);
  const consoleTop = roundedBox(0.52, 0.045, 2.0, materials.walnut, 0.015, 2);
  consoleTop.position.y = 0.78;
  consoleGroup.add(consoleTop);
  for (const z of [-0.78, 0.78]) {
    const leg = box(0.06, 0.78, 0.06, materials.brass);
    leg.position.set(0, 0.39, z);
    consoleGroup.add(leg);
  }
  const consoleArt = createWallArt(materials, 1);
  consoleArt.position.set(0.05, 1.9, 0);
  consoleArt.rotation.y = Math.PI / 2;
  consoleGroup.add(consoleArt);
  const sculpture = createSculpture(materials);
  sculpture.position.set(0, 0.8, 0.4);
  consoleGroup.add(sculpture);
  staticRoot.add(consoleGroup);

  const plantLarge = createPottedPlant(materials, { height: 1.6, spread: 0.8, seed: 9 });
  plantLarge.position.set(-6.05, 0, 8.6);
  staticRoot.add(plantLarge);

  const plantDesk = createPottedPlant(materials, { height: 1.2, spread: 0.6, seed: 31 });
  plantDesk.position.set(5.85, 0, -6.2);
  staticRoot.add(plantDesk);

  const clockGroup = new THREE.Group();
  clockGroup.position.set(6.92, 3.2, -4.5);
  clockGroup.rotation.y = -Math.PI / 2;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 32),
    new THREE.MeshStandardMaterial({ color: 0xf3eef7, roughness: 0.75 }),
  );
  clockGroup.add(clockFace);
  const clockRing = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.012, 8, 32), materials.brass);
  clockGroup.add(clockRing);
  staticRoot.add(clockGroup);

  // Floor medallion in brass
  const medallion = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.03, 64),
    materials.brass,
  );
  medallion.rotation.x = -Math.PI / 2;
  medallion.position.set(0, 0.014, 5.4);
  medallion.userData.noMerge = true;
  staticRoot.add(medallion);
  const medallionInner = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.575, 48),
    materials.brass,
  );
  medallionInner.rotation.x = -Math.PI / 2;
  medallionInner.position.set(0, 0.014, 5.4);
  medallionInner.userData.noMerge = true;
  staticRoot.add(medallionInner);

  // Side corridor out of reception
  const corridorHeight = 3.05;
  addFloor(staticRoot, materials.floorOak, -6.55, -4.55, -14, -9);
  addCeiling(staticRoot, materials.ceilingPlum, -6.55, -4.55, -14, -9, corridorHeight);
  addWallZ(staticRoot, wallMat, { z1: -14, z2: -9, x: -6.55, height: corridorHeight });
  addWallZ(staticRoot, wallMat, { z1: -14, z2: -9, x: -4.55, height: corridorHeight });
  addWallX(staticRoot, materials.wallWarm, {
    x1: -6.55,
    x2: -4.55,
    z: -14,
    height: corridorHeight,
    opening: { center: -5.55, width: 1.72, height: 2.7 },
  });
  addDownlights(staticRoot, materials, [[-5.55, -10.4], [-5.55, -12.7]], corridorHeight - 0.02);
  const corridorArt = createWallArt(materials, 0);
  corridorArt.position.set(-4.62, 1.8, -11.5);
  corridorArt.rotation.y = -Math.PI / 2;
  corridorArt.scale.setScalar(0.62);
  staticRoot.add(corridorArt);
  addDoorway(staticRoot, materials, {
    x: -5.55,
    z: -9,
    width: 1.72,
    height: 2.9,
    orientation: 'x',
    style: 'glass',
  });
  addDoorway(staticRoot, materials, {
    x: -5.55,
    z: -14,
    width: 1.72,
    height: 2.7,
    orientation: 'x',
    style: 'glass',
  });

  bakeStatic(staticRoot);

  // A single pendant hangs over the desk and throws its pool of light toward
  // the Aris mark. It pulses slowly, like a breathing room.
  const pendant = createReceptionPendant(materials);
  // The pendant sits to the right of the sightline so it frames the mark
  // instead of covering it, while still aiming its pool of light at the wall.
  pendant.group.position.set(1.85, height - 0.02, -4.15);
  pendant.group.rotation.y = 0.3;
  area.add(pendant.group);

  const pendantLight = new THREE.SpotLight(0xffdfae, 150, 16, 0.72, 0.9, 2);
  pendantLight.position.set(1.85, 3.14, -4.15);
  pendantLight.target.position.set(0, 2.05, -8.35);
  pendantLight.castShadow = false;
  area.add(pendantLight);
  area.add(pendantLight.target);

  // Concealed detail lighting keeps the midnight room welcoming without
  // introducing a second pendant fixture.
  const featureFill = new THREE.PointLight(0xffd2a0, 6, 7, 2);
  featureFill.position.set(0, 2.55, -7.7);
  area.add(featureFill);

  const loungeGlow = new THREE.PointLight(0xffd2a0, 20, 8, 2);
  loungeGlow.position.set(4.6, 2.2, 1.8);
  area.add(loungeGlow);

  const deskFill = new THREE.PointLight(0xffe2bc, 16, 7, 2);
  deskFill.position.set(0, 3.2, -3.0);
  area.add(deskFill);

  // A low front wash reveals the desk's fluted front and grounds it on the
  // marble instead of leaving it as a black silhouette.
  const deskFrontWash = new THREE.PointLight(0xffc98a, 11, 4, 2);
  deskFrontWash.position.set(0.2, 1.15, -1.85);
  area.add(deskFrontWash);

  // Two small concealed uplights reveal the timber ceiling and keep the
  // upper volume from falling into a flat black band.
  const ceilingWashA = new THREE.PointLight(0xffc98a, 9, 5, 2);
  ceilingWashA.position.set(-2.6, 3.86, -3.7);
  area.add(ceilingWashA);
  const ceilingWashB = new THREE.PointLight(0xffc98a, 9, 5, 2);
  ceilingWashB.position.set(2.6, 3.86, -3.7);
  area.add(ceilingWashB);

  const receptionist = createMascot(materials, { castShadow: true });
  receptionist.group.position.set(-1.75, 0, -4.55);
  receptionist.group.rotation.y = 0.1;
  receptionist.setPose('welcome');
  receptionist.shadow.position.set(-1.75, 0.015, -4.55);
  area.add(receptionist.group);
  area.add(receptionist.shadow);

  return {
    group: area,
    mascots: [receptionist],
    update: (dt, elapsed) => {
      receptionist.update(dt, elapsed);
      // Medium-speed breathing: a calm 3.4 second cycle.
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.85);
      pendantLight.intensity = 112 + pulse * 58;
      pendant.bulb.scale.setScalar(0.96 + pulse * 0.08);
      featureFill.intensity = 5 + pulse * 0.7;
    },
  };
}
