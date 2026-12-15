import { createContext, useContext, useSyncExternalStore } from 'react';

const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

export const MotionPausedContext = createContext(false);

function subscribe(update) {
  preference.addEventListener('change', update);
  return () => preference.removeEventListener('change', update);
}

export function useSystemReducedMotion() {
  return useSyncExternalStore(subscribe, () => preference.matches);
}

export default function useReducedMotion() {
  const systemReduced = useSystemReducedMotion();
  const paused = useContext(MotionPausedContext);
  return systemReduced || paused;
}
