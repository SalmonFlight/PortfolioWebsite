import { createShaderPass } from './createShaderPass';

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float plunge;
out vec4 pixel;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

float turbulence(vec2 p) {
  return noise(p) * .55 + noise(p * 2.03) * .27 + noise(p * 4.12) * .12 +
    noise(p * 8.18) * .06;
}

vec3 stars(vec2 p, float density, float seed) {
  vec2 grid = p * density;
  vec2 cell = floor(grid);
  vec2 spot = vec2(hash(cell + seed), hash(cell + seed + 17.1)) * .8 + .1;
  float size = hash(cell + seed + 54.0);
  float d = length(fract(grid) - spot);
  float twinkle = .71 + .29 * sin(time * (1.15 + size * 2.0) + hash(cell + seed + 71.0) * 6.283);
  float pixelWidth = density / min(resolution.x * .23, resolution.y * .28);
  float core = 1.0 - smoothstep(.018, .059 + size * .041 + pixelWidth * .40, d);
  float scatteredLight = exp(-d * 14.0) * .15;
  return mix(vec3(.72,.80,1.0), vec3(1.0,.86,.69), size) *
    (core + scatteredLight) * pow(size, 7.0) * .75 * twinkle;
}

float gas(float radius, float angle, float speed) {
  float phase = angle - time * speed;
  vec2 spin = vec2(cos(phase), sin(phase));
  vec2 flow = spin * (3.6 + radius * 2.4) + vec2(radius * 19.0, radius * 4.8);
  float billows = turbulence(flow);
  float fine = noise(spin * 28.0 + vec2(radius * 218.0, radius * 3.0));
  float threads = mix(noise(spin * 12.0 + vec2(radius * 126.0, radius * 7.0)), fine, .32);
  float knots = pow(.5 + .5 * cos(phase * 4.0 + radius * 5.4), 7.0);
  return (.21 + pow(billows, 2.2) * 2.0 + knots * .40) * (.58 + .42 * threads);
}

vec3 tidalStreaks(vec2 p, float pull) {
  float radius = length(p);
  float angle = atan(p.y, p.x) / 6.2831853 + .5;
  float ray = floor(angle * 146.0);
  float rail = fract(angle * 146.0);
  float seed = hash(vec2(ray, 9.31));
  float strand = 1.0 - smoothstep(.045, .26, abs(rail - .5));
  float head = fract(radius * .34 + seed * 7.0 - pull * 1.8);
  float tail = smoothstep(.03, .48, head) * (1.0 - smoothstep(.48, .75, head));
  float envelope = smoothstep(1.02, 1.72, radius) * (1.0 - smoothstep(2.8, 5.7, radius));
  vec3 light = mix(vec3(.30,.43,.64), vec3(.95,.65,.36), seed);
  return light * strand * tail * pow(seed, 7.0) * envelope * pull * .64;
}

void main() {
  float unit = min(resolution.x * .23, resolution.y * .28);
  vec2 p = (gl_FragCoord.xy - resolution * vec2(.54, .50)) / unit;
  p = mat2(.986, -.167, .167, .986) * p;
  // Twist and stretch the image around the same point used by the camera zoom.
  float initialRadius = length(p);
  float pullField = exp(-.63 * initialRadius);
  float twist = plunge * (.12 + 1.12 * pullField);
  float c = cos(twist);
  float s = sin(twist);
  p = mat2(c, -s, s, c) * p;
  p *= 1.0 - plunge * .44 * pullField;
  p.y *= 1.0 + plunge * .28 * exp(-initialRadius * .32);
  float r = length(p);
  float angle = atan(p.y, p.x);
  float shadow = smoothstep(.965, .998, r);
  // Artistic screen-space lensing. Bend the star field more strongly near the shadow.
  vec2 radial = p / max(r, .001);
  float bend = .20 / max(r, .99) + .35 * exp(-4.0 * max(0.0, r - 1.0));
  vec2 warp = p - radial * bend;
  vec2 drift = vec2(time * .019, -time * .010);
  vec3 color = vec3(.003, .004, .008);
  float dust = turbulence(warp * 1.48 + vec2(-.7, 2.1));
  float band = exp(-abs(warp.y + warp.x * .34 + .76) * 1.45);
  color += vec3(.025,.023,.024) * dust * band;
  color += stars(warp + drift, 12.0, 22.0);
  color += stars(warp + drift * .53, 27.0, 8.6) * .31;
  if (plunge > .001) color += tidalStreaks(p, plunge);
  float halo = exp(-2.8 * abs(r - 1.05));
  color += vec3(.044, .018, .009) * halo;
  color *= shadow;

  float elliptical = length(vec2(p.x, p.y / .155));
  float phi = atan(p.y / .155, p.x);
  float disk = smoothstep(.97, 1.3, elliptical) *
    (1.0 - smoothstep(1.30, 3.28, elliptical));
  float front = 1.0 - smoothstep(-.009, .022, p.y);
  float flow = gas(elliptical, phi, .70 / max(.8, elliptical));
  float beam = mix(.62, 1.42, smoothstep(-1.5, 1.35, p.x));
  float emission = disk * max(shadow, front) * flow * beam;
  vec3 gasColor = mix(vec3(1.0,.37,.12), vec3(1.0,.78,.49), exp(-max(0.0, elliptical - 1.06) * 1.2));
  color += gasColor * emission * .82;
  color += vec3(1.0,.91,.74) * pow(emission, 2.65) * .84;
  color += vec3(.10,.029,.012) * exp(-abs(p.y + .075) * 8.8)
    * (1.0 - smoothstep(1.1, 3.5, abs(p.x))) * max(shadow, front * smoothstep(.015, .11, -p.y));

  float lensR = length(vec2(p.x, p.y / mix(1.15, 1.30, smoothstep(-.05, .13, p.y))));
  float lens = smoothstep(.93, 1.02, lensR) * (1.0 - smoothstep(1.05, 1.36, lensR));
  lens *= gas(lensR, angle + lensR * 2.0, .34) * shadow;
  lens *= mix(.52, 1.35, smoothstep(-.45, .64, p.y)) * beam;
  color += vec3(1.0,.53,.25) * lens * .78;
  color += vec3(1.0,.84,.62) * pow(lens, 2.5) * .79;
  color += vec3(1.0,.41,.19) * exp(-abs(r - 1.0) * 116.0) * .49 * beam;
  float innerGlow = exp(-abs(lensR - 1.13) * 11.0) * shadow;
  color += vec3(.071,.039,.022) * innerGlow * beam;
  color = 1.0 - exp(-color * (1.5 + plunge * .46));
  pixel = vec4(pow(color, vec3(.89)), 1.0);
}
`;

export function createBlackHolePass() {
  return createShaderPass(fragment);
}
