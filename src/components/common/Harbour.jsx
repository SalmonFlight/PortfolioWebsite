import { useEffect, useRef, useState } from 'react';
import city from '../../assets/victoria.webp';
import junk from '../../assets/junk.webp';

// The water begins below the headland at 83% of this print. Move thin
// horizontal slices of the printed reflections, keeping the shore still.
function animatePrint(canvas, clouds, image, clock) {
  const sky = clouds.getContext('2d');
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const top = image.naturalHeight - height;
  let frame;
  let last = performance.now();

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 40) return;
    clock.current += Math.min(100, now - last) / 1000;
    last = now;
    const t = clock.current;
    // The two narrow banks inside the red disk are separated by the
    // tower's antennas. Keep the source windows clear of the architecture.
    sky.drawImage(image, 1316 + Math.sin(t * 0.42) * 14, 274, 82, 62, 0, 0, 82, 62);
    sky.drawImage(image, 1446 + Math.sin(t * 0.34) * 17, 307, 119, 47, 130, 33, 119, 47);
    ctx.clearRect(0, 0, width, height);
    for (let row = 0; row < height; row += 2) {
      const wave = Math.sin(row * 0.31 + t * 1.6) + Math.sin(row * 0.12 - t);
      const offset = 6 * wave * row / height;
      ctx.drawImage(image, 0, top + row, width, 2, offset, row, width, 2);
    }
  }

  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

export default function Harbour({ running }) {
  const water = useRef(null);
  const clouds = useRef(null);
  const clock = useRef(0);
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (running && image) return animatePrint(water.current, clouds.current, image, clock);
  }, [running, image]);

  return (
    <div className="harbour" aria-hidden="true" data-running={running}>
      <img src={city} className="skyline" alt="" fetchPriority="high"
        onLoad={event => setImage(event.currentTarget)} />
      {image && (
        <>
          <canvas className="water" ref={water} width={image.naturalWidth} height="138" />
          <canvas className="clouds" ref={clouds} width="249" height="80" />
        </>
      )}
      <div className="boat">
        <img src={junk} alt="" />
        <img className="reflection" src={junk} alt="" />
      </div>
    </div>
  );
}
