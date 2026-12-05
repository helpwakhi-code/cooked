import * as THREE from 'three';
import {
  addBaseTrim,
  addCeiling,
  addDoorway,
  addDownlights,
  addFloor,
  addSoftLightPool,
  addWallX,
  addWallZ,
  addWindow,
  type BuiltArea,
  type WorldContext,
} from './shared';
import { bakeStatic, box, cylinder, makeInstancedBoxes, plane, roundedBox } from '../geometry';
import {
  createBin,
  createDesk,
  createFileBox,
  createLinearLight,
  createMonitor,
  createOfficeChair,
  createPaperStack,
  createPottedPlant,
  createShelving,
  createSign,
  createVase,
  createWallArt,
  addRug,
} from '../props';
import { createMascot } from '../mascot';
import { makeContactShadow, makeScreenTexture } from '../materials';

export function buildAccounting(ctx: WorldContext): BuiltArea {
  const { materials, windowView } = ctx;
  const area = new THREE.Group();
  area.name = 'Corporate law office';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 3.85;
  addFloor(staticRoot, materials.floorCarpet, -10, 10, -47, -33);
  addCeiling(staticRoot, materials.ceiling, -10, 10, -47, -33, height);

  addWallX(staticRoot, materials.wall, {
    x1: -10,
    x2: 10,
    z: -33,
    height,
    opening: { center: 3.72, width: 2.2, height: 2.9 },
  });
  addWallX(staticRoot, materials.wall, {
    x1: -10,
    x2: 10,
    z: -47,
    height,
    opening: { center: -5.0, width: 1.85, height: 2.8 },
  });
  addWallZ(staticRoot, materials.wall, { x: -10, z1: -47, z2: -33, height });
  addWallZ(staticRoot, materials.wall, { x: 10, z1: -47, z2: -33, height });

  addBaseTrim(staticRoot, materials.walnut, -9.9, 9.9, -46.9);
  addBaseTrim(staticRoot, materials.walnut, -9.9, 9.9, -33.1);

  // Window bays with sheer light curtains.
  addWindow(staticRoot, materials, windowView, {
    x: 9.94,
    y: 2.14,
    z: -36.6,
    width: 3.2,
    height: 2.4,
    rotationY: -Math.PI / 2,
    curtains: true,
    panes: 2,
  });
  addWindow(staticRoot, materials, windowView, {
    x: 9.94,
    y: 2.14,
    z: -40.4,
    width: 3.2,
    height: 2.4,
    rotationY: -Math.PI / 2,
    curtains: true,
    panes: 2,
  });
  addWindow(staticRoot, materials, windowView, {
    x: 9.94,
    y: 2.14,
    z: -44.2,
    width: 3.2,
    height: 2.4,
    rotationY: -Math.PI / 2,
    curtains: true,
    panes: 2,
  });

  // Acoustic timber wall on the left.
  const slatWall = new THREE.Group();
  slatWall.position.set(-9.89, 0, -41.3);
  const acousticBacking = box(0.05, 2.7, 5.2, materials.wallGraphite, { castShadow: false });
  acousticBacking.position.y = 1.85;
  slatWall.add(acousticBacking);
  const slatTransforms: {
    position: [number, number, number];
    scale: [number, number, number];
  }[] = [];
  for (let z = -2.45; z <= 2.45; z += 0.17) {
    slatTransforms.push({
      position: [0.05, 1.85, z],
      scale: [0.055, 2.6, 0.075],
    });
  }
  slatWall.add(makeInstancedBoxes(materials.walnut, slatTransforms));
  staticRoot.add(slatWall);

  // Timber slat feature wall behind the main desk so the corporate room has
  // a layered backdrop instead of a flat painted wall.
  const deskFeature = new THREE.Group();
  deskFeature.position.set(1.65, 0, -46.86);
  const featureBacking = box(5.1, 2.75, 0.06, materials.wallGraphite, { castShadow: false });
  featureBacking.position.y = 1.72;
  deskFeature.add(featureBacking);
  const featureSlats: {
    position: [number, number, number];
    scale: [number, number, number];
  }[] = [];
  for (let x = -2.4; x <= 2.4; x += 0.16) {
    featureSlats.push({ position: [x, 1.72, 0.05], scale: [0.06, 2.65, 0.07] });
  }
  deskFeature.add(makeInstancedBoxes(materials.walnut, featureSlats));
  for (const y of [3.12, 0.38]) {
    const trim = box(5.16, 0.035, 0.09, materials.brass, { castShadow: false });
    trim.position.set(0, y, 0.07);
    deskFeature.add(trim);
  }
  staticRoot.add(deskFeature);

  const leftArt = createWallArt(materials, 0);
  leftArt.position.set(-9.78, 2.0, -38.2);
  leftArt.rotation.y = Math.PI / 2;
  leftArt.scale.setScalar(0.86);
  staticRoot.add(leftArt);

  // Ceiling light strips.
  for (const z of [-36.0, -40.2, -44.4]) {
    const strip = createLinearLight(materials, 11.2, 0.13);
    strip.position.set(-0.2, height - 0.03, z);
    staticRoot.add(strip);
  }
  addDownlights(staticRoot, materials, [
    [-7.5, -35.0],
    [-3.6, -35.0],
    [3.2, -35.0],
    [7.5, -38.2],
    [-7.4, -42.2],
    [7.4, -42.2],
    [-2.0, -45.4],
    [3.0, -45.4],
  ], height - 0.01);
  addSoftLightPool(staticRoot, materials, 8, 7, 1.4, -40.8, 0.016, 0.12);

  // The corporate desk and seated mascot.
  const mainDesk = createDesk(materials, {
    width: 2.45,
    depth: 0.98,
    height: 0.75,
    top: materials.walnut,
    frame: materials.blackMetal,
    drawers: 'left',
  });
  mainDesk.position.set(1.65, 0, -40.55);
  staticRoot.add(mainDesk);

  const deskChair = createOfficeChair(materials, {
    fabric: materials.fabricViolet,
    accent: materials.blackMetal,
    executive: false,
  });
  deskChair.position.set(1.65, 0, -41.55);
  staticRoot.add(deskChair);

  const chartTexture = makeScreenTexture('chart');
  const monitor = createMonitor(materials, chartTexture, { width: 0.64, height: 0.38 });
  monitor.position.set(0.85, 0.765, -40.55);
  monitor.rotation.y = Math.PI - 0.42;
  staticRoot.add(monitor);

  const reportMonitor = createMonitor(materials, makeScreenTexture('report'), {
    width: 0.55,
    height: 0.34,
  });
  reportMonitor.position.set(2.42, 0.765, -40.65);
  reportMonitor.rotation.y = Math.PI + 0.35;
  staticRoot.add(reportMonitor);

  const keyboard = roundedBox(0.42, 0.012, 0.15, materials.blackMetal, 0.006, 2, {
    castShadow: false,
  });
  keyboard.position.set(1.65, 0.766, -40.83);
  staticRoot.add(keyboard);
  for (let i = 0; i < 3; i += 1) {
    const keyRow = box(0.34, 0.003, 0.025, materials.wallGraphite, { castShadow: false });
    keyRow.position.set(1.65, 0.774, -40.88 + i * 0.035);
    staticRoot.add(keyRow);
  }
  const mouse = roundedBox(0.07, 0.012, 0.11, materials.blackMetal, 0.02, 2, {
    castShadow: false,
  });
  mouse.position.set(1.98, 0.767, -40.8);
  staticRoot.add(mouse);

  const mug = cylinder(0.042, 0.037, 0.09, materials.paper, 14);
  mug.position.set(2.2, 0.806, -40.62);
  staticRoot.add(mug);
  const phone = roundedBox(0.12, 0.02, 0.06, materials.blackMetal, 0.008, 2, {
    castShadow: false,
  });
  phone.position.set(0.42, 0.77, -40.84);
  phone.rotation.y = 0.25;
  staticRoot.add(phone);
  const binder = createFileBox(materials, '');
  binder.position.set(2.55, 0.76, -40.88);
  binder.scale.setScalar(0.55);
  staticRoot.add(binder);

  // Two client chairs opposite the desk keep the room feeling in use.
  for (const [x, rotation] of [
    [0.55, Math.PI - 0.14],
    [2.78, Math.PI + 0.12],
  ] as const) {
    const guestChair = createOfficeChair(materials, {
      fabric: materials.fabricGold,
      accent: materials.blackMetal,
    });
    guestChair.position.set(x, 0, -39.25);
    guestChair.rotation.y = rotation;
    staticRoot.add(guestChair);
  }

  // Additional workstations and storage.
  const secondDesk = createDesk(materials, {
    width: 1.65,
    depth: 0.82,
    height: 0.74,
    top: materials.oak,
    drawers: 'right',
    slim: true,
  });
  secondDesk.position.set(-7.15, 0, -38.25);
  secondDesk.rotation.y = 0.18;
  staticRoot.add(secondDesk);
  const secondChair = createOfficeChair(materials, { fabric: materials.fabricDark });
  secondChair.position.set(-7.25, 0, -39.1);
  secondChair.rotation.y = 0.12;
  staticRoot.add(secondChair);
  const secondMonitor = createMonitor(materials, makeScreenTexture('calendar'), {
    width: 0.58,
    height: 0.35,
  });
  secondMonitor.position.set(-7.0, 0.755, -38.35);
  secondMonitor.rotation.y = Math.PI + 0.18;
  staticRoot.add(secondMonitor);

  const thirdDesk = createDesk(materials, {
    width: 1.8,
    depth: 0.82,
    height: 0.74,
    top: materials.walnut,
    drawers: 'left',
    slim: true,
  });
  thirdDesk.position.set(6.6, 0, -44.8);
  thirdDesk.rotation.y = -0.3;
  staticRoot.add(thirdDesk);
  const thirdChair = createOfficeChair(materials, { fabric: materials.fabricGold });
  thirdChair.position.set(6.4, 0, -45.6);
  thirdChair.rotation.y = 0.25;
  staticRoot.add(thirdChair);

  const shelving = createShelving(materials, {
    width: 2.4,
    height: 2.3,
    shelves: 5,
    files: true,
    seed: 7,
  });
  shelving.position.set(-2.3, 0, -46.82);
  staticRoot.add(shelving);

  const credenza = new THREE.Group();
  credenza.position.set(-8.8, 0, -44.1);
  credenza.rotation.y = Math.PI / 2;
  const credenzaBody = roundedBox(2.6, 0.65, 0.48, materials.oak, 0.02, 2);
  credenzaBody.position.y = 0.45;
  credenza.add(credenzaBody);
  const credenzaTop = roundedBox(2.7, 0.045, 0.54, materials.stoneTop, 0.015, 2);
  credenzaTop.position.y = 0.8;
  credenza.add(credenzaTop);
  for (const x of [-1.05, 0, 1.05]) {
    const line = box(0.012, 0.55, 0.02, materials.brass, { castShadow: false });
    line.position.set(x, 0.45, 0.25);
    credenza.add(line);
  }
  staticRoot.add(credenza);

  const printerStand = new THREE.Group();
  printerStand.position.set(-8.75, 0, -35.2);
  const printerCabinet = box(0.75, 0.66, 0.6, materials.wallGraphite);
  printerCabinet.position.y = 0.33;
  printerStand.add(printerCabinet);
  const printer = box(0.65, 0.25, 0.52, materials.blackMetal);
  printer.position.y = 0.79;
  printerStand.add(printer);
  const printTray = box(0.48, 0.02, 0.35, materials.brushedMetal, { castShadow: false });
  printTray.position.set(0, 0.92, 0.06);
  printerStand.add(printTray);
  staticRoot.add(printerStand);

  const plant = createPottedPlant(materials, { height: 1.45, spread: 0.68, seed: 44 });
  plant.position.set(8.7, 0, -35.1);
  staticRoot.add(plant);
  const plantSmall = createPottedPlant(materials, { height: 0.85, spread: 0.42, seed: 47 });
  plantSmall.position.set(-2.75, 0, -44.05);
  staticRoot.add(plantSmall);

  const bin = createBin(materials);
  bin.position.set(1.05, 0, -43.05);
  staticRoot.add(bin);

  const exitSign = createSign('Litigation', 'ARIS ATTORNEYS AT LAW', materials, {
    width: 1.2,
    height: 0.26,
  });
  exitSign.position.set(-5.0, 3.02, -46.87);
  staticRoot.add(exitSign);

  const clockArt = createWallArt(materials, 2);
  clockArt.position.set(0.4, 2.2, -33.13);
  clockArt.rotation.y = Math.PI;
  clockArt.scale.setScalar(0.7);
  staticRoot.add(clockArt);

  // Dresses the long back wall visible above the main desk.
  const backArt = createWallArt(materials, 1);
  backArt.position.set(6.2, 2.3, -46.9);
  backArt.scale.setScalar(1.05);
  staticRoot.add(backArt);

  // A deep plum rug anchors the desk zone on the carpet.
  addRug(staticRoot, materials, 6.4, 3.4, 1.4, -40.9);

  const papers = createPaperStack(materials, 6);
  papers.position.set(-6.8, 0.765, -38.1);
  papers.rotation.y = 0.2;
  staticRoot.add(papers);
  const vase = createVase(materials);
  vase.position.set(7.2, 0.765, -44.55);
  staticRoot.add(vase);

  addDoorway(staticRoot, materials, {
    x: 3.72,
    z: -33.08,
    width: 2.2,
    height: 2.9,
    orientation: 'x',
    style: 'glass',
  });
  addDoorway(staticRoot, materials, {
    x: -5.0,
    z: -46.94,
    width: 1.85,
    height: 2.8,
    orientation: 'x',
    style: 'glass',
  });

  bakeStatic(staticRoot);

  const mascot = createMascot(materials, { castShadow: true });
  mascot.group.position.set(1.65, 0, -41.38);
  mascot.group.rotation.y = -0.02;
  mascot.setPose('typing-seated');
  mascot.shadow.position.set(1.65, 0.015, -41.38);
  mascot.shadow.scale.set(0.9, 0.9, 0.9);
  area.add(mascot.group);
  area.add(mascot.shadow);

  const deskShadow = makeContactShadow(3.3, 1.7, 0.28);
  deskShadow.position.set(1.65, 0.014, -40.8);
  deskShadow.userData.noMerge = true;
  area.add(deskShadow);

  // Warm task light over the desk, violet window fill and a low wash on the
  // acoustic wall give the room depth without flattening it.
  const deskLight = new THREE.PointLight(0xffd9a8, 27, 7, 2);
  deskLight.position.set(1.65, 2.55, -40.15);
  area.add(deskLight);
  const windowFill = new THREE.PointLight(0x9d7ad6, 16, 9, 2);
  windowFill.position.set(8.4, 2.35, -40.2);
  area.add(windowFill);
  const wallWash = new THREE.PointLight(0xffb86b, 13, 6, 2);
  wallWash.position.set(-8.5, 2.45, -41.3);
  area.add(wallWash);

  return {
    group: area,
    mascots: [mascot],
    update: (dt, elapsed) => mascot.update(dt, elapsed),
  };
}
