import { accessories, happyLid } from "./penguinAccessories";
import * as T from "three";

type Point = [number, number, number];
type Coat = "head" | "body" | "wing";
const ink = new T.Color("#32354c");
const cream = new T.Color("#fff6e9");
const pink = new T.Color("#ff8695");

function coatColor(
  color: T.Color,
  part: Coat,
  x: number,
  y: number,
  z: number,
) {
  color.copy(ink);
  x = Math.abs(x);
  if (part === "head" && z > 0) {
    // Two rounded heart lobes merge into a single white chin.
    const mask = Math.min(
      ((x - 0.36) / 0.435) ** 2 + ((y + 0.19) / 0.77) ** 2,
      (x / 0.9) ** 2 + ((y + 0.54) / 0.59) ** 2,
    );
    color.lerp(cream, 1 - T.MathUtils.smoothstep(mask, 0.95, 1.03));
    color.lerp(
      pink,
      0.91 *
        Math.exp(-(((x - 0.565) / 0.196) ** 2 + ((y + 0.34) / 0.126) ** 2)),
    );
    color.multiplyScalar(
      1 - 0.36 * Math.exp(-((x / 0.24) ** 2 + ((y + 0.24) / 0.1) ** 2)),
    );
  }
  if (part === "head" && z > 0) {
    // Soft occlusion around the eyes, headphones and bill.
    const socket = ((x - 0.36) / 0.182) ** 2 + ((y + 0.096) / 0.23) ** 2;
    color.multiplyScalar(
      1 -
        0.67 * Math.exp(-socket) -
        0.27 * T.MathUtils.smoothstep(x, 0.69, 0.96),
    );
  }
  if (part === "body" && z > 0) {
    color.lerp(
      cream,
      1 -
        T.MathUtils.smoothstep(
          (x / 0.87) ** 2 + ((y + 0.28) / 1.09) ** 2,
          0.97,
          1.04,
        ),
    );
    color.multiplyScalar(1 - 0.81 * T.MathUtils.smoothstep(y, -0.1, 0.46));
  }
  return color;
}

// Shared velvet lighting for the undercoat and tapered guard hairs.
// Use outward normals on both sides of a fiber, even when its triangle turns away.
function velvet() {
  return new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 lightColor;
      void main() {
        vec3 n = normalize(normalMatrix * normal);
        float key = max(0., dot(n,normalize(vec3(-.68,.82,.9))));
        float back = max(0., dot(n,normalize(vec3(.8,.95,-.45))));
        float fuzz = pow(1.-max(0.,n.z), 3.);
        float sky = n.y*.5+.5;
        vec3 ambient = mix(vec3(.44,.36,.42),vec3(.66,.68,.88),sky);
        lightColor = color*(ambient + key*vec3(.72,.65,.54))
          + vec3(.45,.47,.85)*back*back*(.19+.65*fuzz)
          + fuzz*mix(vec3(.035,.02,.02),vec3(.48,.37,.30),sky);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec3 lightColor;
      void main(){
        gl_FragColor=vec4(lightColor,1.);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Let input and paint run between batches without changing the seeded coat.
export function yieldToPage() {
  const scheduler = (
    window as Window & { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  return (
    scheduler?.yield?.() ??
    new Promise<void>((resolve) => setTimeout(resolve, 0))
  );
}

async function plush(
  parent: T.Group,
  part: Coat,
  size: Point,
  center: Point,
  count: number,
) {
  const group = new T.Group();
  parent.add(group);
  group.position.set(...center);
  group.scale.set(...size);
  // A wide bottom and slightly flattened underside make a bean-shaped plush.
  function sculpt(p: T.Vector3) {
    const spread = part === "body" ? 0.25 : 0.095;
    p.x *= 1 - spread * p.y;
    p.z *= 1 - spread * p.y * 0.56;
    if (p.y < 0) p.y *= 1 - (part === "body" ? 0.17 : 0.095) * p.y * p.y;
    return p;
  }
  const skin = new T.SphereGeometry(1, 128, 80);
  await yieldToPage();
  const vertices = skin.attributes.position;
  const colors = new Float32Array(vertices.count * 3);
  const pos = new T.Vector3();
  const tint = new T.Color();
  for (let i = 0; i < vertices.count; i++) {
    pos.fromBufferAttribute(vertices, i);
    coatColor(tint, part, pos.x, pos.y, pos.z)
      .multiplyScalar(0.91)
      .toArray(colors, i * 3);
    sculpt(pos);
    vertices.setXYZ(i, pos.x, pos.y, pos.z);
  }
  await yieldToPage();
  skin.computeVertexNormals();
  skin.setAttribute("color", new T.BufferAttribute(colors, 3));
  const material = velvet();
  group.add(new T.Mesh(skin, material));

  await yieldToPage();
  const fur = new T.BufferGeometry();
  const points = new Float32Array(count * 9),
    normals = new Float32Array(count * 9),
    shades = new Float32Array(count * 9);
  // A fixed seed keeps the coat identical across reloads and still exports.
  let seed = count;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const n = new T.Vector3(),
    across = new T.Vector3(),
    tip = new T.Vector3(),
    flow = new T.Vector3();
  let sliceStart = performance.now();
  for (let i = 0; i < count; i++) {
    if ((i & 2047) === 0 && performance.now() - sliceStart >= 5) {
      await yieldToPage();
      sliceStart = performance.now();
    }
    const y = random() * 2 - 1,
      angle = random() * Math.PI * 2,
      r = Math.sqrt(1 - y * y);
    const x = r * Math.cos(angle),
      z = r * Math.sin(angle);
    n.set(x, y, z);
    sculpt(pos.copy(n));
    const face = part === "head" && z > 0.56 && y < 0.5;
    const length =
      (face ? 0.038 : part === "wing" ? 0.114 : 0.077) * (0.4 + random() ** 2);
    const wave = Math.sin(x * 26 + Math.sin(y * 17) + z * 13);
    flow.set(0.24 * wave + x * 0.48, -0.66 + 0.21 * Math.sin(z * 22), 0.12);
    flow.addScaledVector(n, -flow.dot(n));
    across
      .set(random() - 0.5, random() - 0.5, random() - 0.5)
      .cross(n)
      .normalize();
    tip
      .copy(pos)
      .addScaledVector(n, length * 0.83)
      .addScaledVector(flow, length)
      .addScaledVector(across, (random() - 0.5) * length * 0.72);
    across.multiplyScalar(
      (part === "wing" ? 0.011 : 0.006) * (0.62 + random()),
    );
    const offset = i * 9;
    pos.add(across).toArray(points, offset);
    pos.addScaledVector(across, -2).toArray(points, offset + 3);
    tip.toArray(points, offset + 6);
    const color = coatColor(tint, part, x, y, z).multiplyScalar(
      0.805 + random() * 0.295 + 0.055 * wave,
    );
    n.y += part === "body" ? 0.19 : 0.08;
    for (let j = 0; j < 9; j += 3) {
      n.toArray(normals, offset + j);
      if (j === 6) color.multiplyScalar(1.22);
      color.toArray(shades, offset + j);
    }
  }
  fur.setAttribute("position", new T.BufferAttribute(points, 3));
  fur.setAttribute("normal", new T.BufferAttribute(normals, 3));
  fur.setAttribute("color", new T.BufferAttribute(shades, 3));
  // All strands fit inside this local sphere, including the sculpt and tips.
  // Avoid a second pass over 609,600 vertices on the first render.
  fur.boundingSphere = new T.Sphere(new T.Vector3(), 1.6);
  fur.name = "coat";
  group.add(new T.Mesh(fur, material));
  return group;
}

export async function createPenguin() {
  // Share the unit sphere within this model. Only the bow changes its vertices.
  const sphere = new T.SphereGeometry(1, 36, 24);
  function oval(parent: T.Group, color: string, position: Point, scale: Point) {
    const mesh = new T.Mesh(
      sphere,
      new T.MeshStandardMaterial({ color, roughness: 0.68 }),
    );
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }

  const root = new T.Group(),
    torso = new T.Group(),
    head = new T.Group();
  root.add(torso);
  torso.add(head);
  head.position.set(0, 2.095, 0.076);
  await plush(torso, "body", [1.016, 1.06, 0.861], [0, 1.0, 0], 69000);
  await yieldToPage();
  await plush(head, "head", [1.197, 1.034, 1.01], [0, 0, 0], 105000);
  await yieldToPage();
  // Padded headphones echo the music caption. The arc follows the head tilt.
  const arc = new T.CatmullRomCurve3(
    Array.from({ length: 25 }, (_, i) => {
      const a = (Math.PI * i) / 24;
      return new T.Vector3(1.235 * Math.cos(a), 1.106 * Math.sin(a), -0.055);
    }),
  );
  const band = new T.Mesh(
    new T.TubeGeometry(arc, 64, 0.091, 16, false),
    new T.MeshStandardMaterial({ color: "#a797ff", roughness: 0.4 }),
  );
  band.scale.z = 2;
  head.add(band);
  const bill = oval(head, "#ffb43c", [0, -0.201, 1.066], [0.175, 0.098, 0.145]);
  const mouth = oval(
    head,
    "#632842",
    [0, -0.267, 1.066],
    [0.132, 0.079, 0.104],
  );
  const chin = oval(head, "#e87531", [0, -0.252, 1.05], [0.149, 0.079, 0.13]);
  const sides = [];
  let sleeve: T.Group | undefined;
  for (const sign of [-1, 1]) {
    await yieldToPage();
    const eye = new T.Group(),
      foot = new T.Group(),
      wing = new T.Group();
    head.add(eye);
    eye.position.set(sign * 0.428, -0.097, 0.962);
    eye.rotation.y = sign * 0.29;
    oval(eye, "#29203d", [0, 0, 0], [0.174, 0.201, 0.085]);
    oval(eye, "#755470", [0, -0.014, 0.021], [0.163, 0.18, 0.091]);
    const pupil = oval(eye, "#100d1c", [0, 0.016, 0.039], [0.154, 0.17, 0.091]);
    pupil.material.roughness = 0.24;
    oval(eye, "#ffffff", [-0.051, 0.081, 0.123], [0.05, 0.05, 0.015]);
    oval(eye, "#e6dcff", [0.059, -0.044, 0.119], [0.022, 0.022, 0.009]);
    const cup = new T.Group();
    head.add(cup);
    cup.position.set(sign * 1.18, 0.01, 0.033);
    cup.rotation.y = -sign * 0.31;
    cup.rotation.z = -sign * 0.12;
    oval(cup, "#463a79", [0, 0, 0], [0.197, 0.43, 0.422]);
    oval(cup, "#aa96ff", [sign * 0.106, 0, 0], [0.184, 0.413, 0.407]);
    oval(cup, "#7153d6", [sign * 0.182, 0, 0], [0.127, 0.346, 0.34]);
    oval(cup, "#c5bcff", [sign * 0.234, 0, 0], [0.102, 0.297, 0.298]);
    const star = new T.Shape();
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5,
        radius = k % 2 ? 0.083 : 0.15;
      star[k ? "lineTo" : "moveTo"](radius * Math.sin(a), radius * Math.cos(a));
    }
    star.closePath();
    const badge = new T.Mesh(
      new T.ExtrudeGeometry(star, {
        depth: 0.012,
        bevelSize: 0.012,
        bevelThickness: 0.008,
        bevelSegments: 4,
      }),
      new T.MeshStandardMaterial({ color: "#fff2cd" }),
    );
    badge.material.metalness = 0.22;
    badge.material.roughness = 0.32;
    badge.rotation.y = (sign * Math.PI) / 2;
    badge.position.x = sign * 0.332;
    cup.add(badge);
    root.add(foot);
    foot.position.set(sign * 0.45, 0.12, 0.39);
    foot.rotation.y = sign * 0.22;
    oval(foot, "#f49a42", [0, 0, 0], [0.315, 0.124, 0.373]);
    for (const toe of [-1, 0, 1]) {
      oval(
        foot,
        "#ffa845",
        [toe * 0.15, 0, 0.239 - Math.abs(toe) * 0.054],
        [0.145, 0.106, 0.19],
      );
    }
    torso.add(wing);
    wing.position.set(sign * 0.895, 1.395, 0.16);
    if (sleeve) wing.add(sleeve.clone());
    else
      sleeve = await plush(
        wing,
        "wing",
        [0.272, 0.531, 0.332],
        [0, -0.363, 0],
        14600,
      );
    const bow = oval(
      torso,
      "#8871eb",
      [sign * 0.189, 1.247, 0.878],
      [0.196, 0.157, 0.101],
    );
    bow.rotation.z = sign * 0.19;
    bow.geometry = sphere.clone();
    const v = bow.geometry.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = sign * v.getX(i),
        h = v.getY(i);
      v.setY(i, h * (1 + u * 0.68));
      v.setZ(i, v.getZ(i) - 0.43 * Math.exp(-h * h * 22) * (1 - u));
    }
    bow.geometry.computeVertexNormals();
    const lid = happyLid(eye);
    head.add(lid);
    sides.push({ eye, wing, foot, sign, lid, pupil, badge });
  }
  oval(torso, "#b3a4ff", [0, 1.247, 0.954], [0.112, 0.115, 0.089]);
  const pin = oval(torso, "#ffcc78", [0, 1.254, 1.036], [0.051, 0.051, 0.02]);
  pin.material.metalness = 0.4;
  pin.material.roughness = 0.2;
  await yieldToPage();
  return { root, torso, head, sides, bill, chin, mouth, ...accessories(head) };
}
