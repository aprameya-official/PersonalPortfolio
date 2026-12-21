import * as T from "three";

// Build each keepsake on its first visit. All parts share the scene's lights,
// touch picking and disposal, with no extra image requests or render loop.
function prop(torso: T.Group) {
  const group = new T.Group();
  group.userData.action = true;
  torso.add(group);
  return group;
}

function part(
  parent: T.Group,
  geometry: T.BufferGeometry,
  color: number,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.12 }),
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function disc(
  parent: T.Group,
  color: number,
  radius: number,
  x: number,
  y: number,
  z: number,
  depth = 0.04,
) {
  const coin = part(
    parent,
    new T.CylinderGeometry(radius, radius, depth, 36),
    color,
    x,
    y,
    z,
  );
  coin.rotation.x = Math.PI / 2;
  return coin;
}

const gold = 0xffb638,
  cream = 0xffefc7,
  ink = 0x1d2146,
  coral = 0xee395c;

function medal(torso: T.Group) {
  const group = prop(torso);
  for (const side of [-1, 1]) {
    const tail = part(
      group,
      new T.BoxGeometry(0.19, 0.37, 0.045),
      coral,
      side * 0.17,
      -0.32,
      -0.06,
    );
    tail.rotation.z = side * 0.4;
  }
  disc(group, gold, 0.397, 0, 0, 0, 0.12);
  disc(group, 0x4931ae, 0.336, 0, 0, 0.053);
  part(group, new T.TorusGeometry(0.356, 0.035, 8, 40), gold, 0, 0, 0.066);
  // Enamel Git branch and three polished nodes.
  const branch = new T.CatmullRomCurve3([
    new T.Vector3(-0.106, -0.17, 0.09),
    new T.Vector3(-0.106, -0.07, 0.09),
    new T.Vector3(0.104, 0.045, 0.09),
    new T.Vector3(0.104, 0.16, 0.09),
  ]);
  part(group, new T.TubeGeometry(branch, 16, 0.028, 8, false), cream);
  part(
    group,
    new T.CylinderGeometry(0.027, 0.027, 0.31, 10),
    cream,
    -0.106,
    0,
    0.09,
  );
  for (const [x, y] of [
    [-0.106, -0.17],
    [-0.106, 0.16],
    [0.104, 0.16],
  ]) {
    disc(group, cream, 0.072, x, y, 0.109);
    disc(group, ink, 0.033, x, y, 0.133, 0.015);
  }
  return group;
}

function loupe(torso: T.Group) {
  const group = prop(torso);
  const handle = part(
    group,
    new T.CylinderGeometry(0.068, 0.088, 0.5, 18),
    0x5a3cc5,
    0.44,
    -0.44,
  );
  handle.rotation.z = Math.PI / 4;
  const collar = part(
    group,
    new T.CylinderGeometry(0.079, 0.079, 0.121, 16),
    gold,
    0.297,
    -0.297,
  );
  collar.rotation.z = handle.rotation.z;
  part(group, new T.TorusGeometry(0.362, 0.051, 12, 40), gold);
  part(group, new T.TorusGeometry(0.315, 0.018, 8, 40), ink);
  const glass = disc(group, 0x61eaff, 0.32, 0, 0, 0, 0.01);
  Object.assign(glass.material, {
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const glint = part(
    group,
    new T.TorusGeometry(0.253, 0.018, 8, 14, 0.86),
    0xffffff,
    0,
    0,
    0.024,
  );
  glint.rotation.z = 1.8;
  return group;
}

function player(torso: T.Group) {
  const group = prop(torso);
  const body = new T.Shape();
  body.moveTo(-0.49, -0.28);
  body.lineTo(0.49, -0.28);
  body.quadraticCurveTo(0.61, -0.28, 0.61, -0.16);
  body.lineTo(0.61, 0.16);
  body.quadraticCurveTo(0.61, 0.28, 0.49, 0.28);
  body.lineTo(-0.49, 0.28);
  body.quadraticCurveTo(-0.61, 0.28, -0.61, 0.16);
  body.lineTo(-0.61, -0.16);
  body.quadraticCurveTo(-0.61, -0.28, -0.49, -0.28);
  part(
    group,
    new T.ExtrudeGeometry(body, {
      depth: 0.14,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 3,
    }),
    0x32d3c5,
  );
  disc(group, ink, 0.251, -0.287, 0, 0.194);
  part(
    group,
    new T.TorusGeometry(0.201, 0.012, 6, 30),
    0x666395,
    -0.287,
    0,
    0.218,
  );
  disc(group, coral, 0.107, -0.287, 0, 0.22);
  disc(group, cream, 0.032, -0.287, 0, 0.253);
  part(group, new T.BoxGeometry(0.49, 0.232, 0.045), ink, 0.267, 0.058, 0.197);
  const bars = Array.from({ length: 6 }, (_, i) =>
    part(
      group,
      new T.BoxGeometry(0.046, 0.159, 0.02),
      i < 4 ? 0x51ffcf : gold,
      0.086 + 0.073 * i,
      0.056,
      0.227,
    ),
  );
  for (let i = 0; i < 3; i++)
    disc(
      group,
      [coral, cream, gold][i],
      0.049,
      0.128 + 0.14 * i,
      -0.157,
      0.206,
    );
  return { group, bars };
}

function diploma(torso: T.Group) {
  const group = prop(torso);
  const roll = part(
    group,
    new T.CylinderGeometry(0.166, 0.166, 1.42, 24),
    cream,
  );
  roll.rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    part(
      group,
      new T.TorusGeometry(0.164, 0.019, 8, 24),
      gold,
      side * 0.608,
    ).rotation.y = Math.PI / 2;
    const tail = part(
      group,
      new T.BoxGeometry(0.122, 0.32, 0.035),
      coral,
      side * 0.107,
      -0.18,
      0.145,
    );
    tail.rotation.z = side * 0.36;
  }
  part(group, new T.CylinderGeometry(0.18, 0.18, 0.193, 24), coral).rotation.z =
    Math.PI / 2;
  disc(group, gold, 0.136, 0, -0.018, 0.18);
  disc(group, coral, 0.092, 0, -0.018, 0.205);
  return group;
}

export function sectionProps(torso: T.Group, head: T.Group) {
  const eye = new T.Vector3();
  let badge: T.Group | undefined,
    lens: T.Group | undefined,
    scroll: T.Group | undefined;
  let stereo: ReturnType<typeof player> | undefined;
  let current: T.Group | undefined;
  return (
    section: string,
    time: number,
    flourish: number,
    beat: number,
    inspect: number,
  ) => {
    if (current) current.visible = false;
    current = undefined;
    switch (section) {
      case "hacktoberfest":
        current = badge ??= medal(torso);
        current.position.set(0.13, 0.96 + 0.1 * flourish, 1.19);
        current.rotation.set(
          0,
          0.45 * flourish * Math.sin(time * 9),
          -0.12 + 0.036 * Math.sin(time * 3),
        );
        break;
      case "skills":
        current = lens ??= loupe(torso);
        // Follow the right eye even during a head tilt. Turn the handle
        // into the raised paw as the lens moves from chest to face.
        eye
          .set(0.421, -0.084, 1.41)
          .applyQuaternion(head.quaternion)
          .add(head.position);
        current.position.set(0, 0.95, 1.28).lerp(eye, inspect);
        current.rotation.z = 1.13 - 1.16 * inspect;
        break;
      case "my-fun-facts":
        stereo ??= player(torso);
        current = stereo.group;
        current.position.set(0, 0.85 + 0.07 * Math.abs(beat), 1.11);
        current.rotation.z = 0.09 * beat;
        stereo.bars.forEach((bar, i) => {
          bar.scale.y = 0.63 + 0.36 * Math.sin(time * 9 + i * 1.4);
          bar.position.y = 0.079 * bar.scale.y - 0.021;
        });
        break;
      case "education":
        current = scroll ??= diploma(torso);
        current.position.set(0, 0.965 + 0.16 * flourish, 1.2);
        current.rotation.z = 0.08 - 0.17 * flourish;
        break;
    }
    if (current) current.visible = true;
  };
}
