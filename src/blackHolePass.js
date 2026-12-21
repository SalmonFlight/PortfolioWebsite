const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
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
  return mix(vec3(.72,.80,1.0), vec3(1.0,.79,.59), size) *
    (1.0 - smoothstep(.012, .071 + size * .044, d)) * pow(size, 6.0) * .92 * twinkle;
}

float gas(float radius, float angle, float speed) {
  float phase = angle - time * speed;
  vec2 spin = vec2(cos(phase), sin(phase));
  vec2 flow = spin * (3.6 + radius * 2.4) + vec2(radius * 19.0, radius * 4.8);
  float billows = turbulence(flow);
  float threads = noise(spin * 12.0 + vec2(radius * 126.0, radius * 7.0));
  float knots = pow(.5 + .5 * cos(phase * 4.0 + radius * 5.4), 7.0);
  return (.21 + pow(billows, 2.2) * 2.0 + knots * .40) * (.58 + .42 * threads);
}

void main() {
  float unit = min(resolution.x * .23, resolution.y * .28);
  vec2 p = (gl_FragCoord.xy - resolution * vec2(.54, .50)) / unit;
  p = mat2(.986, -.167, .167, .986) * p;
  float r = length(p);
  float angle = atan(p.y, p.x);
  float shadow = smoothstep(.965, .998, r);
  vec2 warp = p * (1.0 - .22 / max(1.0, r * r));
  vec3 color = vec3(.004, .005, .009);
  color += stars(warp + vec2(time * .024, -time * .015), 13.0, 22.0) * shadow;
  color += stars(warp + vec2(time * .011, -time * .006), 29.0, 8.6) * shadow * .37;
  float halo = exp(-2.5 * abs(r - 1.05)) * shadow;
  color += vec3(.075, .025, .012) * halo;
  color *= shadow;

  float elliptical = length(vec2(p.x, p.y / .155));
  float phi = atan(p.y / .155, p.x);
  float disk = smoothstep(.97, 1.3, elliptical) *
    (1.0 - smoothstep(1.30, 3.28, elliptical));
  float front = 1.0 - smoothstep(-.009, .022, p.y);
  float flow = gas(elliptical, phi, .70 / max(.8, elliptical));
  float beam = mix(.54, 1.6, smoothstep(-1.4, 1.2, p.x));
  float emission = disk * max(shadow, front) * flow * beam;
  color += vec3(1.0,.42,.14) * emission * .61;
  color += vec3(1.0,.78,.50) * pow(emission, 2.35) * 1.23;
  color += vec3(.10,.029,.012) * exp(-abs(p.y + .075) * 8.8)
    * (1.0 - smoothstep(1.1, 3.5, abs(p.x))) * max(shadow, front * smoothstep(.015, .11, -p.y));

  float lensR = length(vec2(p.x, p.y / mix(1.15, 1.30, smoothstep(-.05, .13, p.y))));
  float lens = smoothstep(.93, 1.02, lensR) * (1.0 - smoothstep(1.05, 1.36, lensR));
  lens *= gas(lensR, angle + lensR * 2.0, .34) * shadow;
  lens *= mix(.52, 1.35, smoothstep(-.45, .64, p.y)) * beam;
  color += vec3(1.0,.53,.25) * lens * .78;
  color += vec3(1.0,.78,.52) * pow(lens, 2.5) * .66;
  color += vec3(1.0,.41,.19) * exp(-abs(r - 1.0) * 116.0) * .49 * beam;
  color = 1.0 - exp(-color * 1.54);
  pixel = vec4(pow(color, vec3(.89)), 1.0);
}
`;

export function createBlackHolePass() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    gl.deleteShader(shader);
    return null;
  }
  const vert = compile(gl.VERTEX_SHADER, vertex);
  const frag = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  const resolution = gl.getUniformLocation(program, 'resolution');
  const time = gl.getUniformLocation(program, 'time');
  return {
    canvas,
    draw(width, height, seconds) {
      if (gl.isContextLost() || width < 1 || height < 1) return false;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dispose() {
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
