import * as T from "three";

export type TouchZone =
  | "feet"
  | "headphones"
  | "beak"
  | "head"
  | "belly"
  | "left"
  | "right";

// Pick the visible surface in the current pose. Skip individual fur strands
// and let accessories (including the rocket and cap) retain their own action.
export function createPicker(
  root: T.Group,
  camera: T.Camera,
  canvas: HTMLCanvasElement,
  bill: T.Mesh,
) {
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const tip = new T.Vector3();
  const surfaces: T.Mesh[] = [];
  return (event: MouseEvent): TouchZone | undefined => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
    // The guide adds hand-held props on first visit. Pick only what is
    // visible at the instant of the tap, including those new surfaces.
    surfaces.length = 0;
    root.traverseVisible((object) => {
      if (object instanceof T.Mesh && object.geometry.name !== "coat")
        surfaces.push(object);
    });
    const hit = ray.intersectObjects(surfaces, false)[0];
    for (let node: T.Object3D | null = hit?.object; node; node = node.parent) {
      if (node.userData.zone === "head") {
        // Give the tiny moving beak a finger-sized target on the face.
        bill.getWorldPosition(tip).project(camera);
        const dx = ((pointer.x - tip.x) * rect.width) / 2;
        const dy = ((pointer.y - tip.y) * rect.height) / 2;
        if (Math.hypot(dx, dy) < Math.max(13, rect.width * 0.055))
          return "beak";
      }
      if (node.userData.zone) return node.userData.zone;
      if (node.userData.action) return;
    }
    // Slightly enlarge the outer flipper edges for thumbs on small screens.
    if (
      !hit &&
      Math.abs(pointer.y + 0.24) < 0.23 &&
      Math.abs(pointer.x) > 0.4 &&
      Math.abs(pointer.x) < 0.72
    )
      return pointer.x < 0 ? "left" : "right";
  };
}
