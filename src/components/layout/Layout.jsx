import Journey from '../../journey/Journey';
import { useEffect, useState } from 'react';
import { MotionPausedContext, useSystemReducedMotion } from '../common/useReducedMotion';
import Navbar from './navbar';
import Footer from './footer';

export default function Layout({ children }) {
  const [paused, setPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const systemReduced = useSystemReducedMotion();

  // A direct URL can arrive before React has mounted its fragment target.
  useEffect(() => {
    const hash = window.location.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target || !target.matches('main section')) return;

    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange']) {
      window.addEventListener(event, cancel, { signal: controller.signal, passive: true });
    }
    function restoreFragment() {
      document.fonts.ready.then(() => {
        requestAnimationFrame(() => {
          if (!controller.signal.aborted && location.hash === hash) {
            target.scrollIntoView({ behavior: 'instant' });
          }
          cancel();
        });
      });
    }
    if (document.readyState === 'complete') restoreFragment();
    else window.addEventListener('load', restoreFragment, { once: true, signal: controller.signal });
    return cancel;
  }, []);

  useEffect(() => {
    function updateVisibility() {
      setPageHidden(document.hidden);
    }

    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  return (
    <MotionPausedContext.Provider value={paused || pageHidden}>
      <div className="site" data-motion={systemReduced || paused ? 'off' : 'on'} data-hidden={pageHidden}>
        <Journey disabled={systemReduced || paused} />
        <Navbar paused={paused} onToggleMotion={systemReduced ? undefined : () => setPaused(value => !value)} />
        <main>{children}</main>
        <Footer />
      </div>
    </MotionPausedContext.Provider>
  );
}
