import { useEffect, useRef, useState } from 'react';
import useReducedMotion from './useReducedMotion';
import harbour from '../../assets/harbour.webp';

// Cloud corridors in the panorama, measured at 1000px wide. Leave the
// foreground towers between corridors outside the moving part of the image.
const corridors = [
  { x: 572, y: 127, width: 65, height: 15, slope: 0, speed: 5 },
  { x: 697, y: 130, width: 40, height: 12, slope: -0.12, speed: 4 },
  { x: 749, y: 177, width: 24, height: 18, slope: 0.16, speed: 3 },
  { x: 857, y: 153, width: 34, height: 20, slope: -0.42, speed: 4 },
  { x: 959, y: 130, width: 32, height: 20, slope: -0.65, speed: 4 },
  { x: 694, y: 284, width: 34, height: 21, slope: -0.42, speed: 3 },
  { x: 843, y: 306, width: 32, height: 16, slope: -0.38, speed: 4 },
];

function prepareCloud(cloud, scale) {
  const { x, y, width, height, slope } = cloud;
  const left = Math.floor((x - width) * scale);
  const top = Math.floor((y - height - width * Math.abs(slope)) * scale);
  const mask = document.createElement('canvas');
  mask.width = Math.ceil(2 * (x * scale - left));
  mask.height = Math.ceil(2 * (y * scale - top));
  const ctx = mask.getContext('2d');
  ctx.translate(x * scale - left, y * scale - top);
  ctx.scale(scale, scale);
  ctx.transform(width, width * slope, 0, height, 0, 0);
  const feather = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  feather.addColorStop(0, 'black');
  feather.addColorStop(0.48, 'black');
  feather.addColorStop(1, 'transparent');
  ctx.fillStyle = feather;
  ctx.fillRect(-1, -1, 2, 2);
  const patch = mask.cloneNode();
  return { ...cloud, left, top, mask, patch, context: patch.getContext('2d') };
}

function animateClouds(canvas, image, clock) {
  const ctx = canvas.getContext('2d');
  const scale = canvas.width / 1000;
  const clouds = corridors.map(cloud => prepareCloud(cloud, scale));
  let last = performance.now();
  let frame;

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30) return;
    clock.current += Math.min(now - last, 100) / 1000;
    last = now;
    for (const cloud of clouds) {
      const { x, width, slope, speed, context, patch, mask, left, top } = cloud;
      const w = patch.width;
      const h = patch.height;
      // Crossfade two passes of the original cloud pixels. Each pass
      // wraps only when its weight is zero, so the wind never reverses.
      const travel = width * 0.65;
      const phase = (clock.current * speed / travel) % 1;
      context.globalCompositeOperation = 'source-over';
      for (let layer = 0; layer < 2; layer++) {
        const pass = (phase + layer * 0.5) % 1;
        const dx = (pass - 0.5) * travel;
        const dy = dx * slope + Math.sin(clock.current * 0.7 + x) * 1.4;
        context.globalAlpha = layer === 0 ? 1 : Math.sin(Math.PI * pass) ** 2;
        context.drawImage(image, left - dx * scale, top - dy * scale, w, h, 0, 0, w, h);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'destination-in';
      context.drawImage(mask, 0, 0);
      ctx.clearRect(left, top, w, h);
      ctx.drawImage(patch, left, top);
    }
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

export default function HarbourClouds({ running }) {
  const canvas = useRef(null);
  const clock = useRef(0);
  const [image, setImage] = useState(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (image && running && !reduced) {
      return animateClouds(canvas.current, image, clock);
    }
  }, [image, running, reduced]);

  return (
    <div className="panorama">
      <img src={harbour} alt="" fetchPriority="high" onLoad={event => setImage(event.currentTarget)} />
      {image && !reduced && (
        <canvas ref={canvas} width={image.naturalWidth} height={image.naturalHeight} aria-hidden="true" />
      )}
    </div>
  );
}
