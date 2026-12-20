import * as T from "three";

// An orthographic studio reflection. Evaluate the two softboxes and a floor
// bounce from the view-space normal so the light sweeps across the moving shell.
// The transparent front face lets the badge and trim show through in one pass.
function crystal(tint: T.Color) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tint: { value: tint } },
    vertexShader: `
      varying vec3 viewNormal;
      void main() {
        viewNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 viewNormal;
      uniform vec3 tint;
      void main() {
        vec3 n = normalize(viewNormal);
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        float rim = pow(1. - max(n.z,0.), 2.);
        float key = smoothstep(.61,.72, r.y - .24*r.x)
                  * (1. - smoothstep(.79,.84, r.y - .24*r.x))
                  * smoothstep(-.4,.4, r.z - r.x);
        float strip = smoothstep(.91,.98, dot(r, normalize(vec3(.9,.42,.34))));
        float bounce = smoothstep(.46,.96,-r.y);
        float shine = key*.87 + strip*.94;
        vec3 body = mix(tint,vec3(.7,.9,1.),rim*.78 + bounce*.28);
        gl_FragColor = vec4(mix(body, vec3(1.), shine),
                            clamp(.14 + rim*.72 + shine + bounce*.18,0.,1.));
        #include <colorspace_fragment>
      }`,
  });
}

export function headphones(head: T.Group, trims: [T.Color, number, number][]) {
  const tint = new T.Color();
  trims.push([tint, 0x609dff, 0xbbff86]);
  const glass = crystal(tint);
  const enamel = new T.MeshStandardMaterial({
    roughness: 0.29,
    metalness: 0.21,
  });
  trims.push([enamel.color, 0x4367ef, 0xa3d547]);
  const pad = new T.MeshStandardMaterial({ color: 0x172337, roughness: 0.76 });
  const alloy = new T.MeshStandardMaterial({
    color: 0xd5e6f8,
    metalness: 0.36,
    roughness: 0.24,
  });
  const arc = new T.CatmullRomCurve3(
    Array.from({ length: 41 }, (_, i) => {
      const angle = (Math.PI * i) / 40;
      return new T.Vector3(
        1.261 * Math.cos(angle),
        1.134 * Math.sin(angle),
        -0.026,
      );
    }),
  );
  const band = new T.Group();
  band.userData.zone = "headphones";
  head.add(band);
  const tube = new T.TubeGeometry(arc, 72, 1, 20, false);
  // Keep the same centreline for the glass, coloured core and piping.
  function rail(
    radius: number,
    depth: number,
    offset: number,
    material: T.Material,
  ) {
    const geo = tube.clone();
    const v = geo.attributes.position,
      n = geo.attributes.normal;
    for (let i = 0; i < v.count; i++) {
      v.setXYZ(
        i,
        v.getX(i) + (radius - 1) * n.getX(i),
        v.getY(i) + (radius - 1) * n.getY(i),
        v.getZ(i) + (depth - 1) * n.getZ(i) + offset,
      );
    }
    geo.computeVertexNormals();
    band.add(new T.Mesh(geo, material));
  }
  rail(0.086, 0.14, 0, enamel);
  rail(0.019, 0.019, 0.14, alloy);
  rail(0.111, 0.187, 0, glass);

  const oval = new T.SphereGeometry(1, 48, 32);
  const ring = new T.TorusGeometry(1, 0.048, 10, 64);
  const sparkle = new T.Shape();
  sparkle.moveTo(0, 0.181);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const x = Math.cos(a),
      y = Math.sin(a);
    sparkle.bezierCurveTo(
      -0.049 * y,
      0.049 * x,
      0.049 * x,
      -0.049 * y,
      0.181 * x,
      -0.181 * y,
    );
  }
  const emblem = new T.ExtrudeGeometry(sparkle, {
    depth: 0.009,
    bevelThickness: 0.004,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  return (sign: number) => {
    const cup = new T.Group();
    band.add(cup);
    cup.position.set(sign * 1.17, -0.024, 0.075);
    cup.rotation.y = sign * (Math.PI / 2 - 0.55);
    cup.rotation.x = 0.085;
    cup.rotation.z = sign * 0.135;
    function layer(
      material: T.Material,
      z: number,
      w: number,
      h: number,
      depth: number,
      geo: T.BufferGeometry = oval,
    ) {
      const mesh = new T.Mesh(geo, material);
      mesh.scale.set(w, h, depth);
      mesh.position.z = z;
      cup.add(mesh);
    }
    layer(pad, 0.002, 0.461, 0.485, 0.2);
    layer(enamel, 0.116, 0.449, 0.47, 0.178);
    layer(alloy, 0.205, 0.372, 0.396, 0.43, ring);
    layer(pad, 0.21, 0.367, 0.389, 0.106);
    layer(enamel, 0.254, 0.333, 0.355, 0.086);
    layer(alloy, 0.302, 0.27, 0.291, 0.17, ring);
    const badge = new T.Mesh(
      emblem,
      new T.MeshStandardMaterial({ color: 0xfff6db, roughness: 0.23 }),
    );
    badge.position.z = 0.341;
    cup.add(badge);
    layer(glass, 0.215, 0.408, 0.431, 0.19);
    return badge;
  };
}
