import { useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import harbour from '../../assets/harbour.webp';

export default function Hero() {
  const hero = useRef(null);
  const scene = useRef(null);
  const [paused, setPaused] = useState(false);
  const visible = useInView(hero);
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ['start start', 'end start'],
  });
  const parallax = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);

  function followPointer(event) {
    if (paused || event.pointerType !== 'mouse') return;
    const bounds = hero.current.getBoundingClientRect();
    const offset = (event.clientX - bounds.left) / bounds.width - 0.5;
    scene.current.style.setProperty('--pan', `${-offset * 2}%`);
  }

  return (
    <section className="hero" ref={hero} data-paused={paused || !visible}
      onPointerMove={followPointer}
      onPointerLeave={() => scene.current.style.removeProperty('--pan')}>
      <div className="harbour" ref={scene}>
        <motion.div className="landscape" style={{ y: paused ? 0 : parallax }}>
          <img src={harbour} alt="" fetchPriority="high" />
          <div className="mist" />
        </motion.div>
      </div>
      <div className="wrap intro">
        <p className="status">Open to opportunities</p>
        <h1>Aaron</h1>
        <div className="location">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.6" />
          </svg>
          Hong Kong
          <span>International Student</span>
        </div>
        <p className="role">Full-stack dev · Python/Django · Tailwind</p>
        <p>Open to internships of any kind, Winter or Summer start.</p>
        <div className="actions">
          <a href="#work" className="primary">View My Work</a>
          <a href="/Brayden_Aaron_Santoso_Resume.pdf" target="_blank"
            rel="noopener noreferrer" className="resume">
            Download Resume
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
          </a>
        </div>
      </div>
      <button className="motion-toggle" onClick={() => setPaused(!paused)}
        aria-label={paused ? 'Play skyline animation' : 'Pause skyline animation'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={paused ? 'M4 2 14 8 4 14Z' : 'M4 2h3v12H4zM9 2h3v12H9z'} />
        </svg>
      </button>
    </section>
  );
}
