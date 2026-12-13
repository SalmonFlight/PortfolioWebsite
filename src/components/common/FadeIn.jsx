import { motion } from 'framer-motion';
import useReducedMotion from './useReducedMotion';

export default function FadeIn({ children, className = '', delay = 0, as = 'div' }) {
  const reduced = useReducedMotion();
  const Element = motion[as];
  return (
    <Element
      className={className}
      initial={reduced ? false : 'rest'}
      animate={reduced ? 'visible' : undefined}
      whileInView="visible"
      viewport={{ once: true, margin: '0px 0px 0px 0px' }}
      variants={{
        rest: { opacity: 0.3, y: 14 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: reduced ? 0 : 0.52, delay: reduced ? 0 : delay, ease: [0.2, 0.75, 0.25, 1] }}
    >
      {children}
    </Element>
  );
}
