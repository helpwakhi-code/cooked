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
  addRug,
  createDesk,
  createLinearLight,
  createOfficeChair,
  createPendant,
  createPottedPlant,
  createSculpture,
  createSign,
  createVase,
  createWallArt,
} from '../props';
import { createMascot } from '../mascot';
import { makeContactShadow } from '../materials';

export function buildBoardroom(ctx: WorldContext): BuiltArea {
  const { materials, windowView, litigationBoard } = ctx;
  const area = new THREE.Group();
  area.name = 'Boardroom';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 4.2;
  addFloor(staticRoot, materials.floorCarpet, -9, 9, -65, -51);
  addCeiling(staticRoot, materials.ceilingDark, -9, 9, -65, -51, height);

  addWallX(staticRoot, materials.wall, {
    x1: -9,
    x2: 9,
    z: -51,
    height,
    opening: { center: -5.0, width: 1.9, height: 2.85 },
  });
  addWallX(staticRoot, materials.wallDark, {
    x1: -9,
    x2: 9,
    z: -65,
    height,
    opening: { center: 6.15, width: 1.9, height: 2.85 },
  });
  addWallZ(staticRoot, materials.wall, { x: -9, z1: -65, z2: -51, height });
  addWallZ(staticRoot, materials.wallWarm, { x: 9, z1: -65, z2: -51, height });

  // Dark walnut panelling around the room.
  addBaseTrim(staticRoot, materials.walnut, -8.9, 8.9, -51.1);
  addBaseTrim(staticRoot, materials.walnut, -8.9, 8.9, -64.9);
  const panelMat = materials.walnut;
  for (const [x, z, rot] of [
    [-8.88, -58, Math.PI / 2],
    [8.88, -58, -Math.PI / 2],
    [-2.4, -64.88, 0],
    [3.9, -64.88, 0],
  ] as const) {
    const panel = box(rot === 0 ? 4.0 : 0.055, 1.28, rot === 0 ? 0.055 : 6.8, panelMat, {
      castShadow: false,
    });
    panel.position.set(x, 0.72, z);
    staticRoot.add(panel);
    const trim = box(rot === 0 ? 4.0 : 0.07, 0.045, rot === 0 ? 0.07 : 6.8, materials.brass, {
      castShadow: false,
    });
    trim.position.set(x, 1.38, z);
    staticRoot.add(trim);
  }

  // Window bays onto the campus garden.
  addWindow(staticRoot, materials, windowView, {
    x: -8.94,
    y: 2.32,
    z: -55.4,
    width: 2.5,
    height: 2.3,
    rotationY: Math.PI / 2,
    curtains: true,
    panes: 2,
  });
  addWindow(staticRoot, materials, windowView, {
    x: -8.94,
    y: 2.32,
    z: -60.6,
    width: 2.5,
    height: 2.3,
    rotationY: Math.PI / 2,
    curtains: true,
    panes: 2,
  });

  // Ceiling coffers and linear pendants.
  for (let z = -53.4; z > -64; z -= 2.35) {
    const beam = box(17.8, 0.18, 0.2, materials.wallDark, { castShadow: false });
    beam.position.set(0, height - 0.09, z);
    staticRoot.add(beam);
  }
  for (const x of [-2.5, 2.5]) {
    const rail = box(0.03, 0.025, 7.2, materials.brass, { castShadow: false });
    rail.position.set(x, height - 0.26, -58);
    staticRoot.add(rail);
    for (const z of [-54.9, -58.1, -61.3]) {
      const pendant = createPendant(materials, {
        drop: 0.72,
        radius: 0.2,
        shade: materials.blackMetal,
      });
      pendant.position.set(x, height - 0.28, z);
      staticRoot.add(pendant);
    }
  }
  addDownlights(
    staticRoot,
    materials,
    [
      [-7.4, -52.6],
      [7.4, -52.6],
      [-7.4, -64.0],
      [7.4, -64.0],
    ],
    height - 0.02,
  );
  addSoftLightPool(staticRoot, materials, 9, 7, 0, -58.4, 0.017, 0.1);

  // Boardroom table.
  const table = new THREE.Group();
  table.position.set(0, 0, -58.4);
  const tableTop = roundedBox(6.1, 0.085, 1.95, materials.walnut, 0.035, 4);
  tableTop.position.y = 0.77;
  table.add(tableTop);
  const tableInlay = box(5.72, 0.008, 1.58, materials.stoneTop, { castShadow: false });
  tableInlay.position.y = 0.816;
  table.add(tableInlay);
  for (const x of [-2.5, 2.5]) {
    const legMat = materials.brass;
    const leg = roundedBox(0.11, 0.73, 1.35, legMat, 0.025, 2);
    leg.position.set(x, 0.38, 0);
    table.add(leg);
    const foot = box(0.18, 0.035, 1.5, materials.blackMetal, { castShadow: false });
    foot.position.set(x, 0.02, 0);
    table.add(foot);
  }
  const cable = box(0.28, 0.012, 0.13, materials.blackMetal, { castShadow: false });
  cable.position.set(0, 0.823, 0);
  table.add(cable);
  staticRoot.add(table);
  addRug(staticRoot, materials, 8.7, 4.4, 0, -58.4);

  // Executive chairs.
  const chairPositions: [number, number, number][] = [
    [-2.2, -56.95, Math.PI],
    [0, -56.95, Math.PI],
    [2.2, -56.95, Math.PI],
    [-2.2, -59.85, 0],
    [0, -59.85, 0],
    [2.2, -59.85, 0],
    [-3.55, -58.4, Math.PI / 2],
    [3.55, -58.4, -Math.PI / 2],
  ];
  chairPositions.forEach(([x, z, rotation]) => {
    const chair = createOfficeChair(materials, {
      fabric: materials.fabricViolet,
      accent: materials.brass,
      executive: true,
      rotation,
    });
    chair.position.set(x, 0, z);
    staticRoot.add(chair);
  });

  // Credenza and tabletop objects.
  const credenza = new THREE.Group();
  credenza.position.set(8.2, 0, -58.4);
  credenza.rotation.y = -Math.PI / 2;
  const credenzaBody = roundedBox(3.1, 0.72, 0.46, materials.walnut, 0.015, 2);
  credenzaBody.position.y = 0.5;
  credenza.add(credenzaBody);
  const credenzaTop = roundedBox(3.2, 0.04, 0.52, materials.stoneTop, 0.015, 2);
  credenzaTop.position.y = 0.88;
  credenza.add(credenzaTop);
  for (const x of [-1.2, 0, 1.2]) {
    const handle = box(0.22, 0.012, 0.018, materials.brass, { castShadow: false });
    handle.position.set(x, 0.6, 0.24);
    credenza.add(handle);
  }
  staticRoot.add(credenza);
  const vase = createVase(materials);
  vase.position.set(8.15, 0.9, -59.2);
  staticRoot.add(vase);
  const credenzaArt = createWallArt(materials, 1);
  credenzaArt.position.set(8.88, 2.5, -57.8);
  credenzaArt.rotation.y = -Math.PI / 2;
  credenzaArt.scale.setScalar(1.15);
  staticRoot.add(credenzaArt);

  // The litigation board.
  const screenWidth = 3.7;
  const screenHeight = 2.38;
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 2.35, -64.77);
  const screenFrame = box(screenWidth + 0.14, screenHeight + 0.14, 0.08, materials.blackMetal, {
    castShadow: false,
  });
  screenGroup.add(screenFrame);
  const screenFace = plane(
    screenWidth,
    screenHeight,
    new THREE.MeshBasicMaterial({ map: litigationBoard.texture, toneMapped: false }),
    0,
    0,
    0,
    { noMerge: true, castShadow: false },
  );
  screenFace.position.z = 0.045;
  screenGroup.add(screenFace);
  staticRoot.add(screenGroup);

  const boardSign = createSign('Litigation', 'DISPUTES · ADVOCACY', materials, {
    width: 1.9,
    height: 0.36,
    light: false,
  });
  boardSign.position.set(-6.9, 3.3, -51.12);
  boardSign.rotation.y = Math.PI;
  staticRoot.add(boardSign);

  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(-8.45, 0, -63.3);
  const console = createDesk(materials, {
    width: 1.35,
    depth: 0.48,
    height: 0.78,
    top: materials.stoneTop,
    frame: materials.brass,
    drawers: 'none',
    modesty: false,
    slim: true,
  });
  consoleGroup.add(console);
  const sculpture = createSculpture(materials);
  sculpture.position.set(0, 0.82, 0);
  sculpture.scale.setScalar(0.9);
  consoleGroup.add(sculpture);
  staticRoot.add(consoleGroup);

  const plantCorner = createPottedPlant(materials, { height: 1.75, spread: 0.82, seed: 101 });
  plantCorner.position.set(-8.15, 0, -52.2);
  staticRoot.add(plantCorner);
  const plantRight = createPottedPlant(materials, { height: 1.5, spread: 0.72, seed: 106 });
  plantRight.position.set(8.1, 0, -64.1);
  staticRoot.add(plantRight);

  // Credenzas and paperwork at each end.
  const endCabinet = new THREE.Group();
  endCabinet.position.set(-2.3, 0, -52.0);
  endCabinet.rotation.y = Math.PI;
  const cabinetBody = roundedBox(2.0, 0.66, 0.44, materials.walnut, 0.015, 2);
  cabinetBody.position.y = 0.45;
  endCabinet.add(cabinetBody);
  const cabinetTop = roundedBox(2.08, 0.035, 0.5, materials.stoneTop, 0.012, 2);
  cabinetTop.position.y = 0.8;
  endCabinet.add(cabinetTop);
  staticRoot.add(endCabinet);

  // Linear light bars reinforce the long perspective.
  for (const x of [-6.9, 6.9]) {
    const bar = createLinearLight(materials, 8.4, 0.12, { dark: true });
    bar.position.set(x, height - 0.24, -58);
    bar.rotation.y = Math.PI / 2;
    staticRoot.add(bar);
  }

  addDoorway(staticRoot, materials, {
    x: -5.0,
    z: -50.94,
    width: 1.9,
    height: 2.85,
    orientation: 'x',
    style: 'timber',
  });
  addDoorway(staticRoot, materials, {
    x: 6.15,
    z: -65.06,
    width: 1.9,
    height: 2.85,
    orientation: 'x',
    style: 'glass',
  });

  bakeStatic(staticRoot);

  const mascot = createMascot(materials, { castShadow: true });
  mascot.group.position.set(-2.9, 0, -63.25);
  mascot.group.rotation.y = Math.PI - 0.12;
  mascot.setPose('pointing-left');
  mascot.shadow.position.set(-2.9, 0.02, -63.25);
  area.add(mascot.group);
  area.add(mascot.shadow);

  const deskShadow = makeContactShadow(7.1, 2.9, 0.24);
  deskShadow.position.set(0, 0.019, -58.4);
  deskShadow.userData.noMerge = true;
  area.add(deskShadow);

  // A warm pool over the board table and a cool wash from the presentation
  // screen keep the long room from reading as a single flat silhouette.
  const tableLight = new THREE.PointLight(0xffd2a0, 34, 10, 2);
  tableLight.position.set(0, 3.35, -58.0);
  area.add(tableLight);
  const screenFill = new THREE.PointLight(0x9d7ad6, 15, 6, 2);
  screenFill.position.set(0, 2.0, -61.0);
  area.add(screenFill);
  const consoleWash = new THREE.PointLight(0xffb86b, 12, 6, 2);
  consoleWash.position.set(-6.8, 2.3, -52.2);
  area.add(consoleWash);

  let boardStep = -1;
  return {
    group: area,
    mascots: [mascot],
    update: (dt, elapsed) => {
      mascot.update(dt, elapsed);
      // The presenter walks the room through each service in turn.
      const step = Math.floor(elapsed / 2.6) % litigationBoard.count;
      if (step !== boardStep) {
        boardStep = step;
        litigationBoard.setActive(step);
      }
    },
  };
}
