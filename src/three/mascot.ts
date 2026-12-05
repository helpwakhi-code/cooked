import * as THREE from 'three';
import type { Materials } from './materials';

export type MascotPose =
  | 'welcome'
  | 'typing'
  | 'typing-seated'
  | 'pointing'
  | 'pointing-left'
  | 'organising'
  | 'organising-seated'
  | 'reviewing'
  | 'carrying'
  | 'inspecting'
  | 'placing'
  | 'idle';

/** Compatibility anchor retained while the firm scenes remain unoccupied. */
export interface Mascot {
  group: THREE.Group;
  pose: MascotPose;
  setPose: (pose: MascotPose) => void;
  update: (dt: number, elapsed: number) => void;
  folderAnchor: THREE.Group;
  rightHand: THREE.Group;
  leftHand: THREE.Group;
  shadow: THREE.Mesh;
}

/** Keep existing scene builders intact without creating or animating people. */
export function createMascot(_materials: Materials, _options: { castShadow?: boolean } = {}): Mascot {
  const group = new THREE.Group();
  group.name = 'Unoccupied character anchor';
  group.visible = false;

  const folderAnchor = new THREE.Group();
  folderAnchor.name = 'Unoccupied folder anchor';
  const rightHand = new THREE.Group();
  rightHand.name = 'Unoccupied right hand anchor';
  const leftHand = new THREE.Group();
  leftHand.name = 'Unoccupied left hand anchor';
  group.add(folderAnchor, rightHand, leftHand);

  const shadow = new THREE.Mesh();
  shadow.name = 'Removed character shadow';
  shadow.visible = false;

  const mascot: Mascot = {
    group,
    pose: 'idle',
    setPose: (pose) => {
      mascot.pose = pose;
    },
    update: () => {},
    folderAnchor,
    rightHand,
    leftHand,
    shadow,
  };

  return mascot;
}
