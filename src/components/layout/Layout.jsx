import { useEffect, useState } from 'react';
import { MotionPausedContext, useSystemReducedMotion } from '../common/useReducedMotion';
import Navbar from './navbar';
import Footer from './footer';

export default function Layout({ children }) {
  const [paused, setPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const systemReduced = useSystemReducedMotion();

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
        <Navbar paused={paused} onToggleMotion={systemReduced ? undefined : () => setPaused(value => !value)} />
        <main>{children}</main>
        <Footer />
      </div>
    </MotionPausedContext.Provider>
  );
}
