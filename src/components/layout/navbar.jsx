import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const links = [
  ['work', 'Projects'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['contributions', 'Leadership'],
  ['contact', 'Get in Touch'],
];

export default function Navbar({ paused, onToggleMotion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [section, setSection] = useState('');
  const [atEnd, setAtEnd] = useState(false);
  const { scrollYProgress } = useScroll();
  const toggle = useRef(null);

  useMotionValueEvent(scrollYProgress, 'change', progress => {
    const nearEnd = progress >= 0.98;
    if (nearEnd !== (scrollYProgress.getPrevious() >= 0.98)) setAtEnd(nearEnd);
  });

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (current) {
        setSection(current.target.id);
      } else {
        setSection(previous => entries.some(entry => entry.target.id === previous) ? '' : previous);
      }
    }, { rootMargin: '-48% 0px -51% 0px' });

    for (const [id] of links) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, []);

  function closeOnEscape(event) {
    if (isOpen && event.key === 'Escape') {
      setIsOpen(false);
      toggle.current.focus();
    }
  }

  return (
    <nav aria-label="Main" onKeyDown={closeOnEscape} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    }}>
      <div className="wrap bar">
        <a href="#arrival" className="brand"><img src="/favicon.svg" alt="" width="32" height="32" />Aaron</a>
        <div className="nav-controls">
          {onToggleMotion && (
            <button className="motion-toggle" type="button" onClick={onToggleMotion}
              aria-label={paused ? 'Resume site motion' : 'Pause site motion'}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={paused ? 'M4 2 14 8 4 14Z' : 'M4 2h3v12H4zM9 2h3v12H9z'} />
              </svg>
            </button>
          )}
          <button ref={toggle} className="menu" aria-label="Toggle menu"
            aria-expanded={isOpen} aria-controls="links" onClick={() => setIsOpen(!isOpen)}>
            <span /><span />
          </button>
          <div id="links" className={isOpen ? 'open' : ''} onClick={() => setIsOpen(false)}>
            {links.map(([id, title]) => (
              <a key={id} href={'#' + id} className={id === 'contact' ? 'touch' : undefined}
                aria-current={(atEnd ? 'contact' : section) === id ? 'location' : undefined}>
                {title}{id === 'contact' && <span className="md:hidden"> →</span>}
              </a>
            ))}
          </div>
        </div>
      </div>
      <motion.div className="reading-progress" style={{ scaleX: scrollYProgress }} />
    </nav>
  );
}
