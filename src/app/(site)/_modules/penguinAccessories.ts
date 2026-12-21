import * as T from "three";

// Small props are modelled in head space, so they follow every tilt and turn.
export function accessories(head: T.Group) {
  const glasses = new T.Group(),
    cap = new T.Group();
  head.add(glasses, cap);
  const frame = new T.MeshStandardMaterial({
    color: 0x473553,
    metalness: 0.38,
    roughness: 0.3,
  });
  const brass = new T.MeshStandardMaterial({
    color: 0xffc96a,
    metalness: 0.35,
    roughness: 0.3,
  });
  const felt = new T.MeshStandardMaterial({ color: 0x343054, roughness: 0.8 });
  for (const side of [-1, 1]) {
    const rim = new T.Mesh(new T.TorusGeometry(0.261, 0.019, 12, 64), frame);
    rim.position.set(0.421 * side, -0.084, 1.105);
    rim.rotation.y = side * 0.23;
    glasses.add(rim);
  }
  const bridge = new T.Mesh(
    new T.TorusGeometry(0.168, 0.018, 10, 32, Math.PI),
    brass,
  );
  bridge.scale.y = 0.43;
  bridge.position.set(0, -0.083, 1.164);
  glasses.add(bridge);
  const crown = new T.Mesh(new T.CylinderGeometry(0.48, 0.51, 0.26, 48), felt);
  const board = new T.Mesh(new T.BoxGeometry(1.08, 0.075, 1.08), felt);
  board.rotation.y = Math.PI / 4;
  board.position.y = 0.15;
  const cord = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(0, 0.2, 0),
        new T.Vector3(0.51, 0.2, 0.19),
        new T.Vector3(0.68, 0.13, 0.2),
        new T.Vector3(0.71, -0.2, 0.22),
      ]),
      32,
      0.019,
      8,
      false,
    ),
    brass,
  );
  const tassel = new T.Mesh(
    new T.CylinderGeometry(0.035, 0.075, 0.2, 16),
    brass,
  );
  tassel.position.set(0.71, -0.28, 0.22);
  cap.add(crown, board, cord, tassel);
  cap.rotation.set(0.13, -0.2, -0.14);
  cap.position.set(-0.03, 1.16, 0);
  cap.visible = glasses.visible = false;
  const bug = new T.Group();
  head.add(bug);
  const dark = new T.MeshStandardMaterial({ color: 0x201a34 });
  const shell = new T.MeshStandardMaterial({
    color: 0xff414f,
    roughness: 0.28,
  });
  function bead(
    material: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
  ) {
    const mesh = new T.Mesh(new T.SphereGeometry(r, 18, 14), material);
    mesh.position.set(x, y, z);
    bug.add(mesh);
    return mesh;
  }
  bead(shell, 0, 0, 0, 0.112).scale.y = 0.84;
  bead(dark, -0.091, -0.018, 0.039, 0.065);
  for (const side of [-1, 1]) {
    bead(dark, side * 0.039, 0.036, 0.091, 0.019);
    bead(dark, side * 0.054, 0.076, 0.012, 0.017);
    bead(dark, -0.14, 0.045, side * 0.043 + 0.038, 0.013);
  }
  bug.visible = false;
  return { glasses, cap, bug };
}

export function happyLid(eye: T.Group) {
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-0.135, -0.02, 0),
    new T.Vector3(0, 0.063, 0.025),
    new T.Vector3(0.135, -0.02, 0),
  ]);
  const lid = new T.Mesh(
    new T.TubeGeometry(curve, 20, 0.024, 10, false),
    new T.MeshStandardMaterial({ color: 0x251831 }),
  );
  lid.position.copy(eye.position);
  lid.position.z += 0.086;
  lid.rotation.copy(eye.rotation);
  lid.visible = false;
  return lid;
}

// Pocket-sized enamel rocket that sits on the presenting flipper.
export function createRocket() {
  const rocket = new T.Group();
  function part(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(
      new T.SphereGeometry(1, 24, 16),
      new T.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.15 }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    rocket.add(mesh);
    return mesh;
  }
  part(0xfff3e7, 0, 0, 0, 0.193, 0.37, 0.193);
  part(0xfb5866, 0, 0.194, 0, 0.162, 0.201, 0.162);
  for (const side of [-1, 1])
    part(0xff5b64, side * 0.16, -0.2, 0, 0.071, 0.17, 0.065).rotation.z =
      side * 0.42;
  part(0x6350ba, 0, 0.015, 0.17, 0.106, 0.106, 0.045);
  part(0x61dcea, 0, 0.015, 0.201, 0.078, 0.078, 0.03);
  part(0xffffff, -0.021, 0.04, 0.23, 0.018, 0.018, 0.009);
  const flame = part(0xffab29, 0, -0.42, 0, 0.082, 0.17, 0.083);
  flame.material.emissive.setHex(0xff6000);
  return { rocket, flame };
}

// The flash shares the wing's position but always faces the camera.
export function highFiveFlash(scene: T.Scene) {
  const burst = new T.Group();
  const material = new T.MeshBasicMaterial({
    color: 0xffac32,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const ray = new T.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    const mesh = new T.Mesh(ray, material);
    mesh.position.set(0.46 * Math.cos(a), 0.46 * Math.sin(a), 0);
    mesh.scale.set(i % 2 ? 0.092 : 0.135, 0.024, 0.022);
    mesh.rotation.z = a;
    mesh.renderOrder = 10;
    burst.add(mesh);
  }
  scene.add(burst);
  return {
    update(wing: T.Group, age: number) {
      const pulse = T.MathUtils.smoothstep(age, 0.22, 0.71);
      burst.visible = pulse > 0 && pulse < 1;
      if (!burst.visible) return;
      wing.localToWorld(burst.position.set(0, -0.72, 0));
      burst.scale.setScalar(0.57 + 0.88 * pulse);
      material.opacity = 1 - pulse;
    },
    dispose() {
      ray.dispose();
      material.dispose();
    },
  };
}

// Hand-held keepsakes. The same heart silhouette doubles as the wax seal.
export function keepsakes(torso: T.Group) {
  const shape = new T.Shape();
  shape.moveTo(0, -0.4);
  shape.bezierCurveTo(-0.84, 0.13, -0.29, 0.64, 0, 0.29);
  shape.bezierCurveTo(0.29, 0.64, 0.84, 0.13, 0, -0.4);
  const heart = new T.Mesh(
    new T.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelThickness: 0.085,
      bevelSize: 0.054,
      bevelSegments: 6,
      curveSegments: 22,
    }),
    new T.MeshStandardMaterial({ color: 0xf4466f, roughness: 0.31 }),
  );
  const letter = new T.Group();
  const paper = new T.Mesh(
    new T.BoxGeometry(1.13, 0.71, 0.095),
    new T.MeshStandardMaterial({ color: 0xffeed9 }),
  );
  const fold = new T.Shape();
  fold.moveTo(-0.56, 0.35);
  fold.lineTo(0, -0.073);
  fold.lineTo(0.56, 0.35);
  fold.closePath();
  const flap = new T.Mesh(
    new T.ExtrudeGeometry(fold, { depth: 0.02, bevelEnabled: false }),
    new T.MeshStandardMaterial({ color: 0xc6b6ff }),
  );
  // Hinge the flap at its top edge, carrying the seal as it opens.
  const hinge = new T.Group();
  hinge.position.set(0, 0.35, 0.055);
  flap.position.set(0, -0.35, 0);
  flap.material.side = T.DoubleSide;
  const seal = heart.clone();
  seal.scale.setScalar(0.245);
  seal.position.set(0, -0.395, 0.053);
  hinge.add(flap, seal);
  const note = new T.Group();
  const sheet = new T.Mesh(
    new T.BoxGeometry(0.91, 0.53, 0.012),
    new T.MeshStandardMaterial({ color: 0xfffefe }),
  );
  note.add(sheet);
  for (let i = 0; i < 2; i++) {
    const line = new T.Mesh(
      new T.BoxGeometry(0.59 - 0.18 * i, 0.036, 0.01),
      new T.MeshStandardMaterial({ color: 0x6755b6 }),
    );
    line.position.set(-0.09 * i, 0.16 - i * 0.116, 0.014);
    note.add(line);
  }
  letter.add(paper, hinge, note);
  heart.userData.action = letter.userData.action = true;
  torso.add(heart, letter);
  return { heart, letter, hinge, note };
}
