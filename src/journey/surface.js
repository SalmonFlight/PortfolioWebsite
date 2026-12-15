import { PlaneGeometry } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// A single low-resolution reflection pass covers both the harbour and wet street.
export function wetGround(compact) {
  const base = Reflector.ReflectorShader
  const surface = new Reflector(new PlaneGeometry(1250, 1200), {
    textureWidth: compact ? 384 : 768, textureHeight: compact ? 256 : 512,
    multisample: 0,
    shader: {
      ...base,
      uniforms: { ...base.uniforms, time: { value: 0 } },
      vertexShader: 'varying vec2 coords;\n' + base.vertexShader.replace('void main() {',
        'void main() { coords = (modelMatrix * vec4(position,1.)).xz;'),
      fragmentShader: `
        varying vec2 coords;
        varying vec4 vUv;
        uniform sampler2D tDiffuse;
        uniform float time;
        float hash(vec2 p) {
          vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
          a += dot(a, a.yzx + 33.33);
          return fract((a.x+a.y)*a.z);
        }
        void main() {
          vec2 uv = vUv.xy / vUv.w;
          float water = step(45.,coords.y);
          float grain = hash(floor(coords * vec2(8.,36.)));
          float ripple = sin(coords.y*2.+time*2.+sin(coords.x*1.5)) +
                         sin(coords.y*1.2-time+coords.x*.8);
          float rough = sin(coords.y*4. + sin(coords.x*2. + time) + time) * .5;
          uv.y += water * (.009*ripple + .028*rough) + .006*(grain-.5);
          uv.x += .003*rough + water*.002*ripple;
          vec2 spread = vec2(.001, .005 + water*.005);
          vec3 light = texture2D(tDiffuse, uv).rgb * .4 +
                       texture2D(tDiffuse, uv + spread).rgb * .3 +
                       texture2D(tDiffuse, uv - spread).rgb * .3;
          vec3 asphalt = vec3(.008,.012,.022) * (.25 + grain);
          vec3 result = asphalt + light * mix(.22 + .1*grain,.58, water);
          gl_FragColor = vec4(result,1.);
          #include <colorspace_fragment>
        }`
    }
  })
  surface.rotation.x = -Math.PI / 2
  return surface
}
