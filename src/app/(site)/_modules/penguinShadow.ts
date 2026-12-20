import * as T from "three";

// A single translucent floor receives the body and both feet. Projecting
// the individual contacts avoids a shadow-map pass over every fur strand.
export function createShadow(scene: T.Scene, torso: T.Group, feet: T.Group[]) {
  const body = new T.Vector3();
  const left = new T.Vector3();
  const right = new T.Vector3();
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      body: { value: body },
      left: { value: left },
      right: { value: right },
      night: { value: 0 },
    },
    vertexShader: `
      varying vec2 floorXZ;
      void main() {
        vec4 world = modelMatrix * vec4(position,1.);
        floorXZ = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      varying vec2 floorXZ;
      uniform vec3 body, left, right;
      uniform float night;
      float footprint(vec3 foot) {
        float h = max(0.,foot.y-.21);
        vec2 d = (floorXZ-foot.xz-vec2(.0,.045))/(vec2(.42,.51)+.55*h);
        return exp(-1.45*dot(d,d)-6.*h);
      }
      void main(){
        float air = max(0.,body.y-.97);
        vec2 d = (floorXZ-body.xz-vec2(.18,-.14))/(vec2(1.24,.94)+.25*air);
        float shade = .34*exp(-1.28*dot(d,d)-1.8*air);
        float feet = max(footprint(left),footprint(right));
        float alpha = (shade+.64*feet)*mix(.79,1.29,night);
        gl_FragColor = vec4(mix(vec3(.009,.015,.045),vec3(0.),night),alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(5.5, 5.5), material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.005;
  plane.renderOrder = -2;
  scene.add(plane);
  return {
    update(night: number) {
      torso.localToWorld(body.set(0, 1, 0));
      feet[0].localToWorld(left.set(0, 0, 0.19));
      feet[1].localToWorld(right.set(0, 0, 0.19));
      material.uniforms.night.value = night;
    },
    dispose() {
      plane.geometry.dispose();
      material.dispose();
    },
  };
}
