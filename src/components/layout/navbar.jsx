import { motion, useScroll } from 'framer-motion';
import { useRef, useState } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const toggle = useRef(null);

  function closeOnEscape(event) {
    if (isOpen && event.key === 'Escape') {
      setIsOpen(false);
      toggle.current.focus();
    }
  }

  return (
    <nav onKeyDown={closeOnEscape} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    }}>
      <div className="wrap bar">
        <a href="/" className="brand"><span aria-hidden="true" />Aaron</a>
        <button ref={toggle} className="menu" aria-label="Toggle menu"
          aria-expanded={isOpen} aria-controls="links" onClick={() => setIsOpen(!isOpen)}>
          <span /><span />
        </button>
        <div id="links" className={isOpen ? 'open' : ''} onClick={() => setIsOpen(false)}>
          <a href="#work">Projects</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#contributions">Leadership</a>
          <a href="#contact">Get in Touch<span className="md:hidden"> →</span></a>
        </div>
      </div>
      <motion.div className="reading-progress" style={{ scaleX: scrollYProgress }} />
    </nav>
  );
}
