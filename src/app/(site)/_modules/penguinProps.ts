import * as T from "three";

// Build each keepsake on its first visit. All parts share the scene's lights,
// touch picking and disposal.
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

function medal(torso: T.Group, refresh: () => void) {
  const group = prop(torso);
  // Two continuous satin bands follow the bib, pass under the cheeks,
  // and meet at the nape. The coloured selvedges share the same surface.
  for (const side of [-1, 1]) {
    const path = new T.CatmullRomCurve3([
      new T.Vector3(0, 1.177, 1.023),
      new T.Vector3(side * 0.36, 1.32, 0.932),
      new T.Vector3(side * 0.7, 1.445, 0.69),
      new T.Vector3(side * 0.865, 1.49, 0.28),
      new T.Vector3(side * 0.78, 1.51, -0.39),
      new T.Vector3(0, 1.505, -0.84),
    ]);
    const band = new T.PlaneGeometry(1, 1, 8, 36);
    const surface = band.attributes.position;
    const shades: number[] = [];
    const palette = [
      0x411440, 0xc03764, 0xffdb87, 0x921544, 0xef4662, 0x9e123d, 0xffd281,
      0xc53461, 0x431341,
    ].map((c) => new T.Color(c));
    const tangent = new T.Vector3(),
      point = new T.Vector3(),
      across = new T.Vector3(),
      normal = new T.Vector3();
    for (let i = 0; i < surface.count; i++) {
      const u = 0.5 - surface.getY(i),
        x = surface.getX(i);
      path.getPoint(u, point);
      path.getTangent(u, tangent);
      normal.set(point.x, point.y - 1, point.z).normalize();
      across.crossVectors(normal, tangent).normalize();
      point
        .addScaledVector(across, x * 0.158 * side)
        .addScaledVector(normal, 0.014 * (1 - 4 * x * x));
      surface.setXYZ(i, point.x, point.y, point.z);
      palette[i % 9].toArray(shades, 3 * i);
    }
    band.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
    band.computeVertexNormals();
    const satin = part(group, band, 0xffffff);
    satin.material.vertexColors = true;
    satin.material.side = T.DoubleSide;
  }
  // Keep the bail fixed to the ribbon, swing from the jump ring.
  part(group, new T.BoxGeometry(0.22, 0.082, 0.075), gold, 0, 1.193, 1.052);
  const pendant = new T.Group();
  group.add(pendant);
  pendant.position.set(0, 1.174, 1.054);
  part(
    pendant,
    new T.TorusGeometry(0.074, 0.022, 10, 28),
    0xffd388,
    0,
    -0.046,
    0.016,
  );
  const coin = new T.Group();
  coin.position.set(0, -0.385, 0);
  coin.scale.setScalar(0.94);
  pendant.add(coin);
  const edge = disc(coin, 0xd38a29, 0.355, 0, 0, 0, 0.102);
  edge.material.metalness = 0.46;
  part(coin, new T.TorusGeometry(0.329, 0.032, 10, 56), 0xffcf63, 0, 0, 0.048);
  part(coin, new T.TorusGeometry(0.284, 0.012, 8, 48), 0xffe3a6, 0, 0, 0.069);
  disc(coin, 0x072540, 0.28, 0, 0, 0.05);
  // Official 2020 emblem, sized for the enamel inset.
  // https://github.com/Hacktoberfest/hacktoberfest-2020/blob/master/app/assets/images/favicon.png
  const logo = new T.TextureLoader().load(
    "/icons/hacktoberfest-2020.png",
    refresh,
  );
  logo.colorSpace = T.SRGBColorSpace;
  const emblem = new T.Mesh(
    new T.PlaneGeometry(0.56, 0.56),
    new T.MeshBasicMaterial({ map: logo, transparent: true }),
  );
  emblem.position.z = 0.072;
  emblem.material.addEventListener("dispose", () => logo.dispose());
  coin.add(emblem);
  return { group, pendant };
}

// Pocket terminal. Redraw the display only on a new selection or command.
function terminal(torso: T.Group) {
  const group = prop(torso);
  const shell = new T.Shape();
  shell.moveTo(-0.64, -0.38);
  shell.lineTo(0.64, -0.38);
  shell.quadraticCurveTo(0.76, -0.38, 0.76, -0.26);
  shell.lineTo(0.76, 0.26);
  shell.quadraticCurveTo(0.76, 0.38, 0.64, 0.38);
  shell.lineTo(-0.64, 0.38);
  shell.quadraticCurveTo(-0.76, 0.38, -0.76, 0.26);
  shell.lineTo(-0.76, -0.26);
  shell.quadraticCurveTo(-0.76, -0.38, -0.64, -0.38);
  const casework = new T.ExtrudeGeometry(shell, {
    depth: 0.095,
    bevelThickness: 0.044,
    bevelSize: 0.046,
    bevelSegments: 4,
  });
  part(group, casework, 0x959eff);
  part(group, casework, ink, 0, 0.036, 0.092).scale.set(0.897, 0.79, 0.5);
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 164;
  const ctx = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const panel = new T.Mesh(
    new T.PlaneGeometry(1.314, 0.562),
    new T.MeshBasicMaterial({ map: texture }),
  );
  panel.position.set(0, 0.036, 0.165);
  panel.material.addEventListener("dispose", () => texture.dispose());
  group.add(panel);
  for (let i = 0; i < 3; i++)
    disc(
      group,
      [0xff7187, 0xffdd65, 0x45eaba][i],
      0.034,
      -0.56 + 0.098 * i,
      -0.334,
      0.141,
      0.024,
    );
  const key = part(
    group,
    new T.BoxGeometry(0.32, 0.055, 0.05),
    ink,
    0.424,
    -0.332,
    0.14,
  );
  const cursor = part(
    group,
    new T.BoxGeometry(0.32, 0.071, 0.01),
    0x61ffe8,
    0.179,
    -0.09,
    0.174,
  );
  cursor.material.emissive.setHex(0x38d0a4);
  let previous: string | undefined;
  function update(skill: string, heart: boolean, time: number, typing: number) {
    const mode = skill || (heart ? "heart" : "");
    cursor.visible = !mode && Math.cos(time * 5) > -0.22;
    key.position.z = 0.14 - 0.022 * typing;
    if (previous === mode) return;
    previous = mode;
    const bg = ctx.createLinearGradient(0, 0, 100, 164);
    bg.addColorStop(0, "#17294a");
    bg.addColorStop(1, "#090d24");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 164);
    ctx.fillStyle = "#71ffe0";
    if (skill) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const words = skill.split(" ");
      const lines =
        skill.length > 10 && words.length > 1
          ? [words.shift()!, words.join(" ")]
          : [skill];
      ctx.font = "bold " + (lines.length > 1 ? 66 : 94) + "px monospace";
      lines.forEach((s, i) =>
        ctx.fillText(s, 192, 85 + (i - (lines.length - 1) / 2) * 70, 324),
      );
    } else if (heart) {
      const pixels = [
        "0110110",
        "1111111",
        "1111111",
        "0111110",
        "0011100",
        "0001000",
      ];
      pixels.forEach((row, y) =>
        [...row].forEach((pixel, x) => {
          if (pixel === "1") {
            ctx.fillStyle =
              y === 1 && x === 1 ? "#ffe2ea" : y > 3 ? "#fa426f" : "#ff7396";
            ctx.fillRect(108 + x * 24, 10 + y * 24, 24, 24);
          }
        }),
      );
    } else {
      ctx.lineWidth = 25;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#71ffe0";
      ctx.beginPath();
      ctx.moveTo(101, 27);
      ctx.lineTo(166, 82);
      ctx.lineTo(101, 137);
      ctx.stroke();
    }
    texture.needsUpdate = true;
  }
  return { group, update };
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

export function sectionProps(torso: T.Group, refresh: () => void) {
  let badge: ReturnType<typeof medal> | undefined,
    computer: ReturnType<typeof terminal> | undefined,
    scroll: T.Group | undefined;
  let mixer: ReturnType<typeof turntables> | undefined;
  let current: T.Group | undefined;
  return (
    section: string,
    time: number,
    flourish: number,
    beat: number,
    skill: string,
    heart: boolean,
    typing: number,
    leftSpin: number,
    rightSpin: number,
  ) => {
    if (current) current.visible = false;
    current = undefined;
    switch (section) {
      case "hacktoberfest":
        badge ??= medal(torso, refresh);
        current = badge.group;
        badge.pendant.rotation.set(
          0,
          0.16 * flourish,
          0.042 * Math.sin(time * 3) + 0.27 * flourish,
        );
        break;
      case "skills":
        computer ??= terminal(torso);
        current = computer.group;
        current.position.set(0, 0.837 + 0.022 * typing, 1.253);
        current.rotation.set(-0.134, 0.01, 0.02 * Math.sin(time * 3));
        computer.update(skill, heart, time, typing);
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
