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

// Central pull-request mark from the official 2020 mini logo.
// https://github.com/Hacktoberfest/hacktoberfest-2020/blob/master/app/assets/images/hacktoberfest-mini-logo.svg
function medal(torso: T.Group) {
  const group = prop(torso);
  for (const side of [-1, 1]) {
    const ribbon = part(
      group,
      new T.BoxGeometry(0.15, 0.9, 0.037),
      0xbb315b,
      side * 0.375,
      1.32,
      1.02,
    );
    ribbon.rotation.order = "ZXY";
    ribbon.rotation.z = -side * 0.99;
    ribbon.rotation.x = -0.36;
    const stripe = part(group, new T.BoxGeometry(0.029, 0.9, 0.04), gold);
    stripe.rotation.copy(ribbon.rotation);
    stripe.position.copy(ribbon.position);
    stripe.position.z += 0.009;
  }
  const pendant = new T.Group();
  group.add(pendant);
  pendant.position.set(0, 0.85, 1.17);
  part(pendant, new T.TorusGeometry(0.089, 0.027, 8, 22), gold, 0, 0.407);
  disc(pendant, gold, 0.39, 0, 0, 0, 0.12);
  part(pendant, new T.TorusGeometry(0.346, 0.033, 8, 40), gold, 0, 0, 0.069);
  const face = disc(pendant, 0xffffff, 0.318, 0, 0, 0.062);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#072540";
  ctx.fillRect(0, 0, 192, 192);
  ctx.translate(96, 96);
  ctx.scale(2.38, 2.38);
  ctx.translate(-101, -79);
  ctx.fillStyle = "#ff8ae2";
  ctx.fill(
    new Path2D(
      "M106.948 74.0775V66.4347H109.863C112.514 66.4347 114.676 68.6265 114.676 71.3306L114.69 92.2094C111.775 93.2768 109.668 96.0948 109.668 99.4252C109.668 101.517 110.491 103.41 111.83 104.791C113.198 106.214 115.109 107.096 117.215 107.096C121.372 107.096 124.748 103.638 124.748 99.4109C124.748 96.2371 122.851 93.5188 120.159 92.3517L120.145 71.3306C120.145 68.5269 119.015 65.8797 117.131 63.9298C115.192 61.9516 112.612 60.8699 109.877 60.8699H106.962V53.2272L96.7363 63.6594L106.948 74.0775ZM117.201 95.9098C118.164 95.9098 119.029 96.3083 119.656 96.963C120.27 97.5892 120.633 98.4574 120.647 99.4109C120.647 100.35 120.298 101.233 119.643 101.887C118.987 102.556 118.136 102.912 117.215 102.912C115.318 102.912 113.769 101.347 113.769 99.4109C113.769 97.4753 115.304 95.9098 117.201 95.9098ZM95.0902 99.4252C95.0902 96.2514 93.193 93.533 90.5006 92.366L90.4866 70.7187C93.179 69.5516 95.0623 66.8191 95.0623 63.6453C95.0623 59.404 91.6724 55.9598 87.5292 55.9598C83.372 55.9741 79.9961 59.4183 79.9961 63.6595C79.9961 65.6805 80.7634 67.5876 82.1444 69.0393C82.1584 69.0535 82.1863 69.082 82.2002 69.0962C83.0093 69.9217 83.9719 70.5052 85.0182 70.8752L85.0321 92.2236C82.1165 93.2911 80.01 96.1091 80.01 99.4394C80.01 101.532 80.8331 103.424 82.1723 104.819C83.5394 106.242 85.4506 107.125 87.5571 107.125C91.7142 107.111 95.0902 103.666 95.0902 99.4252ZM87.5292 67.1606C86.6085 67.1606 85.7436 66.7906 85.1019 66.1359C84.4602 65.4812 84.0835 64.5988 84.0835 63.6595C84.0835 61.7239 85.618 60.1441 87.5152 60.1441C88.4778 60.1441 89.3427 60.5426 89.9705 61.1973C90.5843 61.8235 90.9609 62.6917 90.9609 63.6453C90.9749 65.5951 89.4264 67.1606 87.5292 67.1606ZM87.5571 102.941C85.6599 102.941 84.1114 101.361 84.1114 99.4394C84.1114 98.5001 84.4602 97.6177 85.1158 96.963C85.7715 96.3083 86.6224 95.9383 87.5431 95.9383C88.5057 95.9383 89.3706 96.3368 89.9984 96.9915C90.6122 97.6177 90.9888 98.4858 90.9888 99.4394C90.9888 101.361 89.4543 102.941 87.5571 102.941Z",
    ),
  );
  const logo = new T.CanvasTexture(canvas);
  logo.colorSpace = T.SRGBColorSpace;
  // The front cap maps its U axis to minus Y after tilting the cylinder.
  face.rotation.order = "ZXY";
  face.rotation.z = Math.PI / 2;
  face.material.map = logo;
  face.material.addEventListener("dispose", () => logo.dispose());
  return { group, pendant };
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

function turntables(torso: T.Group) {
  const group = prop(torso);
  // Local XY is the sloping face of the deck. Both platters turn about
  // their own spindle, independent of the body and the mixer.
  const body = new T.Shape();
  body.moveTo(-0.93, -0.43);
  body.lineTo(0.93, -0.43);
  body.quadraticCurveTo(1.06, -0.43, 1.06, -0.3);
  body.lineTo(1.06, 0.3);
  body.quadraticCurveTo(1.06, 0.43, 0.93, 0.43);
  body.lineTo(-0.93, 0.43);
  body.quadraticCurveTo(-1.06, 0.43, -1.06, 0.3);
  body.lineTo(-1.06, -0.3);
  body.quadraticCurveTo(-1.06, -0.43, -0.93, -0.43);
  part(
    group,
    new T.ExtrudeGeometry(body, {
      depth: 0.115,
      bevelThickness: 0.049,
      bevelSize: 0.044,
      bevelSegments: 3,
    }),
    0x6256bd,
  );
  const vinyl = [-1, 1].map((side) => {
    const color = side < 0 ? 0x58ffe0 : 0xff7898;
    const record = new T.Group();
    group.add(record);
    record.position.set(side * 0.61, 0, 0.2);
    disc(record, 0x121325, 0.389, 0, 0, 0, 0.075);
    part(
      record,
      new T.TorusGeometry(0.375, 0.016, 6, 40),
      0xe6dcff,
      0,
      0,
      0.039,
    );
    for (const radius of [0.217, 0.297]) {
      part(
        record,
        new T.TorusGeometry(radius, 0.008, 6, 28),
        0x424374,
        0,
        0,
        0.04,
      );
    }
    const reflection = part(
      record,
      new T.RingGeometry(0.164, 0.355, 8, 1, 0, 0.44),
      0x60648c,
      0,
      0,
      0.047,
    );
    reflection.rotation.z = side;
    disc(record, color, 0.146, 0, 0, 0.047, 0.02);
    disc(record, ink, 0.037, 0, 0, 0.068);
    disc(record, 0xffffff, 0.024, 0.078, 0.046, 0.068, 0.01);
    return record;
  });
  part(group, new T.BoxGeometry(0.385, 0.68, 0.041), ink, 0, 0, 0.173);
  const bars = Array.from({ length: 5 }, (_, i) =>
    part(
      group,
      new T.BoxGeometry(0.042, 0.27, 0.015),
      i < 3 ? 0x51ffcf : gold,
      (i - 2) * 0.065,
      0.12,
      0.204,
    ),
  );
  part(group, new T.BoxGeometry(0.31, 0.028, 0.02), 0xc5cce8, 0, -0.16, 0.205);
  const slider = part(
    group,
    new T.BoxGeometry(0.065, 0.141, 0.04),
    cream,
    0,
    -0.16,
    0.226,
  );
  return { group, bars, vinyl, slider };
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
  let badge: ReturnType<typeof medal> | undefined,
    lens: T.Group | undefined,
    scroll: T.Group | undefined;
  let mixer: ReturnType<typeof turntables> | undefined;
  let current: T.Group | undefined;
  return (
    section: string,
    time: number,
    flourish: number,
    beat: number,
    inspect: number,
    leftSpin: number,
    rightSpin: number,
  ) => {
    if (current) current.visible = false;
    current = undefined;
    switch (section) {
      case "hacktoberfest":
        badge ??= medal(torso);
        current = badge.group;
        badge.pendant.rotation.set(
          0,
          0.16 * flourish,
          0.04 * Math.sin(time * 3) + 0.21 * flourish,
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
        mixer ??= turntables(torso);
        current = mixer.group;
        current.position.set(0, 0.724, 1.245);
        current.rotation.x = -0.63;
        mixer.vinyl[0].rotation.z = leftSpin;
        mixer.vinyl[1].rotation.z = rightSpin;
        mixer.slider.position.x = 0.12 * beat;
        mixer.bars.forEach((bar, i) => {
          bar.scale.y = 0.6 + 0.34 * Math.sin(time * 9 + i * 1.4 + beat);
          bar.position.y = 0.135 * bar.scale.y;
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
