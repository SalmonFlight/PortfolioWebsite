import { useEffect, useRef } from 'react';

export default function useFlightNavigation(paused) {
  const frame = useRef(0);
  const directFlight = useRef(null);

  useEffect(() => {
    function cancel() {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      directFlight.current = null;
    }
    function interruptWithKeyboard(event) {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Escape'].includes(event.key)) cancel();
    }
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', interruptWithKeyboard);
    window.addEventListener('popstate', cancel);
    return () => {
      cancel();
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', interruptWithKeyboard);
      window.removeEventListener('popstate', cancel);
    };
  }, [paused, directFlight]);

  function navigate(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.shiftKey || event.altKey || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const link = event.target.closest('a[href^="#"]');
    const id = link?.hash.slice(1);
    const destination = id && document.getElementById(id);
    if (!destination) return;

    event.preventDefault();
    cancelAnimationFrame(frame.current);
    const start = window.scrollY;
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const limit = document.documentElement.scrollHeight - window.innerHeight;
    const target = Math.max(0, Math.min(limit, start + destination.getBoundingClientRect().top - inset));
    const distance = target - start;
    const duration = Math.min(2600, Math.max(650, Math.abs(distance) / Math.max(1, innerHeight) * 570));
    directFlight.current = { destination, start, target };
    const started = performance.now();

    function advance(now) {
      const t = Math.min(1, (now - started) / duration);
      const eased = t * t * (3 - 2 * t);
      window.scrollTo({ top: start + distance * eased, behavior: 'instant' });
      if (t < 1 && Math.abs(distance) > 1) {
        frame.current = requestAnimationFrame(advance);
      } else {
        frame.current = 0;
      directFlight.current = null;
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        destination.focus({ preventScroll: true });
      }
    }

    frame.current = requestAnimationFrame(advance);
  }

  return { navigate, directFlight };
}
