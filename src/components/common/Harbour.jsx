import { useEffect, useId, useRef, useState } from 'react';
import city from '../../assets/victoria.webp';
import junk from '../../assets/junk.webp';
import cloudWest from '../../assets/cloud-west.webp';
import cloudEast from '../../assets/cloud-east.webp';
import cloudMist from '../../assets/cloud-mist.webp';
import './Harbour.css';

const waterHeight = 138;

const glints = [
  [946, 66, 44], [1232, 54, 55], [1345, 98, 78], [1485, 38, 38],
  [1510, 112, 101], [1591, 71, 55], [1691, 46, 43], [1770, 116, 115],
  [1821, 64, 54], [1091, 121, 81],
];

function animateWater(canvas, image, clock) {
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const sourceTop = image.naturalHeight - height;
  let frame;
  let last = performance.now();

  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 1000 / 30) return;

    clock.current += Math.min(80, now - last) / 1000;
    last = now;
    const t = clock.current;
    context.clearRect(0, 0, width, height);

    for (let row = 0; row < height; row += 3) {
      const depth = row / height;
      const wave = Math.sin(row * 0.27 + t * 3.1) * 11 + Math.sin(row * 0.11 - t * 1.8) * 7;
      context.drawImage(image, 0, sourceTop + row, width, 3, wave * depth, row, width, 3);
    }

    context.fillStyle = '#fff1c6';
    for (const [index, [x, y, length]] of glints.entries()) {
      const phase = t * 1.8 + index * 2.4;
      const brightness = Math.pow((Math.sin(phase) + 1) / 2, 2);
      const glintWidth = length * (0.4 + brightness * 0.6);
      context.globalAlpha = 0.28 * brightness;
      context.fillRect(x - glintWidth / 2 + Math.sin(t + index) * 30, y, glintWidth, 1);
    }
    context.globalAlpha = 1;
  }

  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

function Sky() {
  const horizon = useId();

  return (
    <svg className="harbour-sky" viewBox="0 0 1921 819">
      <defs>
        <clipPath id={horizon}>
          {/* Let the clouds pass behind IFC, the antennas and the ridge. */}
          <path d="M0 0H1921V212L1851 268 1812 298 1766 300 1717 319 1660 369
            1657 293 1650 252 1638 230 1618 228 1607 244 1596 296 1590 361
            1433 406 1419 379 1419 338 1415 338 1415 382 1405 383 1405 337 1401 337
            1401 385 1377 419 1270 390 1185 385 1150 364 1121 366 1080 390 0 430Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${horizon})`}>
        <image href={cloudWest} x="1275" y="282" width="166" height="40" className="harbour-cloud harbour-cloud--west" />
        <image href={cloudEast} x="1417" y="305" width="225" height="47" className="harbour-cloud harbour-cloud--east" />
        <image href={cloudMist} x="1291" y="333" width="106" height="36" className="harbour-cloud harbour-cloud--mist" />
      </g>
      <g className="harbour-flight" fill="none" stroke="#153c56" strokeWidth="2" strokeLinecap="round">
        <path d="M1483 163q9-8 16 0 7-8 16-6" />
        <path d="M1514 181q6-6 12 0 5-6 12-5" />
        <path d="M1462 183q6-6 11 0 6-6 12-5" />
      </g>
    </svg>
  );
}

export default function Harbour({ running }) {
  const water = useRef(null);
  const clock = useRef(0);
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (running && image) return animateWater(water.current, image, clock);
  }, [running, image]);

  return (
    <div className="harbour" aria-hidden="true" data-running={running}>
      <img src={city} className="skyline" alt="" fetchPriority="high"
        width="1921" height="819" onLoad={event => setImage(event.currentTarget)} />
      <Sky />
      {image && <canvas className="water" ref={water} width={image.naturalWidth} height={waterHeight} />}
      <div className="boat">
        <svg className="boat-wake" viewBox="0 0 120 16" fill="none">
          <path d="M2 2q32 16 116 10M18 2q54 6 78 3" />
        </svg>
        <img src={junk} alt="" />
        <img className="reflection" src={junk} alt="" />
      </div>
    </div>
  );
}
