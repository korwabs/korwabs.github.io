export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** a에서 b까지 부드럽게 0→1 */
export const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type Vec4 = [number, number, number, number];
