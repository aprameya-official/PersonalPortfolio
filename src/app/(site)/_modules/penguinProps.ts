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
  const face = disc(coin, 0xffffff, 0.28, 0, 0, 0.05);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#072540";
  ctx.fillRect(0, 0, 192, 192);
  ctx.translate(96, 96);
  // Gilded sprigs around the enamel face, baked into the badge map.
  ctx.fillStyle = "#ffda7a";
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = 0.34 + i * 0.274;
      ctx.beginPath();
      ctx.ellipse(
        side * 78 * Math.sin(a),
        78 * Math.cos(a),
        5,
        11,
        -side * (a + 0.58),
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
  }
  ctx.scale(2.24, 2.24);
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

export function sectionProps(torso: T.Group) {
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
        badge ??= medal(torso);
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
