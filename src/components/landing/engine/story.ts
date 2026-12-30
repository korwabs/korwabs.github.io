/* 홈의 첫 이야기: 첫 방울 / 몇 방울 / 많은 방울이 합쳐져 그릇이 된다.
   스크롤은 다음 장면을 시작시키는 신호이고, 문장은 물이 그만큼 모였을 때 켜진다 */
import { clamp, ease } from "./math";
import { createReel } from "./reel";
import { addCanvas, all, BACKGROUND, one, turn, type Kit, type Scene } from "./stage";
import { aside } from "./window";

const STOPS = [52, 188, 347];
/** 미션의 둘째 줄부터 켜지는 프레임 */
const LIT_AT = [98, 262, 300, 300];
/** 이만큼 내려왔으면 물이 흘러 있어야 할 프레임. 다음 구역이 덮기 전에 그릇까지 보인다 */
const dueAt = (p: number) => STOPS[0] + (p - 0.58) * 165;
/** 그릇이 화면 안에 다 들어오는 프레임 */
const BOWL_AT = 228;

export function createStory(section: HTMLElement, { still, signal }: Kit): Scene {
  const stage = one(section, "[data-stage]");
  const beats = all(section, "[data-beat]");
  const loading = one(section, "[data-loading]");
  const water = createReel(addCanvas(stage, signal), {
    src: "/landing/hero.bin",
    frames: 348,
    fps: 30,
    background: BACKGROUND,
    area: stage,
    bodies: [
      { at: 52, lead: 20, center: [0.7008, 0.5153], radius: [0.2203, 0.289], strength: 1 },
      { at: 188, lead: 8, center: [0.682, 0.521], radius: [0.192, 0.226], strength: 0.8 },
      { at: 347, lead: 10, center: [0.681, 0.524], radius: [0.158, 0.143], strength: 0.55 },
    ],
    still,
    signal,
  });
  let started = false;
  /** 이보다 4:3에 가까운 화면에서는 그림을 물린다. 그릇은 방울보다 커서 더 일찍 물린다 */
  let widest = 1.56;

  return ({ now, dt, width, height, narrow }) => {
    const box = section.getBoundingClientRect();
    if (box.bottom <= 0) return water.rest();
    /** 지나온 거리(화면 수) */
    const p = -box.top / height;

    const goal = p < 0.58 ? STOPS[0] : p < 1.05 ? STOPS[1] : STOPS[2];
    /* 보던 자리로 돌아왔을 때는 처음부터 다시 흐르지 않는다 */
    if (!started && goal > STOPS[0]) water.frame = goal;
    const wants = water.frame < BOWL_AT ? 1.56 : 1.76;
    widest = started && !still ? widest + (wants - widest) * Math.min(1, dt * 3) : wants;
    started = true;
    if (goal < water.frame - 1 && !(water.frame <= STOPS[0] && goal === STOPS[0])) water.jump(goal);
    water.goal = goal;
    /* 쉬지 않고 내려가는 사람의 물은 스크롤을 따라 빨리 흐른다. 멈춰 읽는 사람의 물은 제 속도로 흐른다 */
    water.rate = 1 + 1.6 * clamp((dueAt(p) - water.frame) / 30);
    water.focus = 0.7;
    water.veil = narrow ? [0, 0, 0] : [0.7 + 0.2 * ease(0.5, 1, p), 0.7, 0];
    water.win = narrow ? [0, 0, 1, 0.6] : aside(width / height, widest);
    water.tick(dt, now);
    loading.hidden = water.ready;

    beats.forEach((beat, i) => turn(beat, i === (p < 0.56 ? 0 : 1) && !(p > 0.46 && p < 0.56)));
    /* 빨리 내려가는 사람도 문장을 다 읽고 간다. 언어를 바꾸면 토막이 새로 생기므로 그때그때 찾는다 */
    all(section, "[data-line]").forEach((line, i) => turn(line, p > 1.75 || (i === 0 ? p > 0.56 : p > 0.56 && water.frame >= LIT_AT[i - 1])));
  };
}
