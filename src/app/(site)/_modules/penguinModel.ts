import { headphones } from "./penguinHeadphones";
import { accessories, happyLid } from "./penguinAccessories";
import * as T from "three";

type Point = [number, number, number];
type Coat = "head" | "body" | "wing" | "paw" | "leg";
const ink = new T.Color("#29363c");
const slate = new T.Color("#526174");
const cream = new T.Color("#fff8ed");
const pink = new T.Color("#ff8699");

// Three shallow valleys separate four toes. Use the same profile for the
// undercoat, the nap and the soft shadow at the base of each toe.
function toeValley(x: number, y: number, hand = false) {
  const groove = Math.sin(x * Math.PI * 2) * 2.5;
  return (
    Math.exp(-groove * groove) *
    T.MathUtils.smoothstep(-y, hand ? -0.05 : 0.35, hand ? 0.79 : 0.89) *
    (1 - T.MathUtils.smoothstep(Math.abs(x), 0.72, 0.93))
  );
}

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
      0.91 * Math.exp(-(((x - 0.55) / 0.207) ** 2 + ((y + 0.37) / 0.132) ** 2)),
    );
    color.multiplyScalar(
      1 - 0.36 * Math.exp(-((x / 0.24) ** 2 + ((y + 0.24) / 0.1) ** 2)),
    );
  }
  if (part === "head" && z > 0) {
    // Soft occlusion around the eyes, headphones and bill.
    const socket = ((x - 0.354) / 0.197) ** 2 + ((y + 0.118) / 0.244) ** 2;
    color.multiplyScalar(
      1 -
        0.67 * Math.exp(-socket) -
        0.27 * T.MathUtils.smoothstep(x, 0.69, 0.96),
    );
  }
  if (part === "wing" || part === "paw") {
    const hand = part === "wing";
    const tip = T.MathUtils.smoothstep(-y, hand ? -0.3 : 0.04, 1);
    const lining = T.MathUtils.smoothstep(z - 0.08 * y, 0.54, 0.85);
    const wrist = hand ? 1 - T.MathUtils.smoothstep(y, 0.06, 0.32) : 1;
    color
      .lerp(slate, (hand ? 0.86 : 0.66) * tip)
      .lerp(cream, 0.83 * lining * wrist);
    color.multiplyScalar(1 - 0.52 * toeValley(x, y, hand));
    if (hand)
      color.multiplyScalar(1 - 0.32 * T.MathUtils.smoothstep(y, 0.52, 1));
  }
  if (part === "body" && z > 0) {
    color.lerp(
      cream,
      1 -
        T.MathUtils.smoothstep(
          (x / 0.795) ** 2 + ((y + 0.2) / 1.11) ** 2,
          0.97,
          1.04,
        ),
    );
    const bow = ((x - 0.19) / 0.23) ** 2 + ((y - 0.115) / 0.166) ** 2;
    const chin = T.MathUtils.smoothstep(y, -0.1, 0.44);
    color.multiplyScalar((1 - 0.7 * chin) * (1 - 0.47 * Math.exp(-bow)));
  }
  return color;
}

// Shared velvet lighting for the undercoat and tapered guard hairs.
// Use outward normals on both sides of a fiber, even when its triangle turns away.
function velvet(isPaw: boolean) {
  return new T.ShaderMaterial({
    defines: isPaw ? { PAW: 1 } : {},
    uniforms: { night: { value: 0 }, curl: { value: 0 } },
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
      uniform float night;
      uniform float curl;
      varying vec3 lightColor;
      void main() {
        vec3 objectNormal = normal;
        vec4 point = vec4(position,1.);
        #ifdef PAW
          // Flex the tips and their fur around the knuckles, in model units.
          float bend = curl * smoothstep(.12,.61,-position.y);
          float c = cos(bend), s = sin(bend);
          mat2 turn = mat2(c,-s,s,c);
          vec2 hinge = vec2(-.24,0.);
          point.yz = (turn * ((point.yz-hinge)*vec2(1.,.68))) / vec2(1.,.68)+hinge;
          objectNormal.yz = turn * objectNormal.yz;
        #endif
        vec3 n = normalize(normalMatrix * objectNormal);
        float key = max(0., dot(n,normalize(vec3(-.68,.82,.9))));
        float back = max(0., dot(n,normalize(vec3(.8,.95,-.45))));
        float fuzz = pow(1.-max(0.,n.z), 3.);
        float sky = n.y*.5+.5;
        // Match the accessory lights in linear space before sRGB output.
        vec3 fill = mix(vec3(.41,.42,.4),vec3(.65,.71,.71),sky);
        vec3 ambient = mix(fill,fill*vec3(.74,.76,.84),night);
        vec3 sun = mix(vec3(.68,.61,.53),vec3(.62,.53,.46),night);
        vec3 rim = mix(vec3(.26,.39,.82),vec3(.62,.77,.36),night);
        // Tint only the dark down, preserving the cream bib and blush.
        float down = 1. - smoothstep(.075,.22,color.g);
        vec3 tint = mix(vec3(.86,.85,1.38),vec3(1.14,.90,.98),night);
        lightColor = color*mix(vec3(1.),tint,down)*(ambient + key*sun)
          + rim*back*back*(.15+.66*fuzz)
          + fuzz*mix(vec3(.024,.02,.03),vec3(.28,.24,.23),sky);
        gl_Position = projectionMatrix * modelViewMatrix * point;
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
  // Deform the undercoat and the strand roots with the same profile.
  function sculpt(p: T.Vector3) {
    const { x, y, z } = p;
    if (part === "wing" && y > 0) {
      // Continue the back of the paw up to the shoulder. A shallow waist
      // and a fuller upper arm share one silhouette through every wrist turn.
      const wrist = T.MathUtils.smoothstep(y, 0, 0.32);
      const shoulder = T.MathUtils.smoothstep(y, 0.3, 0.85);
      p.x *= 1 - 0.125 * wrist + 0.51 * shoulder;
      p.z *= 1 + 0.055 * wrist + 0.6 * shoulder;
      p.y *= 1 + 1.3 * T.MathUtils.smoothstep(y, 0, 0.89);
    } else if (part === "paw" || part === "wing") {
      // The grooves run farther up the back of the hand than the sole.
      const hand = part === "wing";
      const valley = toeValley(x, y, hand);
      p.x *= 1 - (hand ? 0.055 : 0.13) * y;
      p.y *= 1 - (hand ? 0.19 : 0.16) * valley;
      p.z *=
        (1 - (hand && z < 0 ? 0.34 : 0.24) * valley) *
        (z > 0 ? 1 - 0.09 * z : 1 + 0.12 * y);
      p.z += (hand ? 0.16 : 0.31) * Math.max(0, -y) ** 3;
    } else if (part === "body") {
      const hip = Math.max(0, -y);
      p.x *= 1 - 0.19 * y + 0.098 * hip * hip;
      p.z *= 1 - 0.135 * y;
      p.y *= 1 - 0.18 * hip * hip;
    } else if (part === "head") {
      // Give the cheeks volume without moving the eye sockets.
      const cheek = Math.max(0, 1 - 7 * (y + 0.43) ** 2);
      p.x *= 1 - 0.084 * y + 0.114 * cheek;
      p.z = z * (1 - 0.04 * y) + 0.24 * x * x * cheek * Math.max(0, z);
      if (y < 0) p.y *= 1 - 0.106 * y * y;
    }
    return p;
  }
  const small = part === "paw" || part === "leg";
  const skin =
    part === "leg"
      ? new T.SphereGeometry(1, 32, 20)
      : small
        ? new T.SphereGeometry(1, 88, 56)
        : new T.SphereGeometry(1, 128, 80);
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
  const material = velvet(part === "paw" || part === "wing");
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
    if (part === "wing" && y > 0) {
      // Keep the pile brushing down the elongated forearm.
      n.y *= 0.22 + 0.78 * T.MathUtils.smoothstep(y, 0.67, 1);
      n.normalize();
    }
    const face = part === "head" && z > 0.56 && y < 0.5;
    // Trim the inside of the hand so guard hairs never cover the pads.
    const palm = part === "wing" && z > 0.42 && y < 0.46;
    const length =
      (palm ? 0.025 : face ? 0.046 : small ? 0.078 : 0.091) *
      (0.41 + random() ** 2);
    // Neighbouring hairs sweep into tufts. Keep a short pile on the face.
    const wave = Math.sin(x * 32 + 1.7 * Math.sin(y * 21) + z * 14);
    flow.set(0.35 * wave + x * 0.52, -0.74 + 0.22 * Math.sin(z * 24), 0.09);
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
      (small ? 0.016 : part === "wing" ? 0.011 : 0.006) * (0.62 + random()),
    );
    const offset = i * 9;
    pos.add(across).toArray(points, offset);
    pos.addScaledVector(across, -2).toArray(points, offset + 3);
    tip.toArray(points, offset + 6);
    const color = coatColor(tint, part, x, y, z).multiplyScalar(
      0.73 + random() * 0.35 + 0.075 * wave,
    );
    n.y += part === "body" ? 0.19 : 0.08;
    for (let j = 0; j < 9; j += 3) {
      n.toArray(normals, offset + j);
      if (j === 6) color.multiplyScalar(1.38);
      color.toArray(shades, offset + j);
    }
  }
  fur.setAttribute("position", new T.BufferAttribute(points, 3));
  fur.setAttribute("normal", new T.BufferAttribute(normals, 3));
  fur.setAttribute("color", new T.BufferAttribute(shades, 3));
  // All strands fit inside this local sphere, including the sculpt and tips.
  // Avoid a second pass over the entire coat on the first render.
  fur.boundingSphere = new T.Sphere(
    new T.Vector3(),
    part === "wing" ? 2.6 : 1.6,
  );
  fur.name = "coat";
  group.add(new T.Mesh(fur, material));
  return group;
}

export async function createPenguin() {
  // Share the unit sphere within this model. Only the bow changes its vertices.
  const sphere = new T.SphereGeometry(1, 36, 24);
  const trims: [T.Color, number, number][] = [];
  type Finish = string | [number, number];
  function finish(color: Finish, roughness = 0.68) {
    const material = new T.MeshStandardMaterial({
      color: typeof color === "string" ? color : color[0],
      roughness,
    });
    if (typeof color !== "string") trims.push([material.color, ...color]);
    return material;
  }
  function oval(parent: T.Group, color: Finish, position: Point, scale: Point) {
    const mesh = new T.Mesh(sphere, finish(color));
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
  await plush(torso, "body", [1.105, 1.035, 0.926], [0, 1.0, 0], 69000);
  await yieldToPage();
  await plush(head, "head", [1.22, 1.069, 1.01], [0, 0, 0], 105000);
  await yieldToPage();
  const mountCup = headphones(head, trims);
  const bill = oval(head, "#ffb43c", [0, -0.201, 1.066], [0.172, 0.09, 0.153]);
  const mouth = oval(
    head,
    "#632842",
    [0, -0.267, 1.066],
    [0.132, 0.079, 0.104],
  );
  const chin = oval(head, "#e87531", [0, -0.252, 1.05], [0.15, 0.076, 0.14]);
  // A gently arched upper bill with a narrower, downturned tip.
  bill.geometry = sphere.clone();
  const beak = bill.geometry.attributes.position;
  for (let i = 0; i < beak.count; i++) {
    const z = beak.getZ(i);
    beak.setX(i, beak.getX(i) * (1 - 0.28 * z));
    beak.setY(i, beak.getY(i) + 0.23 * beak.getX(i) ** 2 - 0.16 * z * z);
  }
  bill.geometry.computeVertexNormals();
  bill.material.roughness = 0.4;
  // A curved crease stays attached to the top bill when the jaw opens.
  const smile = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(-0.78, -0.17, 0.44),
        new T.Vector3(-0.44, -0.49, 0.79),
        new T.Vector3(0, -0.63, 0.9),
        new T.Vector3(0.44, -0.49, 0.79),
        new T.Vector3(0.78, -0.17, 0.44),
      ]),
      24,
      0.066,
      8,
      false,
    ),
    finish("#9a461f"),
  );
  bill.add(smile);
  // The hands and feet share the same pads, facing +Z in local space.
  const paw = new T.Group();
  const cushion = oval(paw, "#ed858d", [0, 0.032, 0.207], [0.14, 0.109, 0.047]);
  cushion.material.roughness = 0.57;
  // Three soft lobes on the heel side, narrowing towards the digits.
  cushion.geometry = sphere.clone();
  const heel = cushion.geometry.attributes.position;
  for (let i = 0; i < heel.count; i++) {
    const x = heel.getX(i),
      y = heel.getY(i);
    heel.setX(i, x * (1 + 0.23 * y));
    heel.setY(i, y + 0.16 * x * x - 0.13 * Math.cos(6 * x) * y);
  }
  cushion.geometry.computeVertexNormals();
  // Seat the four pads along the arc of the sole. Only the pads need
  // instances, the entire back of the paw is a single continuous coat.
  const pads = new T.InstancedMesh(sphere, finish("#ffa3a0", 0.57), 4);
  pads.name = "pads";
  pads.position.y = -0.085;
  const bean = new T.Object3D();
  [-1.5, -0.5, 0.5, 1.5].forEach((d, i) => {
    const outer = Math.abs(d) > 1;
    bean.position.set(
      d * 0.15,
      0.085 - (outer ? 0.119 : 0.208),
      outer ? 0.151 : 0.185,
    );
    bean.rotation.set(0.44, d * 0.45, d * 0.19, "YXZ");
    bean.scale.set(0.059, outer ? 0.064 : 0.071, 0.039);
    bean.updateMatrix();
    pads.setMatrixAt(i, bean.matrix);
  });
  paw.add(pads);

  const sides = [];
  const soleForm = paw.clone();
  await plush(soleForm, "paw", [0.32, 0.355, 0.242], [0, 0, 0], 9400);
  const handForm = paw.clone();
  await plush(handForm, "wing", [0.32, 0.355, 0.242], [0, 0, 0], 20400);
  handForm.position.y = -0.622;
  const shank = new T.Group();
  await plush(shank, "leg", [0.226, 1, 0.214], [0, 0, 0], 2700);
  for (const sign of [-1, 1]) {
    await yieldToPage();
    const eye = new T.Group(),
      foot = new T.Group(),
      wing = new T.Group();
    head.add(eye);
    eye.position.set(sign * 0.426, -0.14, 0.986);
    eye.rotation.y = sign * 0.29;
    oval(eye, "#222027", [0, 0, 0], [0.198, 0.224, 0.094]);
    oval(eye, [0x556fba, 0x99723f], [0, -0.014, 0.021], [0.184, 0.206, 0.1]);
    const pupil = oval(eye, "#100d1c", [0, 0.016, 0.039], [0.17, 0.188, 0.1]);
    pupil.material.roughness = 0.19;
    oval(eye, "#ffffff", [-0.058, 0.084, 0.134], [0.061, 0.063, 0.017]);
    oval(eye, "#fff6e9", [0.062, -0.046, 0.13], [0.026, 0.026, 0.009]);
    oval(eye, "#daeaff", [-0.005, -0.14, 0.094], [0.014, 0.014, 0.008]);
    const badge = mountCup(sign);
    const leg = shank.clone();
    root.add(foot, leg);

    const sole = soleForm.clone();
    sole.rotation.set(Math.PI / 2, 0, Math.PI);
    sole.scale.set(1.14, 1.26, 0.9);
    const toePads = sole.getObjectByName("pads")!;
    foot.add(sole);
    torso.add(wing);
    wing.position.set(sign * 0.922, 1.395, 0.16);
    const palm = new T.Group();
    palm.rotation.order = "XZY";
    palm.add(handForm.clone());
    wing.add(palm);
    const fingers = palm.getObjectByName("pads")!;
    // Each wrist has its own bend. Reuse geometry and shader programs.
    const pile = velvet(true);
    palm.traverse((mesh) => {
      if (mesh instanceof T.Mesh && mesh.material instanceof T.ShaderMaterial)
        mesh.material = pile;
    });
    // The wrist turns first, then the toes uncurl as the palm faces out.
    function posePaw(open: number, curl: number) {
      palm.rotation.y = -sign * (2.87 - 2.84 * open);
      pile.uniforms.curl.value = 0.58 * curl;
      fingers.rotation.x = -pile.uniforms.curl.value;
    }
    const bow = oval(
      torso,
      [0x3459ec, 0xa4cf49],
      [sign * 0.207, 1.213, 0.937],
      [0.218, 0.165, 0.106],
    );
    bow.rotation.z = sign * 0.12;
    bow.material.roughness = 0.53;
    bow.geometry = sphere.clone();
    const v = bow.geometry.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = sign * v.getX(i),
        h = v.getY(i);
      v.setY(i, h * (1 + u * 0.61));
      v.setZ(
        i,
        v.getZ(i) - 0.6 * Math.exp(-h * h * 27) * (1 - u) + 0.13 * u * u,
      );
    }
    bow.geometry.computeVertexNormals();
    // Bake a rolled satin edge and a soft crease into the existing vertices.
    const weave = new Float32Array(v.count * 3);
    for (let i = 0; i < v.count; i++) {
      const h = Math.abs(v.getY(i));
      const fold = 0.32 * Math.exp(-h * h * 30);
      const piping = 0.48 * T.MathUtils.smoothstep(h, 0.72, 1.05);
      const shade = 1 - fold + piping;
      weave.set([shade, shade, 1 - fold * 0.5], i * 3);
    }
    bow.geometry.setAttribute("color", new T.BufferAttribute(weave, 3));
    bow.material.vertexColors = true;
    const lid = happyLid(eye);
    head.add(lid);
    sides.push({
      eye,
      wing,
      palm,
      posePaw,
      foot,
      toePads,
      leg,
      sign,
      lid,
      pupil,
      badge,
    });
  }
  oval(torso, [0x849dff, 0xc9ef79], [0, 1.213, 1.022], [0.112, 0.115, 0.089]);
  const pin = oval(torso, "#ffcc78", [0, 1.217, 1.104], [0.063, 0.063, 0.026]);
  pin.material.metalness = 0.4;
  pin.material.roughness = 0.2;
  await yieldToPage();
  return {
    trims,
    root,
    torso,
    head,
    sides,
    bill,
    chin,
    mouth,
    ...accessories(head),
  };
}
