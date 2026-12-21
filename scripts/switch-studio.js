import * as T from "three";
import { createPenguin } from "../src/app/(site)/_modules/penguinModel";

// Orthographic miniature, supersampled to keep the eyes, fur and bow sharp.
export async function render() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(264, 264);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.02, 2.02, 3.64, -0.4, 0.1, 30);
  camera.position.set(0, 1.22, 10);
  camera.rotation.x = -0.122;
  const key = new T.DirectionalLight(0xfff6e9, 2.3);
  key.position.set(-4, 6, 5);
  const rim = new T.DirectionalLight(0xe2eaff, 2.5);
  rim.position.set(3, 4, -4);
  const { root, torso, head, sides, bill, chin, trims } = await createPenguin();
  scene.add(root, key, rim, new T.HemisphereLight(0xffffff, 0xd6dcef, 1.96));
  const frames = [];
  for (const night of [false, true]) {
    for (let i = 0; i <= 20; i++) {
      const ramp = (a, b) => T.MathUtils.smoothstep(i, a, b);
      const bump = (a, b, c) => ramp(a, b) * (1 - ramp(b, c));
      const pull = bump(7, 10, 12);
      const reach = bump(2, 7, 13);
      const hop = bump(10, 14, 18);
      const crouch = bump(0, 3, 5) + pull + 0.72 * bump(16, 18, 20);
      const step = bump(3, 5, 7);
      const turn = ramp(10, 19);
      const tone = night ? 1 - ramp(9, 15) : ramp(9, 15);
      for (const [color, day, dark] of trims)
        color.setHex(day).lerp(new T.Color(dark), tone);
      root.rotation.y =
        0.13 + 0.34 * reach + 0.3 * step + 0.58 * hop - 0.26 * turn;
      torso.scale.y = 1 - 0.14 * crouch + 0.055 * hop;
      torso.rotation.z = -0.11 * reach + 0.095 * hop;
      head.rotation.set(
        -0.15 * bump(0, 3, 10) + 0.16 * pull,
        -0.08 + 0.49 * bump(0, 4, 12) - 0.3 * hop + 0.16 * turn,
        -0.17 * bump(0, 3, 6) + 0.11 * hop,
      );
      chin.position.y = -0.252 - 0.08 * hop;
      bill.position.y = -0.201 + 0.032 * hop;
      for (const {
        wing,
        foot,
        leg,
        palm,
        posePaw,
        fitArm,
        sign,
        lid,
        eye,
      } of sides) {
        const hand = sign > 0 ? reach : 0.24 * step;
        wing.position.set(0.9 * sign, 1.38, 0.28 + 0.23 * hand);
        wing.rotation.set(
          -0.21 - 0.24 * hand,
          0,
          sign * (0.53 + 1.92 * hand - 0.38 * pull + 1.23 * hop),
          "YXZ",
        );
        wing.scale.y = 1 + 0.22 * hand;
        palm.rotation.x = 0.03;
        posePaw(Math.max(hand, hop), 0.65 * (1 - hand) * (1 - hop));
        fitArm();
        const kick = sign > 0 ? step : hop;
        foot.position.set(0.43 * sign, 0.145 + 0.2 * kick, 0.34 + 0.34 * kick);
        foot.rotation.x = -0.5 * kick;
        leg.position.set(0.43 * sign, 0.31, 0.28);
        leg.scale.y = 0.22;
        lid.visible = hop > 0.64 || pull > 0.9;
        eye.visible = !lid.visible;
        eye.scale.set(1.13, 1.14 - 0.89 * bump(1, 2, 3), 1);
      }
      renderer.render(scene, camera);
      frames.push(renderer.domElement.toDataURL());
    }
  }
  renderer.dispose();
  return frames;
}
