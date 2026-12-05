import * as THREE from 'three';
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
  type BuiltArea,
  type WorldContext,
} from './shared';
import { bakeStatic, box, cylinder, plane, roundedBox } from '../geometry';
import {
  createBin,
  createBoxStack,
  createClock,
  createDesk,
  createFileBox,
  createLinearLight,
  createMonitor,
  createOfficeChair,
  createPaperStack,
  createPottedPlant,
  createShelving,
  createSign,
  createTackBoard,
  createWallArt,
  addRug,
} from '../props';
import { createMascot } from '../mascot';
import { makeContactShadow, makeScreenTexture } from '../materials';

function createRecordsShelf(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Matter file shelving';
  const width = 2.7;
  const height = 2.2;
  const depth = 0.55;
  const bays = 5;
  const upright = materials.blackMetal;
  for (const x of [-width / 2, 0, width / 2]) {
    const post = box(0.055, height, depth, upright);
    post.position.set(x, height / 2, 0);
    group.add(post);
  }
  const folderColours = [0x4c1d95, 0x7c3aed, 0x2a103f, 0xc9a24b];
  for (let level = 0; level < 4; level += 1) {
    const beam = box(width + 0.12, 0.05, depth, upright);
    beam.position.set(0, 0.22 + level * 0.62, 0);
    group.add(beam);
    for (let bay = 0; bay < bays; bay += 1) {
      const binWidth = width / bays - 0.08;
      const bin = box(
        binWidth,
        0.24,
        depth - 0.12,
        new THREE.MeshStandardMaterial({
          color: folderColours[(bay + level) % 4],
          roughness: 0.78,
        }),
        { castShadow: false },
      );
      bin.position.set(-width / 2 + width / bays / 2 + bay * (width / bays), 0.36 + level * 0.62, 0.03);
      group.add(bin);
      const label = box(binWidth * 0.55, 0.035, 0.008, materials.paper, { castShadow: false });
      label.position.set(bin.position.x, bin.position.y + 0.065, depth / 2 - 0.03);
      group.add(label);
    }
  }
  return group;
}

function createStatusBoard(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Matter status board';

  const frame = box(4.7, 2.45, 0.05, materials.brass, { castShadow: false });
  group.add(frame);
  const backing = box(4.5, 2.25, 0.04, materials.wallGraphite, { castShadow: false });
  backing.position.z = 0.035;
  group.add(backing);

  const columns = 7;
  const rows = 4;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const card = box(0.46, 0.3, 0.012, materials.paper, { castShadow: false });
      card.position.set(-1.68 + col * 0.56, 0.72 - row * 0.44, 0.065);
      group.add(card);
      const tab = box(0.24, 0.035, 0.014, row % 2 === 0 ? materials.violetPaint : materials.goldPaint, {
        castShadow: false,
      });
      tab.position.set(card.position.x - 0.08, card.position.y + 0.09, 0.074);
      group.add(tab);
    }
  }

  const header = box(4.1, 0.05, 0.012, materials.goldPaint, { castShadow: false });
  header.position.set(0, 1.02, 0.065);
  group.add(header);
  return group;
}

function createCaseTable(materials: WorldContext['materials']) {
  const group = new THREE.Group();
  group.name = 'Case review table';

  const top = roundedBox(3.8, 0.07, 1.5, materials.stoneTop, 0.025, 3);
  top.position.y = 0.76;
  group.add(top);
  const under = roundedBox(3.55, 0.08, 1.3, materials.walnut, 0.02, 2);
  under.position.y = 0.7;
  group.add(under);
  for (const x of [-1.55, 1.55]) {
    for (const z of [-0.52, 0.52]) {
      const leg = cylinder(0.035, 0.045, 0.7, materials.brass, 12);
      leg.position.set(x, 0.35, z);
      group.add(leg);
    }
  }

  const folderA = createFileBox(materials, 'MATTER');
  folderA.position.set(-0.9, 0.8, 0.1);
  folderA.rotation.y = 0.18;
  folderA.scale.setScalar(0.62);
  group.add(folderA);
  const folderB = createFileBox(materials, 'BRIEF');
  folderB.position.set(0.6, 0.8, -0.15);
  folderB.rotation.y = -0.22;
  folderB.scale.setScalar(0.56);
  group.add(folderB);
  const papers = createPaperStack(materials, 6);
  papers.position.set(1.25, 0.82, 0.2);
  papers.rotation.y = -0.12;
  group.add(papers);
  const papersB = createPaperStack(materials, 3);
  papersB.position.set(-1.45, 0.81, -0.22);
  papersB.rotation.y = 0.22;
  group.add(papersB);
  return group;
}

export function buildMaintenance(ctx: WorldContext): BuiltArea {
  const { materials } = ctx;
  const area = new THREE.Group();
  area.name = 'Case management centre';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 4.35;
  addFloor(staticRoot, materials.floorCarpet, -9, 9, -98, -84);
  addCeiling(staticRoot, materials.ceilingPlum, -9, 9, -98, -84, height);

  addWallX(staticRoot, materials.wallWarm, {
    x1: -9,
    x2: 9,
    z: -84,
    height,
    opening: { center: -4.5, width: 1.9, height: 2.8 },
  });
  addWallX(staticRoot, materials.wallPlum, {
    x1: -9,
    x2: 9,
    z: -98,
    height,
    opening: { center: 4.5, width: 1.9, height: 2.8 },
  });
  addWallZ(staticRoot, materials.wall, { x: -9, z1: -98, z2: -84, height });
  addWallZ(staticRoot, materials.wallWarm, { x: 9, z1: -98, z2: -84, height });

  addBaseTrim(staticRoot, materials.brass, -8.9, -7.1, -83.9);
  addBaseTrim(staticRoot, materials.brass, 0.9, 8.9, -83.9);

  // Structural ceiling grid and suspended light bars.
  const beamMat = materials.wallGraphite;
  for (let z = -85.2; z > -98; z -= 2.55) {
    const beam = box(17.9, 0.26, 0.16, beamMat, { castShadow: false });
    beam.position.set(0, height - 0.13, z);
    staticRoot.add(beam);
  }
  for (const x of [-5.9, 0, 5.9]) {
    const beam = box(0.16, 0.26, 13.8, beamMat, { castShadow: false });
    beam.position.set(x, height - 0.13, -91);
    staticRoot.add(beam);
  }
  for (const z of [-87.0, -91.0, -95.0]) {
    const strip = createLinearLight(materials, 5.3, 0.15, { dark: true });
    strip.position.set(-4.9, height - 0.37, z);
    staticRoot.add(strip);
    const strip2 = strip.clone();
    strip2.position.x = 4.9;
    staticRoot.add(strip2);
  }
  addDownlights(
    staticRoot,
    materials,
    [
      [-7.6, -85.6],
      [7.6, -85.6],
      [-7.6, -96.6],
      [7.6, -96.6],
    ],
    height - 0.02,
  );
  addSoftLightPool(staticRoot, materials, 9, 8, 0, -90.5, 0.017, 0.11);

  // Case management signage.
  const centreSign = createSign('Case Management', 'MATTERS · RECORDS · REPORTING', materials, {
    width: 2.85,
    height: 0.44,
    light: true,
  });
  centreSign.position.set(-5.2, 3.55, -84.12);
  staticRoot.add(centreSign);
  const art = createWallArt(materials, 1);
  art.position.set(-8.86, 2.15, -88.2);
  art.rotation.y = Math.PI / 2;
  art.scale.setScalar(0.9);
  staticRoot.add(art);

  // Status wall where the workshop roller door used to be.
  const statusBoard = createStatusBoard(materials);
  statusBoard.position.set(8.86, 2.2, -91.9);
  statusBoard.rotation.y = -Math.PI / 2;
  staticRoot.add(statusBoard);

  // Filing walls and storage.
  const shelfA = createShelving(materials, {
    width: 2.5,
    height: 2.35,
    shelves: 5,
    files: true,
    seed: 51,
  });
  shelfA.position.set(-7.55, 0, -95.4);
  shelfA.rotation.y = Math.PI / 2;
  staticRoot.add(shelfA);
  const shelfB = createShelving(materials, {
    width: 2.2,
    height: 2.2,
    shelves: 4,
    files: true,
    seed: 57,
  });
  shelfB.position.set(-8.2, 0, -86.4);
  shelfB.rotation.y = Math.PI / 2;
  staticRoot.add(shelfB);

  const shelfC = createRecordsShelf(materials);
  shelfC.position.set(8.1, 0, -86.4);
  shelfC.rotation.y = -Math.PI / 2;
  staticRoot.add(shelfC);

  // Case review table at the centre of the room.
  const caseTable = createCaseTable(materials);
  caseTable.position.set(0.2, 0, -91.4);
  staticRoot.add(caseTable);
  addRug(staticRoot, materials, 5.6, 3.2, 0.2, -91.4);
  for (const [x, z, rotation] of [
    [-1.35, -92.6, 0.1],
    [1.65, -92.6, -0.1],
    [-1.35, -90.2, Math.PI],
    [1.65, -90.2, Math.PI],
  ] as const) {
    const chair = createOfficeChair(materials, { fabric: materials.fabricDark });
    chair.position.set(x, 0, z);
    chair.rotation.y = rotation;
    staticRoot.add(chair);
  }

  // Working desks for matter intake and client reporting.
  const intakeDesk = createDesk(materials, {
    width: 2.1,
    depth: 0.9,
    height: 0.75,
    top: materials.walnut,
    frame: materials.blackMetal,
    drawers: 'left',
  });
  intakeDesk.position.set(-4.9, 0, -87.0);
  intakeDesk.rotation.y = 0.08;
  staticRoot.add(intakeDesk);
  const intakeChair = createOfficeChair(materials, { fabric: materials.fabricViolet });
  intakeChair.position.set(-4.9, 0, -88.2);
  intakeChair.rotation.y = 0.08;
  staticRoot.add(intakeChair);
  const intakeMonitor = createMonitor(materials, makeScreenTexture('files'), {
    width: 0.6,
    height: 0.36,
  });
  intakeMonitor.position.set(-5.1, 0.76, -87.05);
  intakeMonitor.rotation.y = Math.PI + 0.08;
  staticRoot.add(intakeMonitor);
  const intakePapers = createPaperStack(materials, 5);
  intakePapers.position.set(-4.2, 0.77, -86.85);
  staticRoot.add(intakePapers);

  const reportDesk = createDesk(materials, {
    width: 1.9,
    depth: 0.86,
    height: 0.74,
    top: materials.oak,
    drawers: 'right',
    slim: true,
  });
  reportDesk.position.set(4.6, 0, -95.2);
  reportDesk.rotation.y = -0.16;
  staticRoot.add(reportDesk);
  const reportChair = createOfficeChair(materials, { fabric: materials.fabricGold });
  reportChair.position.set(4.5, 0, -96.3);
  reportChair.rotation.y = -0.16;
  staticRoot.add(reportChair);
  const reportMonitor = createMonitor(materials, makeScreenTexture('report'), {
    width: 0.58,
    height: 0.34,
  });
  reportMonitor.position.set(4.7, 0.75, -95.25);
  reportMonitor.rotation.y = Math.PI - 0.16;
  staticRoot.add(reportMonitor);
  const reportPapers = createPaperStack(materials, 4);
  reportPapers.position.set(5.3, 0.76, -95.0);
  reportPapers.rotation.y = -0.2;
  staticRoot.add(reportPapers);

  const fileBoxA = createFileBox(materials, 'MATTER FILES');
  fileBoxA.position.set(3.0, 0, -96.3);
  fileBoxA.rotation.y = -0.2;
  staticRoot.add(fileBoxA);
  const fileBoxB = createFileBox(materials, 'CLIENT RECORDS');
  fileBoxB.position.set(4.15, 0, -86.2);
  fileBoxB.scale.setScalar(1.3);
  staticRoot.add(fileBoxB);
  const archiveStack = createBoxStack(materials, 2);
  archiveStack.position.set(6.9, 0, -97.2);
  archiveStack.rotation.y = 0.18;
  archiveStack.scale.setScalar(0.85);
  staticRoot.add(archiveStack);

  const tackBoard = createTackBoard(materials);
  tackBoard.position.set(-8.6, 2.1, -92.4);
  tackBoard.rotation.y = Math.PI / 2;
  tackBoard.scale.setScalar(1.15);
  staticRoot.add(tackBoard);

  const clock = createClock(materials);
  clock.position.set(7.2, 3.1, -97.88);
  clock.scale.setScalar(1.15);
  staticRoot.add(clock);

  const bin = createBin(materials);
  bin.position.set(-2.6, 0, -93.9);
  bin.scale.setScalar(1.15);
  staticRoot.add(bin);

  const plant = createPottedPlant(materials, { height: 1.1, spread: 0.45, seed: 307 });
  plant.position.set(7.9, 0, -97.2);
  staticRoot.add(plant);
  const plant2 = createPottedPlant(materials, { height: 1.35, spread: 0.55, seed: 311 });
  plant2.position.set(-7.7, 0, -90.8);
  staticRoot.add(plant2);

  // Soft violet wash behind the case table.
  const glow = plane(
    4.6,
    2.6,
    new THREE.MeshBasicMaterial({
      map: addGlowTexture(0.18, '167,139,250'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    0,
    2.0,
    -97.6,
    { noMerge: true },
  );
  staticRoot.add(glow);

  addDoorway(staticRoot, materials, {
    x: -4.5,
    z: -84.06,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'glass',
  });
  addDoorway(staticRoot, materials, {
    x: 4.5,
    z: -98.06,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'glass',
  });

  bakeStatic(staticRoot);

  const mascot = createMascot(materials, { castShadow: true });
  mascot.group.position.set(-2.0, 0, -91.45);
  mascot.group.rotation.y = Math.PI / 2 - 0.1;
  mascot.setPose('reviewing');
  mascot.shadow.position.set(-2.0, 0.017, -91.45);
  area.add(mascot.group);
  area.add(mascot.shadow);

  const tableShadow = makeContactShadow(4.2, 2.1, 0.26);
  tableShadow.position.set(0.2, 0.016, -91.4);
  tableShadow.userData.noMerge = true;
  area.add(tableShadow);

  // The review table gets a cool task pool, with warmer pools at the intake
  // and reporting desks to separate the working zones.
  const tableLight = new THREE.PointLight(0xc9b6ff, 30, 9, 2);
  tableLight.position.set(0.2, 3.25, -91.4);
  area.add(tableLight);
  const intakeLight = new THREE.PointLight(0xffd2a0, 16, 6, 2);
  intakeLight.position.set(-4.9, 2.35, -87.0);
  area.add(intakeLight);
  const reportLight = new THREE.PointLight(0xffd2a0, 16, 6, 2);
  reportLight.position.set(4.6, 2.35, -95.2);
  area.add(reportLight);

  return {
    group: area,
    mascots: [mascot],
    update: (dt, elapsed) => {
      mascot.update(dt, elapsed);
    },
  };
}
