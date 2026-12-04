import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Node shim for GLTFExporter Blob -> ArrayBuffer conversion when needed
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReaderShim {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (typeof this.onloadend === 'function') this.onloadend();
        if (typeof this.onload === 'function') this.onload({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (typeof this.onloadend === 'function') this.onloadend();
        if (typeof this.onload === 'function') this.onload({ target: this });
      });
    }
  };
}

function quatTrack(nodeName, times, eulerFrames) {
  const values = [];
  const euler = new THREE.Euler();
  const quat = new THREE.Quaternion();
  for (const [rx, ry, rz] of eulerFrames) {
    euler.set(rx, ry, rz, 'XYZ');
    quat.setFromEuler(euler);
    values.push(quat.x, quat.y, quat.z, quat.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function posTrack(nodeName, times, posFrames) {
  const values = [];
  for (const [x, y, z] of posFrames) values.push(x, y, z);
  return new THREE.VectorKeyframeTrack(`${nodeName}.position`, times, values);
}

function buildClips() {
  return [
    new THREE.AnimationClip('idle', 2.0, [
      posTrack('Hips', [0, 1.0, 2.0], [[0, 0.72, 0], [0, 0.75, 0], [0, 0.72, 0]]),
      quatTrack('ArmL', [0, 1.0, 2.0], [[0.06, 0, 0.14], [-0.04, 0, 0.18], [0.06, 0, 0.14]]),
      quatTrack('ArmR', [0, 1.0, 2.0], [[-0.06, 0, -0.14], [0.04, 0, -0.18], [-0.06, 0, -0.14]]),
      quatTrack('HeadGroup', [0, 1.0, 2.0], [[0, -0.05, 0], [0.03, 0.05, 0], [0, -0.05, 0]])
    ]),
    new THREE.AnimationClip('walk', 0.8, [
      posTrack('Hips', [0, 0.2, 0.4, 0.6, 0.8], [[0, 0.72, 0], [0, 0.77, 0], [0, 0.72, 0], [0, 0.77, 0], [0, 0.72, 0]]),
      quatTrack('LegL', [0, 0.2, 0.4, 0.6, 0.8], [[0.55, 0, 0], [0, 0, 0], [-0.55, 0, 0], [0, 0, 0], [0.55, 0, 0]]),
      quatTrack('LegR', [0, 0.2, 0.4, 0.6, 0.8], [[-0.55, 0, 0], [0, 0, 0], [0.55, 0, 0], [0, 0, 0], [-0.55, 0, 0]]),
      quatTrack('ArmL', [0, 0.2, 0.4, 0.6, 0.8], [[-0.45, 0, 0.14], [0, 0, 0.14], [0.45, 0, 0.14], [0, 0, 0.14], [-0.45, 0, 0.14]]),
      quatTrack('ArmR', [0, 0.2, 0.4, 0.6, 0.8], [[0.45, 0, -0.14], [0, 0, -0.14], [-0.45, 0, -0.14], [0, 0, -0.14], [0.45, 0, -0.14]])
    ]),
    new THREE.AnimationClip('turn', 0.8, [
      quatTrack('Hips', [0, 0.4, 0.8], [[0, 0, 0], [0, 0.45, 0], [0, 0, 0]]),
      quatTrack('HeadGroup', [0, 0.4, 0.8], [[0, 0, 0], [0, 0.35, 0], [0, 0, 0]])
    ]),
    new THREE.AnimationClip('greet', 1.4, [
      quatTrack('ArmR', [0, 0.35, 0.7, 1.05, 1.4], [[0, 0, -0.15], [-0.2, 0, -2.35], [-0.2, 0, -1.85], [-0.2, 0, -2.35], [0, 0, -0.15]]),
      quatTrack('HeadGroup', [0, 0.7, 1.4], [[0, 0, 0], [-0.08, 0.12, 0.1], [0, 0, 0]])
    ]),
    new THREE.AnimationClip('point', 1.2, [
      quatTrack('ArmR', [0, 0.4, 0.9, 1.2], [[0, 0, -0.15], [-1.35, -0.25, -0.45], [-1.35, -0.25, -0.45], [0, 0, -0.15]]),
      quatTrack('HeadGroup', [0, 0.4, 0.9, 1.2], [[0, 0, 0], [0.06, -0.25, 0], [0.06, -0.25, 0], [0, 0, 0]])
    ]),
    new THREE.AnimationClip('talk', 1.2, [
      quatTrack('ArmL', [0, 0.3, 0.6, 0.9, 1.2], [[-0.4, 0, 0.25], [-0.65, 0, 0.35], [-0.35, 0, 0.2], [-0.6, 0, 0.3], [-0.4, 0, 0.25]]),
      quatTrack('ArmR', [0, 0.3, 0.6, 0.9, 1.2], [[-0.35, 0, -0.22], [-0.55, 0, -0.32], [-0.65, 0, -0.28], [-0.4, 0, -0.2], [-0.35, 0, -0.22]]),
      quatTrack('HeadGroup', [0, 0.3, 0.6, 0.9, 1.2], [[0, 0, 0], [0.08, 0.08, 0], [-0.04, -0.06, 0], [0.06, 0.05, 0], [0, 0, 0]])
    ]),
    new THREE.AnimationClip('think', 1.6, [
      quatTrack('ArmR', [0, 0.4, 1.2, 1.6], [[0, 0, -0.15], [-1.55, 0.55, 0.4], [-1.55, 0.55, 0.4], [0, 0, -0.15]]),
      quatTrack('HeadGroup', [0, 0.4, 1.2, 1.6], [[0, 0, 0], [0.1, 0.15, -0.12], [0.1, 0.15, -0.12], [0, 0, 0]])
    ]),
    new THREE.AnimationClip('celebrate', 1.2, [
      posTrack('Hips', [0, 0.3, 0.6, 0.9, 1.2], [[0, 0.72, 0], [0, 0.94, 0], [0, 0.72, 0], [0, 0.9, 0], [0, 0.72, 0]]),
      quatTrack('ArmL', [0, 0.3, 0.6, 0.9, 1.2], [[0, 0, 0.15], [0, 0, 2.55], [0, 0, 2.1], [0, 0, 2.55], [0, 0, 0.15]]),
      quatTrack('ArmR', [0, 0.3, 0.6, 0.9, 1.2], [[0, 0, -0.15], [0, 0, -2.55], [0, 0, -2.1], [0, 0, -2.55], [0, 0, -0.15]])
    ]),
    new THREE.AnimationClip('rest', 2.4, [
      posTrack('Hips', [0, 1.2, 2.4], [[0, 0.68, 0], [0, 0.7, 0], [0, 0.68, 0]]),
      quatTrack('ArmL', [0, 1.2, 2.4], [[0.12, 0, 0.1], [0.08, 0, 0.12], [0.12, 0, 0.1]]),
      quatTrack('ArmR', [0, 1.2, 2.4], [[0.12, 0, -0.1], [0.08, 0, -0.12], [0.12, 0, -0.1]]),
      quatTrack('HeadGroup', [0, 1.2, 2.4], [[0.08, 0, 0], [0.12, 0, 0], [0.08, 0, 0]])
    ])
  ];
}

function buildGuideCharacter(variant = 'ava') {
  const isAva = variant === 'ava';
  const root = new THREE.Group();
  root.name = isAva ? 'AvaGuide' : 'AlexGuide';

  // Materials matching Module 2 specifications
  const skinMat = new THREE.MeshStandardMaterial({ color: isAva ? 0xf2c2a2 : 0xe5b391, roughness: 0.65 });
  const hoodieWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, roughness: 0.55 });
  const hoodieVioletMat = new THREE.MeshStandardMaterial({ color: 0x8b72f8, roughness: 0.45 });
  const headphoneMat = new THREE.MeshStandardMaterial({ color: 0x6d3df2, roughness: 0.35, metalness: 0.18 });
  const glassesMat = new THREE.MeshStandardMaterial({ color: 0x242731, roughness: 0.3, metalness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: isAva ? 0x5c3a21 : 0x1e1c24, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x242731, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x53d6c5, roughness: 0.5 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.2 });

  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.72, 0);
  root.add(hips);

  // Torso (White & Violet Hoodie)
  const torso = new THREE.Group();
  torso.name = 'Torso';
  hips.add(torso);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(isAva ? 0.2 : 0.23, isAva ? 0.22 : 0.22, 0.52, 16),
    hoodieWhiteMat
  );
  chest.position.set(0, 0.28, 0);
  torso.add(chest);

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), hoodieVioletMat);
  pocket.position.set(0, 0.14, 0.18);
  torso.add(pocket);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 20), hoodieVioletMat);
  hoodCollar.rotation.x = Math.PI / 2;
  hoodCollar.position.set(0, 0.54, -0.02);
  torso.add(hoodCollar);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.name = 'HeadGroup';
  headGroup.position.set(0, 0.62, 0);
  torso.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), skinMat);
  head.position.set(0, 0.18, 0);
  headGroup.add(head);

  // Eyes
  for (const sx of [-0.075, 0.075]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), eyeMat);
    eye.position.set(sx, 0.2, 0.195);
    headGroup.add(eye);
  }

  // Hair (Ava = brown bob & bangs; Alex = dark styled crown)
  if (isAva) {
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.238, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    hairTop.position.set(0, 0.195, -0.015);
    headGroup.add(hairTop);

    for (const sx of [-0.18, 0.18]) {
      const bob = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), hairMat);
      bob.position.set(sx, 0.07, -0.04);
      headGroup.add(bob);
    }
    const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.14), hairMat);
    backHair.position.set(0, 0.08, -0.16);
    headGroup.add(backHair);
  } else {
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    hairCrown.position.set(0, 0.2, -0.01);
    headGroup.add(hairCrown);
    const frontWave = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.16), hairMat);
    frontWave.position.set(0, 0.37, 0.09);
    frontWave.rotation.x = -0.25;
    headGroup.add(frontWave);
  }

  // Glasses (Ava = Round rims; Alex = Rectangular frames)
  if (isAva) {
    for (const sx of [-0.075, 0.075]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 8, 20), glassesMat);
      rim.position.set(sx, 0.2, 0.215);
      headGroup.add(rim);
    }
  } else {
    for (const sx of [-0.078, 0.078]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.062, 0.014), glassesMat);
      frame.position.set(sx, 0.2, 0.218);
      headGroup.add(frame);
    }
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.014), glassesMat);
  bridge.position.set(0, 0.205, 0.218);
  headGroup.add(bridge);

  // Purple Over-Ear Headphones
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.024, 10, 24, Math.PI), headphoneMat);
  headband.position.set(0, 0.21, 0);
  headGroup.add(headband);
  for (const sx of [-0.24, 0.24]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.048, 16), headphoneMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx, 0.18, 0);
    headGroup.add(cup);
  }

  // Arms
  function makeArm(name, side) {
    const arm = new THREE.Group();
    arm.name = name;
    arm.position.set(side * 0.25, 0.48, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.26, 6, 10), hoodieVioletMat);
    upper.position.set(0, -0.15, 0);
    arm.add(upper);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), skinMat);
    hand.position.set(0, -0.34, 0);
    arm.add(hand);
    return arm;
  }
  torso.add(makeArm('ArmL', -1));
  torso.add(makeArm('ArmR', 1));

  // Legs
  function makeLeg(name, side) {
    const leg = new THREE.Group();
    leg.name = name;
    leg.position.set(side * 0.1, 0, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.4, 6, 10), pantsMat);
    thigh.position.set(0, -0.32, 0);
    leg.add(thigh);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.22), shoeMat);
    shoe.position.set(0, -0.62, 0.04);
    leg.add(shoe);
    return leg;
  }
  hips.add(makeLeg('LegL', -1));
  hips.add(makeLeg('LegR', 1));

  return { root, animations: buildClips() };
}

async function exportGlb(variant, outPath) {
  const exporter = new GLTFExporter();
  const { root, animations } = buildGuideCharacter(variant);
  const buffer = await exporter.parseAsync(root, { binary: true, animations });
  writeFileSync(outPath, Buffer.from(buffer));
  return Buffer.from(buffer).length;
}

const isCli = process.argv[1] && process.argv[1].endsWith('generate-guides-glb.mjs');
if (isCli) {
  const dir = resolve('assets/models');
  mkdirSync(dir, { recursive: true });
  const avaBytes = await exportGlb('ava', resolve(dir, 'ava.glb'));
  const alexBytes = await exportGlb('alex', resolve(dir, 'alex.glb'));
  console.log(`Generated assets/models/ava.glb (${avaBytes} bytes) & alex.glb (${alexBytes} bytes) with 9 embedded animations.`);
}
