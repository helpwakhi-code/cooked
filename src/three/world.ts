import * as THREE from 'three';
import { createEnvironmentTextures, createMaterials } from './materials';
import { createWindowViewTexture, addFloor, addCeiling, addWallZ, type Quality, type WorldContext } from './world/shared';
import { buildReception } from './world/reception';
import { buildCampus } from './world/campus';
import { buildAccounting } from './world/accounting';
import { buildBoardroom } from './world/boardroom';
import { buildAdministration } from './world/administration';
import { buildMaintenance } from './world/maintenance';
import { buildRecords, type RecordsArea } from './world/records';
import { bakeStatic, box, cylinder } from './geometry';
import {
  createBoardBrandTexture,
  createAboutBoardTexture,
  createServiceBoard,
  createDigitalBoardTexture,
  createReceptionLogoTexture,
  loadBrandMarkImage,
} from './brand';
import type { BuiltArea } from './world/shared';
import type { Mascot } from './mascot';

export type { Quality } from './world/shared';

export interface CampusWorld {
  root: THREE.Group;
  mascots: Mascot[];
  contactFolder: THREE.Group;
  contactMascot: Mascot;
  sky: THREE.Texture;
  update: (
    dt: number,
    elapsed: number,
    progress: number,
    cameraPosition?: THREE.Vector3,
  ) => void;
  dispose: () => void;
}

interface ProgressReporter {
  (label: string, fraction: number): void;
}

function createSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#150a28');
  gradient.addColorStop(0.42, '#3a1d5b');
  gradient.addColorStop(0.72, '#7c4a6c');
  gradient.addColorStop(1, '#c99a6a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  const sun = ctx.createRadialGradient(740, 350, 8, 740, 350, 360);
  sun.addColorStop(0, 'rgba(255,232,178,0.92)');
  sun.addColorStop(0.25, 'rgba(255,213,146,0.34)');
  sun.addColorStop(1, 'rgba(255,198,120,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1024, 512);
  const haze = ctx.createLinearGradient(0, 380, 0, 512);
  haze.addColorStop(0, 'rgba(188,136,150,0)');
  haze.addColorStop(1, 'rgba(188,136,150,0.5)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 380, 1024, 132);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function buildCorridors(ctx: WorldContext) {
  const group = new THREE.Group();
  group.name = 'Connecting corridors';
  const { materials } = ctx;

  const corridor = (
    x1: number,
    x2: number,
    z1: number,
    z2: number,
    height: number,
    label: string,
  ) => {
    const inner = new THREE.Group();
    inner.name = label;
    addFloor(inner, materials.floorOak, x1, x2, z1, z2);
    addCeiling(inner, materials.ceiling, x1, x2, z1, z2, height);
    addWallZ(inner, materials.wallWarm, { z1, z2, x: x1, height });
    addWallZ(inner, materials.wallWarm, { z1, z2, x: x2, height });
    const midZ = (z1 + z2) / 2;
    for (const z of [z1 + 0.9, midZ, z2 - 0.9]) {
      const trim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.012, 16),
        materials.blackMetal,
      );
      trim.position.set((x1 + x2) / 2, height - 0.02, z);
      inner.add(trim);
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(0.055, 16),
        materials.downlight,
      );
      glow.rotation.x = Math.PI / 2;
      glow.position.set((x1 + x2) / 2, height - 0.032, z);
      inner.add(glow);
    }
    const art = new THREE.Group();
    const frame = box(0.04, 0.78, 1.1, materials.brass, { castShadow: false });
    art.add(frame);
    const face = box(0.012, 0.7, 1.0, materials.wallGraphite, { castShadow: false });
    face.position.x = 0.022;
    art.add(face);
    art.position.set(x1 + 0.09, 1.8, midZ);
    inner.add(art);
    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(1.55, Math.abs(x2 - x1) - 0.5), Math.abs(z2 - z1) - 0.4),
      materials.rug,
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.set((x1 + x2) / 2, 0.012, midZ);
    runner.userData.noMerge = true;
    inner.add(runner);
    group.add(inner);
  };

  corridor(-5.95, -4.05, -51, -47, 2.95, 'Corporate law to litigation');
  corridor(5.18, 7.1, -69, -65, 2.95, 'Litigation to contracts');
  corridor(-5.45, -3.55, -84, -81, 2.9, 'Contracts to case management');
  corridor(3.55, 5.45, -107, -98, 3.0, 'Case management to consultations');

  // Continuous wall where the case management corridor passes the garden.
  addWallZ(group, materials.wall, { z1: -98, z2: -84, x: -9, height: 4.35 });
  addWallZ(group, materials.wall, { z1: -98, z2: -84, x: 9, height: 4.35 });

  return group;
}

function buildLandscape(ctx: WorldContext) {
  const group = new THREE.Group();
  group.name = 'Grounds';
  const { materials } = ctx;

  const grass = new THREE.MeshStandardMaterial({
    map: ctx.textures.surface,
    color: 0x413b4f,
    roughness: 1,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 170), grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.05, -55);
  ground.receiveShadow = true;
  ground.userData.noMerge = true;
  group.add(ground);

  // Apron and approach around the plaza and far buildings.
  const apronMat = new THREE.MeshStandardMaterial({
    map: ctx.textures.paving,
    color: 0x75637d,
    roughness: 0.85,
  });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(70, 16), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, -0.02, -40);
  apron.receiveShadow = true;
  apron.userData.noMerge = true;
  group.add(apron);

  const serviceYard = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), apronMat);
  serviceYard.rotation.x = -Math.PI / 2;
  serviceYard.position.set(24, -0.025, -95);
  serviceYard.receiveShadow = true;
  serviceYard.userData.noMerge = true;
  group.add(serviceYard);

  // Boundary hedges and a distant tree line.
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x303a36, roughness: 1 });
  const hedgeGeom = new THREE.BoxGeometry(3.3, 2.4, 3.3);
  for (let z = -12; z > -34; z -= 3.4) {
    for (const x of [-24.5, 24.5]) {
      const hedge = new THREE.Mesh(hedgeGeom, hedgeMat);
      hedge.position.set(x, 1.15, z);
      hedge.scale.set(0.92, 0.9 + ((z * 7) % 3) * 0.06, 0.92);
      hedge.castShadow = false;
      group.add(hedge);
    }
  }
  for (let x = -42; x < 46; x += 5.2) {
    // The tree line passes behind the courtyard; keep it clear of the
    // interconnecting interior spaces so no trunk grows through an office.
    if (Math.abs(x) < 15) continue;
    const tree = new THREE.Group();
    const trunk = cylinder(0.16, 0.28, 4.2, materials.trunk, 7);
    trunk.position.y = 2.1;
    tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), hedgeMat);
    crown.position.y = 5.4;
    crown.scale.set(1, 0.85, 1);
    tree.add(crown);
    tree.position.set(x, 0, -38.5 + Math.sin(x * 1.7) * 1.6);
    group.add(tree);
  }

  // Distant campus volumes so the world does not end at the facades.
  const distantMat = new THREE.MeshStandardMaterial({ color: 0x51445d, roughness: 0.9 });
  for (const [x, z, w, h, d] of [
    [-29, -40, 14, 9, 20],
    [31, -48, 16, 11, 26],
    [-36, -88, 18, 8, 32],
    [37, -100, 18, 9, 30],
    [0, -132, 28, 7, 14],
  ] as const) {
    const block = box(w, h, d, distantMat);
    block.position.set(x, h / 2, z);
    group.add(block);
    const roof = box(w + 0.5, 0.35, d + 0.5, materials.wallGraphite, { castShadow: false });
    roof.position.set(x, h + 0.17, z);
    group.add(roof);
  }

  // Simple bollard lights along the external path from records back.
  for (let z = -100; z > -120; z -= 5.4) {
    for (const x of [-11.5, 11.5]) {
      const post = cylinder(0.05, 0.07, 0.62, materials.blackMetal, 10);
      post.position.set(x, 0.3, z);
      group.add(post);
      const light = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10),
        materials.lampWarm,
      );
      light.position.set(x, 0.56, z);
      group.add(light);
    }
  }

  return group;
}

export async function createCampusWorld(
  quality: Quality,
  report: ProgressReporter,
): Promise<CampusWorld> {
  const timings: Record<string, number> = {};
  let markAt = performance.now();
  const mark = (label: string) => {
    timings[label] = Math.round(performance.now() - markAt);
    markAt = performance.now();
  };
  report('Preparing the chambers', 0.06);
  await nextFrame();
  const textureAnisotropy = quality === 'high' ? 8 : quality === 'medium' ? 4 : 2;
  const textures = createEnvironmentTextures(textureAnisotropy);
  const materials = createMaterials(textures);
  const windowView = createWindowViewTexture('cool');
  const windowViewWarm = createWindowViewTexture('warm');
  const sky = createSkyTexture();
  mark('textures');

  report('Setting the reception', 0.12);
  await nextFrame();
  const brandMark = await loadBrandMarkImage();
  report('Placing the Aris mark', 0.2);
  await nextFrame();
  const logoTexture = await createReceptionLogoTexture(brandMark);
  const boardTexture = await createBoardBrandTexture(brandMark);
  const consultTexture = await createDigitalBoardTexture(brandMark);
  const aboutTexture = await createAboutBoardTexture(brandMark);
  const litigationBoard = await createServiceBoard(brandMark, 'litigation');
  mark('brand');

  const ctx: WorldContext = {
    materials,
    textures,
    logoTexture,
    boardTexture,
    aboutTexture,
    consultTexture,
    litigationBoard,
    windowView,
    windowViewWarm,
    skyView: sky,
    quality,
  };

  const root = new THREE.Group();
  root.name = 'Aris Attorneys at Law campus';
  const areas: BuiltArea[] = [];

  report('Building the chambers', 0.3);
  await nextFrame();
  areas.push(buildReception(ctx));
  mark('reception');

  report('Opening the courtyard', 0.42);
  await nextFrame();
  areas.push(buildCampus(ctx));
  mark('campus');

  report('Preparing corporate counsel', 0.54);
  await nextFrame();
  areas.push(buildAccounting(ctx));
  mark('accounting');

  report('Preparing the boardroom', 0.66);
  await nextFrame();
  areas.push(buildBoardroom(ctx));
  mark('boardroom');

  report('Opening the contract studio', 0.76);
  await nextFrame();
  areas.push(buildAdministration(ctx));
  mark('administration');

  report('Organising the records suite', 0.85);
  await nextFrame();
  areas.push(buildMaintenance(ctx));
  mark('maintenance');

  report('Preparing client care', 0.93);
  await nextFrame();
  const records: RecordsArea = buildRecords(ctx);
  mark('records');

  areas.push(records);
  areas.forEach((area) => root.add(area.group));
  report('Connecting each practice', 0.96);
  await nextFrame();
  const corridors = buildCorridors(ctx);
  bakeStatic(corridors);
  root.add(corridors);
  const landscape = buildLandscape(ctx);
  bakeStatic(landscape);
  root.add(landscape);
  mark('corridors+grounds');

  const mascots = areas.flatMap((area) => area.mascots);

  // The chambers are one continuous space, but only nearby rooms can be seen.
  // The ranges follow the eight-station journey rather than the seven physical
  // areas: the consultation library stays alive through the contact station.
  const ranges = [
    { start: 0, end: 0.17 }, // reception — home
    { start: 0.12, end: 0.36 }, // campus — about
    { start: 0.31, end: 0.53 }, // corporate law — corporate
    { start: 0.48, end: 0.69 }, // litigation boardroom — litigation
    { start: 0.66, end: 0.8 }, // contract studio — contracts
    { start: 0.77, end: 0.9 }, // case management — case-management
    { start: 0.88, end: 1.01 }, // consultation library — consultations & contact
  ];
  const areaRecords = areas.map((area, index) => ({
    area,
    range: ranges[index],
    bounds: new THREE.Box3().setFromObject(area.group),
  }));
  const visibilityProbe = new THREE.Vector3();
  const setAreaVisibility = (progress: number, cameraPosition?: THREE.Vector3) => {
    areaRecords.forEach(({ area, range, bounds }) => {
      let visible = progress >= range.start && progress <= range.end;
      if (visible && cameraPosition) {
        visibilityProbe.copy(cameraPosition);
        // A final distance guard keeps a very large wing from being submitted
        // when the camera is at the far end of its shared corridor.
        visible = bounds.distanceToPoint(visibilityProbe) < 42;
      }
      area.group.visible = visible;
    });
  };

  report('Lighting the final details', 0.99);
  await nextFrame();

  const update = (
    dt: number,
    elapsed: number,
    progress: number,
    cameraPosition?: THREE.Vector3,
  ) => {
    setAreaVisibility(progress, cameraPosition);
    areaRecords.forEach(({ area }) => {
      if (area.group.visible) area.update?.(dt, elapsed, progress);
    });
  };
  mark('visibility setup');
  console.info('[ARIS] world build timing', JSON.stringify(timings));

  const dispose = () => {
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
    Object.values(textures).forEach((texture) => texture.dispose());
    logoTexture.dispose();
    boardTexture.dispose();
    aboutTexture.dispose();
    litigationBoard.texture.dispose();
    consultTexture.dispose();
    windowView.dispose();
    windowViewWarm.dispose();
    sky.dispose();
  };

  return {
    root,
    mascots,
    contactFolder: records.contactFolder,
    contactMascot: records.contactMascot,
    sky,
    update,
    dispose,
  };
}
