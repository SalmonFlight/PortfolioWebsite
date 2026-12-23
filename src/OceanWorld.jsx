import { useEffect, useRef } from 'react';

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

float fbm(vec2 p) {
  return .54 * noise(p) + .26 * noise(p * 2.03) + .13 * noise(p * 4.11) + .07 * noise(p * 8.5);
}

vec3 waveSlope(vec2 p, vec2 frequency, float speed, float amplitude) {
  float phase = dot(p, frequency) - time * speed;
  return amplitude * vec3(sin(phase), frequency * cos(phase));
}

vec3 swell(vec2 p, float detail) {
  return waveSlope(p, vec2(.41, 1.28), .58, .24) +
    waveSlope(p, vec2(-1.47, .77), .40, .12) +
    waveSlope(p, vec2(2.80, 4.04), 1.25, .043 * detail) +
    waveSlope(p, vec2(-4.1, 7.2), 2.1, .009 * detail);
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  vec2 p = vec2((uv.x - .5) * resolution.x / resolution.y, uv.y - .46);
  float cloud = fbm(vec2(p.x * 2.0, p.y * 6.3 + .5) + vec2(-time * .013, 0));
  vec3 blue = vec3(.16, .23, .28);
  vec3 haze = vec3(.57, .65, .66);
  vec3 color = mix(haze, blue, smoothstep(-.03, .6, p.y));
  color -= vec3(.26, .28, .28) * smoothstep(.36, .93, cloud);
  color += exp(-length(vec2((p.x + .44) * 1.16, p.y - .18)) * 4.4) * vec3(.29,.24,.16);

  // A broad moving front reads as a ridge at a distance, with spray spilling over the crest.
  float front = p.x - .37 + time * .008;
  float ridge = .119 + .213 * exp(-pow(front * .74, 2.0))
    + .037 * fbm(vec2(p.x * 4.5 - time * .06, 3.3));
  float edge = p.y - ridge;
  float face = smoothstep(-.012, .026, p.y) * (1.0 - smoothstep(-.004, .009, edge));
  float depth = smoothstep(0.0, ridge, p.y);
  float bands = fbm(vec2(p.x * 23.0 - depth * 6.5, depth * 6.8 + time * .14));
  float faceLight = smoothstep(.26, .91, bands);
  vec3 wave = mix(vec3(.36,.44,.45), vec3(.084,.15,.19), depth);
  wave += vec3(.17,.22,.22) * faceLight * (.37 + depth * .63);
  wave += vec3(.10,.13,.14) * exp(-abs(edge + .049) * 24.0);
  color = mix(color, wave, face * (.61 + depth * .31));

  float foam = fbm(vec2(p.x * 28.0 - time * .063, edge * 94.0 + time * .31));
  float crest = exp(-abs(edge + .007) * 49.0) * smoothstep(.23,.71,foam);
  float spray = exp(-max(0.0, edge) * 28.0) *
    smoothstep(-.032, .004, edge) * smoothstep(.41,.78,foam);
  color = mix(color, vec3(.69,.76,.74), clamp(crest * .59 + spray * .39, 0.0, .68));

  if (p.y < 0.0) {
    float distance = .96 / max(.012, -p.y);
    vec2 plane = vec2(p.x, 1.0) * distance;
    float detail = 1.0 - smoothstep(11.0, 29.0, distance);
    vec3 surface = swell(plane, detail);
    vec3 normal = normalize(vec3(-surface.y, 1.0, -surface.z));
    vec3 view = normalize(vec3(-p.x, -p.y, -1.0));
    vec3 reflected = reflect(-view, normal);
    float fresnel = .02 + .98 * pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 5.0);
    vec3 water = mix(vec3(.052,.103,.121), vec3(.35,.44,.47), fresnel);
    float reflectedCloud = fbm(vec2(reflected.x * 2.3 + plane.x * .045, reflected.y * 6.0));
    water *= .74 + reflectedCloud * .57;
    float silver = pow(max(0.0, dot(reflected, normalize(vec3(-.46,.19,-.86)))), 23.0);
    water += silver * vec3(.60,.55,.43);
    float ripple = noise(plane * vec2(9.0, 15.0) + time * vec2(.03, -.23));
    water += smoothstep(.69,.96,ripple) * max(0.0, surface.x) * detail * .13;
    float horizonFog = smoothstep(7.0, 48.0, distance);
    color = mix(water, mix(haze, vec3(.35,.44,.47), .55), horizonFog * .91);
  }
  float vignette = 1.0 - .26 * smoothstep(.25, .75, length(uv - .5));
  pixel = vec4(clamp(color * vignette + (hash(gl_FragCoord.xy) - .5) * .025, 0.0, 1.0), 1.0);
}
`;

export default function OceanWorld({ paused }) {
  const surface = useRef(null);

  useEffect(() => {
    const canvas = surface.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let pass;
    const gate = canvas.closest('.ocean-gate');
    const flight = canvas.closest('.library-flight');
    let intersecting = false;
    let visible = false;
    let disposed = false;
    let loading = false;
    let lastFrame = 0;

    function draw(now) {
      frame = 0;
      if (!visible || !pass) return;
      const still = paused || reduced.matches;
      if (still || now - lastFrame >= 32) {
        if (pass.draw(canvas.width, canvas.height, still ? 0 : now * .001)) {
          context.drawImage(pass.canvas, 0, 0);
          canvas.dataset.ready = 'true';
        } else {
          canvas.removeAttribute('data-ready');
        }
        lastFrame = now;
      }
      if (!still) frame = requestAnimationFrame(draw);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      if (visible && pass) frame = requestAnimationFrame(draw);
    }

    function resize() {
      const scale = Math.min(devicePixelRatio, 1.25, 1100 / Math.max(1, canvas.clientWidth));
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      schedule();
    }

    function syncVisibility() {
      visible = intersecting && (gate.hasAttribute('data-gate') ||
        flight.dataset.static === 'true' || paused || reduced.matches);
      if (visible && !pass && !loading) {
        loading = true;
        import('./createShaderPass').then(({ createShaderPass }) => {
          if (disposed) return;
          pass = createShaderPass(fragment);
          resize();
        }).catch(() => {});
      }
      schedule();
    }
    const intersection = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      syncVisibility();
    });
    const gateState = new MutationObserver(syncVisibility);
    gateState.observe(gate, { attributes: true, attributeFilter: ['data-gate'] });
    gateState.observe(flight, { attributes: true, attributeFilter: ['data-static'] });
    const size = new ResizeObserver(resize);
    intersection.observe(canvas);
    size.observe(canvas);
    reduced.addEventListener('change', syncVisibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      intersection.disconnect();
      gateState.disconnect();
      size.disconnect();
      reduced.removeEventListener('change', syncVisibility);
      pass?.dispose();
    };
  }, [paused]);

  return (
    <section className="ocean-world" aria-label="Ocean world">
      <canvas ref={surface} aria-hidden="true" />
    </section>
  );
}
