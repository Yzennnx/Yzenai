import {THREE} from '../../tools/remotion/scene-runtime.js';

export function buildWater() {
  const uniforms = {
    time: {value: 0},
    shoulder: {value: -9},
    surge: {value: 0},
  };
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 24, 158, 100),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float time;
        uniform float shoulder;
        uniform float surge;
        varying vec3 world;
        void main() {
          vec3 p = position;
          vec2 delta = vec2(p.x - shoulder, 5.0 - p.y);
          float wake = exp(-dot(delta * vec2(.29, .7), delta * vec2(.29, .7)));
          p.z += .041 * sin(p.x * 2.3 + p.y * 3.5 - time * 2.5);
          p.z += .032 * cos(p.y * 5.0 - p.x * .7 + time * 3.3);
          p.z += surge * wake * (.13 + .09 * sin(length(delta * vec2(.74, 1.6)) * 6.5 - time * 7.0));
          world = (modelMatrix * vec4(p, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform float shoulder;
        uniform float surge;
        varying vec3 world;
        void main() {
          vec2 p = world.xz;
          float d = length((p - vec2(shoulder, 0.0)) * vec2(.70, 1.55));
          float wake = exp(-d * .44) * surge;
          float current = sin(3.2 * p.x - 4.0 * p.y - time * 3.0);
          float crossWave = sin(7.0 * p.y + 1.4 * p.x + 1.7 * current - time * 3.8);
          float detail = sin(p.x * 15.0 + p.y * 19.0 - time * 6.1);
          float ring = sin(d * 8.1 - time * 8.9 + .65 * crossWave);
          vec3 viewDir = normalize(cameraPosition - world);
          float fresnel = pow(1.0 - abs(viewDir.y), 2.4);
          vec3 color = mix(vec3(.016, .093, .133), vec3(.065, .24, .29), fresnel);
          float ribbons = pow(max(0.0, .68 * crossWave + .32 * current), 6.0);
          float lampPattern = pow(.5 + .5 * sin(1.83 * p.x + .25 * crossWave), 14.0);
          float reflection = lampPattern * exp(-abs(p.y + 1.9) * .43);
          color += vec3(.16, .36, .41) * ribbons * (.27 + reflection * 1.8);
          color += vec3(.46, .72, .73) * reflection * pow(max(crossWave, 0.0), 8.0) * .56;
          float foam = smoothstep(.64, .98, .70 * ring + .2 * crossWave + .1 * detail)
            * wake * smoothstep(.14, .68, d);
          color = mix(color, vec3(.70, .86, .83), foam * .91);
          gl_FragColor = vec4(color, clamp(.25 + .40 * fresnel + .28 * foam, 0.0, 1.0));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  surface.position.z = 5;
  surface.renderOrder = 4;
  return {surface, uniforms};
}
