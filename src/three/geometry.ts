import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface MeshOptions {
  castShadow?: boolean;
  receiveShadow?: boolean;
  name?: string;
  noMerge?: boolean;
}

export function applyShadow(mesh: THREE.Mesh, options: MeshOptions = {}) {
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  if (options.name) mesh.name = options.name;
  if (options.noMerge) mesh.userData.noMerge = true;
  return mesh;
}

export function box(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material | THREE.Material[],
  options: MeshOptions = {},
) {
  return applyShadow(new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material), options);
}

export function roundedBox(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material | THREE.Material[],
  radius = 0.03,
  segments = 3,
  options: MeshOptions = {},
) {
  return applyShadow(
    new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, segments, radius), material),
    options,
  );
}

export function cylinder(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  material: THREE.Material,
  radialSegments = 16,
  options: MeshOptions = {},
) {
  return applyShadow(
    new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, radialSegments), material),
    options,
  );
}

export function plane(
  width: number,
  height: number,
  material: THREE.Material,
  rotationX = 0,
  rotationY = 0,
  rotationZ = 0,
  options: MeshOptions = {},
) {
  const mesh = applyShadow(new THREE.Mesh(new THREE.PlaneGeometry(width, height), material), {
    castShadow: false,
    ...options,
  });
  mesh.rotation.set(rotationX, rotationY, rotationZ);
  return mesh;
}

export function place<T extends THREE.Object3D>(
  object: T,
  x: number,
  y: number,
  z: number,
  rotationY = 0,
) {
  object.position.set(x, y, z);
  if (rotationY) object.rotation.y = rotationY;
  return object;
}

export function groupWith(...objects: THREE.Object3D[]) {
  const group = new THREE.Group();
  objects.forEach((object) => group.add(object));
  return group;
}

export function addBaseboard(
  parent: THREE.Object3D,
  width: number,
  material: THREE.Material,
  x: number,
  z: number,
  rotationY = 0,
) {
  const base = box(width, 0.09, 0.025, material, {
    castShadow: false,
    receiveShadow: true,
  });
  base.position.set(x, 0.045, z);
  base.rotation.y = rotationY;
  parent.add(base);
  return base;
}

export interface BakeStats {
  merged: number;
  before: number;
  after: number;
}

/**
 * Merge static meshes by material to cut draw calls. Animated groups are excluded.
 * Transparent materials stay separate so sorting remains predictable.
 */
export function bakeStatic(root: THREE.Object3D): BakeStats {
  root.updateMatrixWorld(true);
  const groups = new Map<
    string,
    {
      material: THREE.Material;
      castShadow: boolean;
      receiveShadow: boolean;
      geometries: THREE.BufferGeometry[];
      meshes: THREE.Mesh[];
    }
  >();
  let before = 0;

  const meshes: THREE.Mesh[] = [];
  root.traverse((object) => {
    if (object instanceof THREE.InstancedMesh) return;
    if (object instanceof THREE.Mesh) {
      if (object.userData.noMerge) return;
      if (object.userData.dynamic) return;
      let ancestor: THREE.Object3D | null = object.parent;
      while (ancestor) {
        if (ancestor.userData.dynamic) return;
        ancestor = ancestor.parent;
      }
      meshes.push(object);
      before += 1;
    }
  });

  for (const mesh of meshes) {
    if (Array.isArray(mesh.material)) continue;
    const material = mesh.material as THREE.Material;
    if (material.transparent) continue;
    if ((material as THREE.MeshStandardMaterial).alphaTest && (material as THREE.MeshStandardMaterial).alphaTest > 0) {
      continue;
    }
    const attributes = Object.keys(mesh.geometry.attributes).sort().join(',');
    const key = [
      material.uuid,
      attributes,
      mesh.castShadow ? 'c' : '',
      mesh.receiveShadow ? 'r' : '',
      mesh.geometry.index ? 'i' : 'n',
    ].join('|');
    let entry = groups.get(key);
    if (!entry) {
      entry = {
        material,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        geometries: [],
        meshes: [],
      };
      groups.set(key, entry);
    }
    const geometry = mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrixWorld);
    entry.geometries.push(geometry);
    entry.meshes.push(mesh);
  }

  let merged = 0;
  const sceneRoot = root instanceof THREE.Scene ? root : root;
  sceneRoot.updateMatrixWorld(true);

  for (const entry of groups.values()) {
    if (entry.geometries.length < 2) {
      entry.geometries.forEach((geometry) => geometry.dispose());
      continue;
    }
    const geometry = mergeGeometries(entry.geometries, false);
    entry.geometries.forEach((g) => g.dispose());
    if (!geometry) continue;
    const mesh = new THREE.Mesh(geometry, entry.material);
    mesh.castShadow = entry.castShadow;
    mesh.receiveShadow = entry.receiveShadow;
    mesh.matrixAutoUpdate = false;
    // Geometry is already in world space.
    if (root instanceof THREE.Scene) {
      root.add(mesh);
    } else {
      const inverse = new THREE.Matrix4().copy(root.matrixWorld).invert();
      mesh.applyMatrix4(inverse);
      root.add(mesh);
    }
    mesh.updateMatrix();
    merged += 1;
    entry.meshes.forEach((original) => {
      original.removeFromParent();
      original.geometry.dispose();
    });
  }

  return { merged, before, after: before - merged * 0 };
}

export function makeInstancedBoxes(
  material: THREE.Material,
  transforms: { position: [number, number, number]; scale: [number, number, number]; rotationY?: number; color?: THREE.ColorRepresentation }[],
) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  transforms.forEach((transform, index) => {
    position.set(...transform.position);
    quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), transform.rotationY ?? 0);
    scale.set(...transform.scale);
    matrix.compose(position, quaternion, scale);
    mesh.setMatrixAt(index, matrix);
    if (transform.color !== undefined) mesh.setColorAt(index, new THREE.Color(transform.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}
