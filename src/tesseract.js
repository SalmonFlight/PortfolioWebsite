export const clamp = value => Math.max(0, Math.min(1, value));
export const ease = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
