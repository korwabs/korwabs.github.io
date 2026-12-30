/* Novan의 첫 장면: 한 방울 곁으로 다른 방울이 다가와 함께 커진다 */
import { createReel } from "./reel";
import { addCanvas, BACKGROUND, one, type Kit, type Scene } from "./stage";
import { WHOLE } from "./window";

const LAST = 177;

export function createNovan(section: HTMLElement, { still, signal }: Kit): Scene {
  const stage = one(section, "[data-stage]");
  const water = createReel(addCanvas(stage, signal), {
    src: "/landing/novan.bin",
    frames: LAST + 1,
    fps: 24,
    background: BACKGROUND,
    area: stage,
    still,
    signal,
  });
  let started = false;

  return ({ now, dt, height, narrow }) => {
    const box = section.getBoundingClientRect();
    if (box.bottom <= 0) return water.rest();
    if (!started && box.top < -height * 0.3) water.frame = LAST;
    started = true;
    water.goal = LAST;
    water.focus = narrow ? 0.27 : 0.5;
    water.win = narrow ? [0, 0, 1, 0.54] : WHOLE;
    water.veil = narrow ? [0, 1, 0] : [0, 0.7, 0.82];
    water.foot = 1;
    water.tick(dt, now);
  };
}
