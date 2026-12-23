import { useEffect, useRef } from 'react';
import { createBlackHolePass } from './blackHolePass';

export default function BlackHole({ paused }) {
  const canvas = useRef(null);
  const elapsed = useRef(0);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    if (!context) return;
    const pass = createBlackHolePass();
    const stage = element.closest('.descent-stage');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastFrame = 0;
    let frame;
    let visible = true;
    let width = 0;
    let height = 0;
    let seed = 32;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const stars = Array.from({ length: 230 }, () => [random(), random(), random(), random()]);
    const filaments = Array.from({ length: 340 }, () => [random(), random(), random()]);
    const start = performance.now() - elapsed.current * 1000;

    function draw(now) {
      const time = reduced.matches ? 0 : paused ? elapsed.current : (now - start) * .001;
      if (!paused && !reduced.matches) elapsed.current = time;
      const pull = paused || reduced.matches ? 0 : Number(stage?.dataset.plunge ?? 0);
      const scale = Math.min(1.2, 950 / Math.max(width, height));
      if (pass?.draw(Math.round(width * scale), Math.round(height * scale), time, pull)) {
        context.drawImage(pass.canvas, 0, 0, width, height);
        return;
      }
      context.clearRect(0, 0, width, height);
      const x = width * .54;
      const y = height * .5;
      const radius = Math.min(width * .23, height * .28);
      const halo = context.createRadialGradient(x, y, radius * .55, x, y, radius * 3);
      halo.addColorStop(0, '#9e4e24');
      halo.addColorStop(.33, '#48221756');
      halo.addColorStop(1, '#08090c00');
      context.fillStyle = halo;
      context.fillRect(0, 0, width, height);
      for (const [sx, sy, size, light] of stars) {
        const dx = ((sx + time * (.004 + size * .005)) % 1) * width - x;
        const dy = ((sy + time * (.002 + size * .002)) % 1) * height - y;
        const distance = Math.hypot(dx, dy);
        if (distance < radius) continue;
        const bend = 1 + (.075 + pull * .9) * (radius / distance) ** 2;
        context.fillStyle = 'rgba(220,228,255,' + (.12 + light * .48) * (.76 + .24 * Math.sin(time * 2 + sx * 60)) + ')';
        context.fillRect(x + dx * bend, y + dy * bend, size * 1.65 + .25, size * 1.65 + .25);
      }

      function disk(front) {
        context.save();
        context.translate(x, y);
        context.rotate(-.13 + pull * .23);
        for (const [offset, phase, intensity] of filaments) {
          const orbit = radius * (1.07 + offset * 1.75);
          const angle = phase * Math.PI + time * (.79 - offset * .34);
          const angleOnSide = angle % Math.PI + (front ? 0 : Math.PI);
          context.beginPath();
          context.ellipse(0, 0, orbit, orbit * .16, 0, angleOnSide,
            Math.min(angleOnSide + .18 + intensity * .95, front ? Math.PI : Math.PI * 2));
          context.strokeStyle = 'hsla(' + (19 + intensity * 26) + ', 95%, ' +
            (43 + intensity * 43) + '%, ' + ((1 - offset) * (.09 + intensity * .47)) + ')';
          context.lineWidth = .45 + intensity * 1.25;
          context.stroke();
        }
        context.restore();
      }

      disk(false);
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = '#020203';
      context.fill();
      context.save();
      context.translate(x, y);
      context.rotate(-.13 + pull * .23);
      for (let side = 0; side < 2; side++) {
        for (let layer = 0; layer < 32; layer++) {
          const ratio = layer / 32;
          context.beginPath();
          context.ellipse(0, 0, radius * (1 + ratio * .21),
            radius * (1 + ratio * (side ? .13 : .33)), 0,
            side ? 0 : Math.PI, side ? Math.PI : 2 * Math.PI);
          context.strokeStyle = 'hsla(' + (43 - ratio * 26) +
            ',100%, ' + (84 - ratio * 32) + '%, ' + ((1 - ratio) * (side ? .18 : .34)) + ')';
          context.lineWidth = 1.4;
          context.stroke();
        }
      }
      context.restore();
      disk(true);
    }

    function loop(now) {
      if (!visible || stage?.hasAttribute('data-inside') || paused || reduced.matches) return;
      if (now - lastFrame >= 33) {
        draw(now);
        lastFrame = now;
      }
      frame = requestAnimationFrame(loop);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (stage?.hasAttribute('data-inside')) return;
      draw(performance.now());
      if (visible && !paused && !reduced.matches) frame = requestAnimationFrame(loop);
    }
    function resize() {
      const ratio = Math.min(devicePixelRatio, 1.6);
      width = element.clientWidth;
      element.dataset.ready = 'true';
      height = element.clientHeight;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      sync();
    }
    const visibility = new MutationObserver(sync);
    if (stage) visibility.observe(stage, { attributes: true, attributeFilter: ['data-inside'] });
    const size = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize();
    size.observe(element);
    intersection.observe(element);
    reduced.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      pass?.dispose();
      intersection.disconnect();
      reduced.removeEventListener('change', sync);
    };
  }, [paused]);

  return <canvas className="orbit-canvas" ref={canvas} aria-hidden="true" />;
}
