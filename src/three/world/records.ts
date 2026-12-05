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
import { bakeStatic, box, cylinder, makeInstancedBoxes, plane, roundedBox } from '../geometry';
import {
  addRug,
  createClock,
  createDesk,
  createFileBox,
  createFolder,
  createLadder,
  createPendant,
  createPottedPlant,
  createSign,
  createVase,
} from '../props';
import { createMascot } from '../mascot';
import { makeContactShadow } from '../materials';

function createArchiveWall(
  materials: WorldContext['materials'],
  width: number,
  height: number,
  rows: number,
  seed: number,
) {
  const group = new THREE.Group();
  group.name = 'Archive wall';
  let state = seed * 7919;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  const depth = 0.44;
  const frame = materials.walnut;
  const backing = box(width + 0.1, height + 0.1, 0.08, materials.wallGraphite, {
    castShadow: false,
  });
  backing.position.z = -depth / 2 - 0.03;
  group.add(backing);
  for (const x of [-width / 2, 0, width / 2]) {
    const upright = box(0.055, height, depth, frame);
    upright.position.set(x, height / 2, 0);
    group.add(upright);
  }
  const gap = (height - 0.16) / rows;
  const folderTransforms: {
    position: [number, number, number];
    scale: [number, number, number];
    color: string;
  }[] = [];
  for (let level = 0; level <= rows; level += 1) {
    const y = 0.08 + level * gap;
    const board = box(width + 0.08, 0.032, depth, frame, { castShadow: false });
    board.position.set(0, y, 0);
    group.add(board);
    if (level === rows) break;
    for (let c = 0; c < 2; c += 1) {
      const bayCenter = c === 0 ? -width / 4 : width / 4;
      const bayWidth = width / 2 - 0.09;
      let x = bayCenter - bayWidth / 2 + 0.08;
      while (x < bayCenter + bayWidth / 2 - 0.06) {
        const w = 0.055 + random() * 0.035;
        const h = gap * (0.5 + random() * 0.3);
        const tone = random();
        folderTransforms.push({
          position: [x, y + h / 2 + 0.02, -depth / 2 + 0.17],
          scale: [w, h, 0.24 + random() * 0.08],
          color: tone > 0.65 ? '#c0a67e' : tone > 0.4 ? '#d6ccb6' : '#5d6f60',
        });
        x += w + 0.012;
      }
    }
  }
  const folderMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
  group.add(makeInstancedBoxes(folderMat, folderTransforms));
  return group;
}

export interface RecordsArea extends BuiltArea {
  contactFolder: THREE.Group;
  contactMascot: import('../mascot').Mascot;
}

export function buildRecords(ctx: WorldContext): RecordsArea {
  const { materials } = ctx;
  const area = new THREE.Group();
  area.name = 'Consultation library';
  const staticRoot = new THREE.Group();
  area.add(staticRoot);

  const height = 3.65;
  addFloor(staticRoot, materials.floorOak, -8.5, 8.5, -121, -107);
  addCeiling(staticRoot, materials.wallDark, -8.5, 8.5, -121, -107, height);

  addWallX(staticRoot, materials.wallWarm, {
    x1: -8.5,
    x2: 8.5,
    z: -107,
    height,
    opening: { center: 4.5, width: 1.9, height: 2.8 },
  });
  addWallX(staticRoot, materials.wall, { x1: -8.5, x2: 8.5, z: -121, height });
  addWallZ(staticRoot, materials.wallWarm, { x: -8.5, z1: -121, z2: -107, height });
  addWallZ(staticRoot, materials.wall, { x: 8.5, z1: -121, z2: -107, height });
  addBaseTrim(staticRoot, materials.walnut, -8.4, 8.4, -120.9);
  addBaseTrim(staticRoot, materials.walnut, -8.4, 8.4, -107.1);

  // Rich timber ceiling and warm pendants.
  for (let z = -108.6; z > -120.4; z -= 2.3) {
    const beam = box(16.8, 0.16, 0.18, materials.walnut, { castShadow: false });
    beam.position.set(0, height - 0.09, z);
    staticRoot.add(beam);
  }
  for (const x of [-3.4, 0, 3.4]) {
    for (const z of [-111.2, -114.8, -118.4]) {
      const pendant = createPendant(materials, {
        drop: 0.92,
        radius: 0.22,
        shade: materials.violetPaint,
      });
      pendant.position.set(x, height - 0.18, z);
      staticRoot.add(pendant);
    }
  }
  addDownlights(
    staticRoot,
    materials,
    [
      [-6.7, -108.8],
      [6.7, -108.8],
      [-6.7, -120.1],
      [6.7, -120.1],
    ],
    height - 0.02,
  );
  addSoftLightPool(staticRoot, materials, 8, 8, 0.2, -116.8, 0.016, 0.14);
  addSoftLightPool(staticRoot, materials, 6, 10, 0, -113.0, 0.017, 0.08);

  // Archive walls down both sides.
  const leftArchive = createArchiveWall(materials, 3.8, 2.65, 4, 71);
  leftArchive.position.set(-8.22, 0.1, -112.2);
  leftArchive.rotation.y = Math.PI / 2;
  staticRoot.add(leftArchive);
  const leftArchive2 = createArchiveWall(materials, 3.8, 2.65, 4, 73);
  leftArchive2.position.set(-8.22, 0.1, -116.4);
  leftArchive2.rotation.y = Math.PI / 2;
  staticRoot.add(leftArchive2);

  const rightArchive = createArchiveWall(materials, 3.8, 2.65, 4, 81);
  rightArchive.position.set(8.22, 0.1, -112.2);
  rightArchive.rotation.y = -Math.PI / 2;
  staticRoot.add(rightArchive);
  const rightArchive2 = createArchiveWall(materials, 3.8, 2.65, 4, 83);
  rightArchive2.position.set(8.22, 0.1, -116.4);
  rightArchive2.rotation.y = -Math.PI / 2;
  staticRoot.add(rightArchive2);

  const backArchive = createArchiveWall(materials, 5.6, 2.8, 4, 91);
  backArchive.position.set(0, 0.1, -120.2);
  staticRoot.add(backArchive);

  // Rolling ladders against the archive walls.
  const ladderL = createLadder(materials);
  ladderL.position.set(-7.55, 0, -114.3);
  ladderL.rotation.y = 0.04;
  staticRoot.add(ladderL);
  const ladderR = createLadder(materials);
  ladderR.position.set(7.55, 0, -118.6);
  ladderR.rotation.y = -0.05;
  staticRoot.add(ladderR);
  const ladderRail = box(0.035, 0.035, 5.4, materials.brass, { castShadow: false });
  ladderRail.position.set(-7.35, 2.25, -114.3);
  ladderRail.rotation.x = 0;
  staticRoot.add(ladderRail);
  const ladderRailR = ladderRail.clone();
  ladderRailR.position.x = 7.35;
  ladderRailR.position.z = -118.6;
  staticRoot.add(ladderRailR);

  // Records desk.
  const desk = createDesk(materials, {
    width: 3.1,
    depth: 1.05,
    height: 0.78,
    top: materials.walnut,
    frame: materials.brass,
    drawers: 'none',
    modesty: true,
  });
  desk.position.set(0.2, 0, -116.55);
  staticRoot.add(desk);
  const deskTop = roundedBox(3.35, 0.045, 1.2, materials.stoneTop, 0.02, 2);
  deskTop.position.set(0.2, 0.8, -116.55);
  staticRoot.add(deskTop);
  const deskInlay = box(1.1, 0.012, 0.62, materials.violetPaint, { castShadow: false });
  deskInlay.position.set(0.2, 0.825, -116.55);
  staticRoot.add(deskInlay);

  // Desk details.
  const deskLamp = new THREE.Group();
  deskLamp.position.set(-1.05, 0.83, -116.9);
  const lampBase = cylinder(0.11, 0.13, 0.025, materials.blackMetal, 20);
  deskLamp.add(lampBase);
  const lampStem = cylinder(0.012, 0.012, 0.52, materials.brass, 8);
  lampStem.position.y = 0.27;
  deskLamp.add(lampStem);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.2, 0.18, 22, 1, true),
    materials.violetPaint,
  );
  lampShade.position.y = 0.54;
  deskLamp.add(lampShade);
  const lampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 8),
    materials.lampWarm,
  );
  lampGlow.position.y = 0.5;
  deskLamp.add(lampGlow);
  staticRoot.add(deskLamp);

  const papers = createFileBox(materials, 'ENQUIRIES');
  papers.position.set(1.32, 0.82, -116.75);
  papers.rotation.y = -0.25;
  papers.scale.setScalar(0.72);
  staticRoot.add(papers);
  const vase = createVase(materials);
  vase.position.set(-0.55, 0.83, -116.1);
  vase.scale.setScalar(0.8);
  staticRoot.add(vase);
  const clock = createClock(materials);
  clock.position.set(5.3, 2.65, -120.92);
  staticRoot.add(clock);

  const recordBoxA = createFileBox(materials, 'ARCHIVE');
  recordBoxA.position.set(-3.65, 0, -120.45);
  recordBoxA.scale.setScalar(1.25);
  staticRoot.add(recordBoxA);
  const recordBoxB = createFileBox(materials, '2019–2024');
  recordBoxB.position.set(-2.25, 0, -120.5);
  recordBoxB.scale.setScalar(1.1);
  recordBoxB.rotation.y = 0.08;
  staticRoot.add(recordBoxB);
  const recordBoxC = createFileBox(materials, 'REGISTER');
  recordBoxC.position.set(3.95, 0, -120.35);
  recordBoxC.rotation.y = -0.12;
  staticRoot.add(recordBoxC);
  const stack = createFileBox(materials, '');
  stack.position.set(2.7, 0.0, -120.6);
  stack.scale.setScalar(0.9);
  staticRoot.add(stack);

  const plant = createPottedPlant(materials, { height: 1.5, spread: 0.68, seed: 404 });
  plant.position.set(-6.9, 0, -119.9);
  staticRoot.add(plant);
  const plant2 = createPottedPlant(materials, { height: 1.2, spread: 0.55, seed: 409 });
  plant2.position.set(7.0, 0, -108.3);
  staticRoot.add(plant2);

  const sign = createSign('Consultations', 'CLIENT CARE · ENQUIRIES', materials, {
    width: 2.0,
    height: 0.34,
    light: true,
  });
  sign.position.set(-3.6, 3.12, -107.12);
  staticRoot.add(sign);

  const wallArt = new THREE.Group();
  wallArt.position.set(8.44, 2.2, -115.0);
  wallArt.rotation.y = -Math.PI / 2;
  const artFrame = box(1.25, 0.86, 0.03, materials.brass, { castShadow: false });
  wallArt.add(artFrame);
  const artMatte = box(1.15, 0.76, 0.01, materials.paper, { castShadow: false });
  artMatte.position.z = 0.021;
  wallArt.add(artMatte);
  const artInner = box(1.02, 0.63, 0.006, materials.wallGraphite, { castShadow: false });
  artInner.position.z = 0.028;
  wallArt.add(artInner);
  staticRoot.add(wallArt);

  const glow = plane(
    9,
    4.2,
    new THREE.MeshBasicMaterial({
      map: addGlowTexture(0.18, '255,225,175'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    0,
    1.9,
    -120.7,
    { noMerge: true },
  );
  staticRoot.add(glow);

  addRug(staticRoot, materials, 6.2, 3.0, 0.2, -116.3);

  addDoorway(staticRoot, materials, {
    x: 4.5,
    z: -107.06,
    width: 1.9,
    height: 2.8,
    orientation: 'x',
    style: 'timber',
  });

  bakeStatic(staticRoot);

  const contactMascot = createMascot(materials, { castShadow: true });
  contactMascot.group.position.set(0.2, 0, -117.2);
  contactMascot.group.rotation.y = 0;
  contactMascot.setPose('carrying');
  contactMascot.shadow.position.set(0.2, 0.017, -117.2);
  area.add(contactMascot.group);
  area.add(contactMascot.shadow);

  const carriedFolder = createFolder({ color: 0x7c3aed, size: 0.85 });
  carriedFolder.position.set(0, 0.02, 0);
  carriedFolder.rotation.x = -0.18;
  carriedFolder.userData.dynamic = true;
  carriedFolder.userData.noMerge = true;
  contactMascot.folderAnchor.add(carriedFolder);

  const contactFolder = createFolder({ color: 0xc9a24b, size: 1.4 });
  contactFolder.position.set(0.2, 0.84, -116.6);
  contactFolder.rotation.set(-0.18, 0.08, 0);
  contactFolder.userData.dynamic = true;
  contactFolder.userData.noMerge = true;
  area.add(contactFolder);

  const deskShadow = makeContactShadow(3.8, 1.8, 0.28);
  deskShadow.position.set(0.2, 0.016, -116.5);
  deskShadow.userData.noMerge = true;
  area.add(deskShadow);

  // Warm reading light over the desk, a shelf wash and a cool window fill.
  const deskLight = new THREE.PointLight(0xffd2a0, 28, 8, 2);
  deskLight.position.set(0.2, 2.9, -115.8);
  area.add(deskLight);
  const shelfWash = new THREE.PointLight(0xffb86b, 14, 6, 2);
  shelfWash.position.set(-5.2, 2.45, -116.0);
  area.add(shelfWash);
  const windowFill = new THREE.PointLight(0x9d7ad6, 13, 8, 2);
  windowFill.position.set(8.0, 2.35, -112.0);
  area.add(windowFill);

  let placed = false;
  return {
    group: area,
    mascots: [contactMascot],
    contactFolder,
    contactMascot,
    update: (dt, elapsed, progress) => {
      if (!placed && progress > 0.93) {
        placed = true;
        contactMascot.setPose('placing');
        carriedFolder.visible = false;
      } else if (placed && progress < 0.9) {
        placed = false;
        contactMascot.setPose('carrying');
        carriedFolder.visible = true;
      }
      contactMascot.update(dt, elapsed);
      const settled = THREE.MathUtils.clamp((progress - 0.93) / 0.04, 0, 1);
      contactFolder.position.y = 0.84 + Math.sin(elapsed * 1.4) * 0.006 + settled * 0.02;
      contactFolder.rotation.y = 0.08 + settled * 0.1;
      contactFolder.rotation.z = Math.sin(elapsed * 0.9) * 0.012;
    },
  };
}
