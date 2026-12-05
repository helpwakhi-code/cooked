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
import { bakeStatic, box, cylinder, makeInstancedBoxes, roundedBox } from '../geometry';
import {
  addRug,
  createBin,
  createClock,
  createDesk,
  createFileBox,
  createFolder,
  createLinearLight,
  createMonitor,
  createOfficeChair,
  createPaperStack,
  createPottedPlant,
  createShelving,
  createSign,
  createTackBoard,
  createVase,
  createWallArt,
} from '../props';
import { createMascot } from '../mascot';
import { makeContactShadow, makeScreenTexture } from '../materials';

function createPigeonHoles(materials: WorldContext['materials'], width = 2.2, height = 1.65) {
  const group = new THREE.Group();
  group.name = 'Pigeon holes';
  const body = box(width, height, 0.34, materials.walnut);
  group.add(body);
  const cols = 6;
  const rows = 4;
  const gapX = (width - 0.1) / cols;
  const gapY = (height - 0.1) / rows;
  const inserts: { position: [number, number, number]; scale: [number, number, number] }[] = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      inserts.push({
        position: [-width / 2 + 0.05 + gapX / 2 + c * gapX, -height / 2 + 0.05 + gapY / 2 + r * gapY, 0.18],
        scale: [gapX - 0.035, gapY - 0.035, 0.025],
      });
    }
  }
  group.add(makeInstancedBoxes(materials.wallGraphite, inserts));
  const labelMaterial = materials.paper;
  for (let c = 0; c < cols; c += 1) {
    const label = box(gapX * 0.62, 0.045, 0.005, labelMaterial, { castShadow: false });
    label.position.set(-width / 2 + 0.05 + gapX / 2 + c * gapX, height / 2 + 0.04, 0.19);
    group.add(label);
  }
  return group;
}

export function buildAdministration(ctx: WorldContext): BuiltArea {
  const { materials, windowView, boardTexture } = ctx;
  const area = new THREE.Group();
  area.name = 'Contract studio';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 3.75;
  addFloor(staticRoot, materials.floorOak, -9, 9, -81, -69);
  addCeiling(staticRoot, materials.ceiling, -9, 9, -81, -69, height);

  addWallX(staticRoot, materials.wallWarm, {
    x1: -9,
    x2: 9,
    z: -69,
    height,
    opening: { center: 6.15, width: 1.9, height: 2.8 },
  });
  addWallX(staticRoot, materials.wall, {
    x1: -9,
    x2: 9,
    z: -81,
    height,
    opening: { center: -4.5, width: 1.9, height: 2.8 },
  });
  addWallZ(staticRoot, materials.wall, { x: -9, z1: -81, z2: -69, height });
  addWallZ(staticRoot, materials.wall, { x: 9, z1: -81, z2: -69, height });

  addBaseTrim(staticRoot, materials.walnut, -8.9, 8.9, -80.9);
  addBaseTrim(staticRoot, materials.walnut, -8.9, 8.9, -69.1);

  // Daylight through the working wall.
  addWindow(staticRoot, materials, windowView, {
    x: -8.94,
    y: 2.1,
    z: -73.0,
    width: 2.7,
    height: 2.15,
    rotationY: Math.PI / 2,
    curtains: false,
    panes: 2,
  });
  addWindow(staticRoot, materials, windowView, {
    x: -8.94,
    y: 2.1,
    z: -77.5,
    width: 2.7,
    height: 2.15,
    rotationY: Math.PI / 2,
    curtains: false,
    panes: 2,
  });

  // Violet accent wall and lettering.
  const accentWall = box(0.06, height, 3.9, materials.violetPaint, { castShadow: false });
  accentWall.position.set(8.87, height / 2, -75.1);
  staticRoot.add(accentWall);
  const adminSign = createSign('Contracts', 'DRAFTING · REVIEW · NEGOTIATION', materials, {
    width: 2.3,
    height: 0.38,
    light: true,
  });
  adminSign.position.set(8.8, 2.9, -75.1);
  adminSign.rotation.y = -Math.PI / 2;
  staticRoot.add(adminSign);

  // Notice board and wall art.
  const tackBoard = createTackBoard(materials);
  tackBoard.position.set(8.62, 1.95, -71.5);
  tackBoard.rotation.y = -Math.PI / 2;
  tackBoard.scale.setScalar(1.2);
  staticRoot.add(tackBoard);
  const art = createWallArt(materials, 2);
  art.position.set(-8.86, 2.2, -79.2);
  art.rotation.y = Math.PI / 2;
  art.scale.setScalar(0.85);
  staticRoot.add(art);

  // Back-wall detail so the room reads as a working office from every angle.
  const backClock = createClock(materials);
  backClock.position.set(-3.15, 2.5, -80.92);
  backClock.scale.setScalar(1.25);
  staticRoot.add(backClock);

  // Ceiling lighting.
  for (const z of [-71.6, -75.0, -78.4]) {
    const strip = createLinearLight(materials, 12.6, 0.14);
    strip.position.set(-0.2, height - 0.02, z);
    staticRoot.add(strip);
  }
  addDownlights(
    staticRoot,
    materials,
    [
      [-7.4, -71.8],
      [7.4, -71.8],
      [-7.4, -79.4],
      [7.4, -79.4],
      [-2.4, -75.2],
      [2.4, -75.2],
    ],
    height - 0.01,
  );
  addSoftLightPool(staticRoot, materials, 8, 7, 0.8, -75, 0.016, 0.11);

  // Main desk bank, facing the entrance.
  const mainDesk = createDesk(materials, {
    width: 2.3,
    depth: 0.9,
    height: 0.74,
    top: materials.oak,
    frame: materials.blackMetal,
    drawers: 'left',
  });
  mainDesk.position.set(4.55, 0, -72.9);
  mainDesk.rotation.y = 0.08;
  staticRoot.add(mainDesk);
  const mainChair = createOfficeChair(materials, { fabric: materials.fabricDark });
  mainChair.position.set(4.65, 0, -74.2);
  mainChair.rotation.y = 0.08;
  staticRoot.add(mainChair);
  const monitor = createMonitor(materials, makeScreenTexture('files'), { width: 0.62, height: 0.37 });
  monitor.position.set(4.4, 0.75, -73.1);
  monitor.rotation.y = Math.PI + 0.14;
  staticRoot.add(monitor);
  const keyboard = roundedBox(0.4, 0.012, 0.14, materials.blackMetal, 0.006, 2, {
    castShadow: false,
  });
  keyboard.position.set(4.55, 0.756, -72.55);
  staticRoot.add(keyboard);
  const papers = createPaperStack(materials, 7);
  papers.position.set(5.35, 0.76, -72.7);
  papers.rotation.y = 0.15;
  staticRoot.add(papers);
  const mug = cylinder(0.042, 0.038, 0.095, materials.paper, 14);
  mug.position.set(3.9, 0.79, -72.55);
  staticRoot.add(mug);
  const bin = createBin(materials);
  bin.position.set(5.85, 0, -73.4);
  staticRoot.add(bin);

  // A second workpoint.
  const secondDesk = createDesk(materials, {
    width: 1.7,
    depth: 0.8,
    height: 0.735,
    top: materials.walnut,
    drawers: 'right',
    slim: true,
  });
  secondDesk.position.set(-2.3, 0, -77.8);
  secondDesk.rotation.y = Math.PI;
  staticRoot.add(secondDesk);
  const secondChair = createOfficeChair(materials, { fabric: materials.fabricGold });
  secondChair.position.set(-2.3, 0, -76.7);
  secondChair.rotation.y = Math.PI;
  staticRoot.add(secondChair);
  const secondMonitor = createMonitor(materials, makeScreenTexture('calendar'), {
    width: 0.55,
    height: 0.33,
  });
  secondMonitor.position.set(-2.3, 0.74, -78.05);
  secondMonitor.rotation.y = Math.PI;
  staticRoot.add(secondMonitor);
  const secondPapers = createPaperStack(materials, 5);
  secondPapers.position.set(-1.55, 0.75, -77.8);
  staticRoot.add(secondPapers);

  // Records wall: pigeon holes, files and a low cabinet.
  const pigeon = createPigeonHoles(materials, 2.45, 1.55);
  pigeon.position.set(-8.1, 2.05, -76.4);
  pigeon.rotation.y = Math.PI / 2;
  staticRoot.add(pigeon);
  const lowCabinet = roundedBox(2.2, 0.78, 0.5, materials.oak, 0.02, 2);
  lowCabinet.position.set(-8.55, 0.45, -76.4);
  lowCabinet.rotation.y = Math.PI / 2;
  staticRoot.add(lowCabinet);
  const cabTop = roundedBox(2.28, 0.04, 0.56, materials.stoneTop, 0.012, 2);
  cabTop.position.set(-8.52, 0.86, -76.4);
  cabTop.rotation.y = Math.PI / 2;
  staticRoot.add(cabTop);
  const fileBox = createFileBox(materials, 'RECORDS');
  fileBox.position.set(-8.48, 0.88, -75.7);
  fileBox.rotation.y = Math.PI / 2;
  staticRoot.add(fileBox);
  const fileBox2 = createFileBox(materials, 'MAIL');
  fileBox2.position.set(-8.48, 0.88, -76.5);
  fileBox2.rotation.y = Math.PI / 2;
  staticRoot.add(fileBox2);
  const fileBox3 = createFileBox(materials, 'FILING');
  fileBox3.position.set(-8.48, 0.88, -77.3);
  fileBox3.rotation.y = Math.PI / 2;
  staticRoot.add(fileBox3);

  const shelving = createShelving(materials, {
    width: 1.85,
    height: 2.25,
    depth: 0.4,
    shelves: 5,
    files: true,
    seed: 19,
  });
  shelving.position.set(8.55, 0, -78.4);
  shelving.rotation.y = -Math.PI / 2;
  staticRoot.add(shelving);

  // Copier and mail trolley.
  const copier = new THREE.Group();
  copier.position.set(7.8, 0, -70.4);
  const copierBase = box(0.82, 0.88, 0.64, materials.wallGraphite);
  copierBase.position.y = 0.44;
  copier.add(copierBase);
  const copierTop = box(0.86, 0.11, 0.68, materials.blackMetal, { castShadow: false });
  copierTop.position.y = 0.93;
  copier.add(copierTop);
  const copierTray = box(0.6, 0.05, 0.42, materials.brushedMetal, { castShadow: false });
  copierTray.position.set(0, 1.0, 0.04);
  copier.add(copierTray);
  const copierScreen = box(0.22, 0.14, 0.02, materials.screen, { castShadow: false });
  copierScreen.position.set(0.25, 1.15, 0.335);
  copier.add(copierScreen);
  staticRoot.add(copier);

  const trolley = new THREE.Group();
  trolley.position.set(1.5, 0, -70.4);
  const trolleyFrame = materials.brass;
  for (const x of [-0.28, 0.28]) {
    for (const z of [-0.2, 0.2]) {
      const post = box(0.025, 0.88, 0.025, trolleyFrame, { castShadow: false });
      post.position.set(x, 0.46, z);
      trolley.add(post);
    }
  }
  for (const y of [0.16, 0.52, 0.88]) {
    const tray = box(0.62, 0.02, 0.46, trolleyFrame, { castShadow: false });
    tray.position.set(0, y, 0);
    trolley.add(tray);
  }
  for (const x of [-0.26, 0.26]) {
    for (const z of [-0.18, 0.18]) {
      const wheel = cylinder(0.045, 0.045, 0.025, materials.blackMetal, 12, { castShadow: false });
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.045, z);
      trolley.add(wheel);
    }
  }
  for (let i = 0; i < 3; i += 1) {
    const folder = createFolder({ color: i === 1 ? 0x7d8e6f : 0xbf9560 });
    folder.position.set(-0.13 + i * 0.13, 0.55 + i * 0.005, 0);
    folder.rotation.y = (i - 1) * 0.1;
    folder.scale.setScalar(0.9);
    trolley.add(folder);
  }
  staticRoot.add(trolley);

  // Plants.
  const plant = createPottedPlant(materials, { height: 1.35, spread: 0.6, seed: 202 });
  plant.position.set(-8.2, 0, -69.9);
  staticRoot.add(plant);
  const plant2 = createPottedPlant(materials, { height: 1.1, spread: 0.5, seed: 207 });
  plant2.position.set(7.9, 0, -80.1);
  staticRoot.add(plant2);
  const vase = createVase(materials);
  vase.position.set(3.25, 0.76, -72.95);
  staticRoot.add(vase);

  addRug(staticRoot, materials, 4.2, 3.2, 0.6, -75.2);

  // Information board matches the exterior About installation.
  const informationBoard = new THREE.Group();
  informationBoard.position.set(0.4, 2.05, -68.88);
  const ibBack = box(3.7, 2.0, 0.08, materials.wallDark, { castShadow: false });
  informationBoard.add(ibBack);
  const ibFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.52, 1.82),
    new THREE.MeshBasicMaterial({ map: boardTexture, toneMapped: false }),
  );
  ibFace.position.z = 0.045;
  ibFace.userData.noMerge = true;
  informationBoard.add(ibFace);
  staticRoot.add(informationBoard);

  addDoorway(staticRoot, materials, {
    x: 6.15,
    z: -68.94,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'glass',
  });
  addDoorway(staticRoot, materials, {
    x: -4.5,
    z: -81.06,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'timber',
  });

  bakeStatic(staticRoot);

  const mascot = createMascot(materials, { castShadow: true });
  mascot.group.position.set(-7.85, 0, -76.4);
  mascot.group.rotation.y = -Math.PI / 2 + 0.08;
  mascot.setPose('reviewing');
  mascot.shadow.position.set(-7.85, 0.015, -76.4);
  area.add(mascot.group);
  area.add(mascot.shadow);

  const folder = createFolder({ color: 0xbf9560 });
  folder.position.set(-8.46, 0.9, -76.92);
  folder.rotation.y = Math.PI / 2 + 0.1;
  folder.userData.dynamic = true;
  area.add(folder);

  const deskShadow = makeContactShadow(3.1, 1.7, 0.26);
  deskShadow.position.set(4.55, 0.014, -73.2);
  deskShadow.userData.noMerge = true;
  area.add(deskShadow);

  // Layered practicals: a warm desk pool, a cool window fill and a soft
  // accent where the contract folders are being organised.
  const deskLight = new THREE.PointLight(0xffd9a8, 25, 7, 2);
  deskLight.position.set(4.55, 2.55, -73.0);
  area.add(deskLight);
  const windowFill = new THREE.PointLight(0x9d7ad6, 15, 9, 2);
  windowFill.position.set(-8.0, 2.35, -75.0);
  area.add(windowFill);
  const folderWash = new THREE.PointLight(0xffb86b, 12, 5, 2);
  folderWash.position.set(-6.5, 2.3, -77.0);
  area.add(folderWash);

  return {
    group: area,
    mascots: [mascot],
    update: (dt, elapsed) => {
      mascot.update(dt, elapsed);
    },
  };
}
