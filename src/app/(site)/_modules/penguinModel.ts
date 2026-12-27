import { headphones } from "./penguinHeadphones";
import { accessories, happyLid } from "./penguinAccessories";
import { createCoat, type Coat, type Fur } from "./penguinFur";
import * as T from "three";

type Point = [number, number, number];
const { sculpt, coatColor, makeStrands } = createCoat(
  T.Color,
  T.Vector3,
  T.MathUtils.smoothstep,
);

// Shared velvet lighting for the undercoat and tapered guard hairs.
// Use outward normals on both sides of a fiber, even when its triangle turns away.
function velvet(isPaw: boolean, arm = false) {
  return new T.ShaderMaterial({
    defines: arm ? { PAW: 1, ARM: 1 } : isPaw ? { PAW: 1 } : {},
    uniforms: {
      night: { value: 0 },
      curl: { value: 0 },
      shoulder: { value: new T.Vector3() },
      elbow: { value: new T.Vector3() },
    },
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `
      uniform float night;
      uniform float curl;
      #ifdef ARM
        uniform vec3 shoulder, elbow;
        // Rotate a cross-section from the local Y axis to the curve tangent.
        vec3 bendArm(vec3 v, vec3 axis) {
          vec3 k = vec3(axis.z, 0., -axis.x);
          vec3 d = cross(k,v);
          return v+d+cross(k,d)/max(.001,1.+axis.y);
        }
      #endif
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
        #ifdef ARM
          // Skin and fur follow the same arc. Leave the digits and pads
          // at their original size even at full extension.
          if (position.y > 0.) {
            const vec3 units = vec3(.32,.355,.242);
            float h = position.y*units.y;
            float u = min(h/.622,1.);
            vec3 center = mix(elbow*(2.*(1.-u)),shoulder,u)*u;
            vec3 slope = mix(elbow,shoulder-elbow,u);
            vec3 tangent = normalize(mix(vec3(0.,.36,0.), slope, smoothstep(0.,.42,u)));
            vec3 ring = vec3(point.x*units.x,max(0.,h-.622),point.z*units.z);
            point.xyz = (center + bendArm(ring,tangent))/units;
            objectNormal = bendArm(objectNormal/units,tangent)*units;
          }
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

// A posted task gives input and paint a turn without the minimum delay that
// browsers apply to a chain of nested timers during model construction.
let channel: MessageChannel | undefined;
const pending: Array<() => void> = [];

export function yieldToPage() {
  const scheduler = (
    window as Window & { scheduler?: { yield?: () => Promise<void> } }
  ).scheduler;
  if (scheduler?.yield) return scheduler.yield();
  return new Promise<void>((resolve) => {
    if (!channel) {
      channel = new MessageChannel();
      channel.port1.onmessage = () => pending.shift()?.();
    }
    pending.push(resolve);
    channel.port2.postMessage(null);
  });
}

async function plush(
  parent: T.Group,
  part: Coat,
  size: Point,
  center: Point,
  coats: Map<Coat, T.BufferGeometry>,
) {
  const group = new T.Group();
  parent.add(group);
  group.position.set(...center);
  group.scale.set(...size);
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
    sculpt(part, pos);
    vertices.setXYZ(i, pos.x, pos.y, pos.z);
  }
  await yieldToPage();
  skin.computeVertexNormals();
  skin.setAttribute("color", new T.BufferAttribute(colors, 3));
  const material = velvet(part === "paw" || part === "wing");
  group.add(new T.Mesh(skin, material));

  await yieldToPage();
  const fur = new T.BufferGeometry();
  coats.set(part, fur);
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

export async function createPenguin(
  worker?: Promise<Fur | undefined>,
  signal?: AbortSignal,
) {
  // Sculpt the model while the worker generates the strands. Cloned limbs
  // share the same geometry, so each coat only needs to be filled once.
  const coats = new Map<Coat, T.BufferGeometry>();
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
  await plush(torso, "body", [1.105, 1.035, 0.926], [0, 1.0, 0], coats);
  await yieldToPage();
  await plush(head, "head", [1.22, 1.069, 1.01], [0, 0, 0], coats);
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

  const tie = new T.Group();
  torso.add(tie);
  const sides = [];
  const soleForm = paw.clone();
  await plush(soleForm, "paw", [0.32, 0.355, 0.242], [0, 0, 0], coats);
  const handForm = paw.clone();
  await plush(handForm, "wing", [0.32, 0.355, 0.242], [0, 0, 0], coats);
  handForm.position.y = -0.622;
  const shank = new T.Group();
  await plush(shank, "leg", [0.226, 1, 0.214], [0, 0, 0], coats);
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
    const hand = handForm.clone();
    palm.add(hand);
    wing.add(palm);
    const fingers = palm.getObjectByName("pads")!;
    // Each wrist has its own bend. Reuse geometry and shader programs.
    const pile = velvet(true, true);
    const toPalm = new T.Matrix4();
    const shoulder = pile.uniforms.shoulder.value as T.Vector3;
    const elbow = pile.uniforms.elbow.value as T.Vector3;
    // Pose code targets the hand. Resolve the arm last so even the dance
    // and high-five overrides share a fixed socket in torso coordinates.
    function fitArm() {
      wing.updateMatrix();
      palm.updateMatrix();
      toPalm.multiplyMatrices(wing.matrix, palm.matrix).invert();
      shoulder.set(sign * 0.785, 1.32, 0.29).applyMatrix4(toPalm);
      shoulder.y += 0.622;
      elbow.set(sign * 1.14, 1.18, 0.69).applyMatrix4(toPalm);
      elbow.y += 0.622;
      // Fold out at the elbow as the hand crosses the chest. Retain
      // the wrist direction where the palm meets the forearm.
      const fold = T.MathUtils.smoothstep(wing.position.z, 0.4, 0.85);
      elbow.multiplyScalar(0.78 * fold);
      elbow.y += 0.36 * (1 - 0.78 * fold);
    }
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
      tie,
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
      hand,
      posePaw,
      fitArm,
      foot,
      toePads,
      leg,
      sign,
      lid,
      pupil,
      badge,
    });
  }
  oval(tie, [0x849dff, 0xc9ef79], [0, 1.213, 1.022], [0.112, 0.115, 0.089]);
  const pin = oval(tie, "#ffcc78", [0, 1.217, 1.104], [0.063, 0.063, 0.026]);
  pin.material.metalness = 0.4;
  pin.material.roughness = 0.2;
  await yieldToPage();
  const prepared = await worker;
  for (const [part, fur] of coats) {
    signal?.throwIfAborted();
    const { points, normals, shades } =
      prepared?.[part] ?? (await makeStrands(part, yieldToPage));
    fur.setAttribute("position", new T.BufferAttribute(points, 3));
    fur.setAttribute("normal", new T.BufferAttribute(normals, 3));
    fur.setAttribute("color", new T.BufferAttribute(shades, 3));
  }
  return {
    trims,
    tie,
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
