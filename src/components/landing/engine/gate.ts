/* WABSTOA의 첫 장면: 물길이 회사 규칙이라는 문을 지난다.
   스크롤로도 단추로도 나아간다. 글은 물의 지금 프레임을 따라 바뀐다 */
import { clamp } from "./math";
import { createReel } from "./reel";
import { addCanvas, all, BACKGROUND, one, turn, type Kit, type Scene } from "./stage";
import { WHOLE } from "./window";

/** 멈춤: 문에 막힘 / 결재 대기 / 그릇까지 흘러듦 */
const STOPS = [59, 73, 214];
/** 그림에서 닫힌 문의 윗변이 있는 자리(아래에서부터) */
const GATE_TOP = 0.8;
/** 단계마다 보일 단추(data-go): 막힘에서는 보충하기, 대기에서는 승인하기, 끝나면 다시 */
const BUTTON = [1, 1, 2, 0];
const stepAt = (frame: number) => (frame < 33 ? 0 : frame < 63 ? 1 : frame < 77 ? 2 : 3);

export function createGate(section: HTMLElement, { still, signal }: Kit): Scene {
  const stage = one(section, "[data-stage]");
  const beats = all(section, "[data-beat]");
  const steps = all(section, "[data-step]");
  const buttons = all<HTMLButtonElement>(section, "[data-go]");
  const row = one(section, "[data-buttons]");
  const tag = one(section, "[data-tag]");
  const loading = one(section, "[data-loading]");
  const water = createReel(addCanvas(stage, signal), {
    src: "/landing/gate.bin",
    frames: 215,
    fps: 24,
    background: BACKGROUND,
    area: stage,
    still,
    signal,
  });

  let started = false;
  let shown = -1;
  let scrolled = -1;
  /** 단추를 누르면 다음 스크롤 자리에 닿을 때까지 단추가 먼저다 */
  let pressed: number | null = null;
  buttons.forEach((button) =>
    button.addEventListener(
      "click",
      () => {
        pressed = Number(button.dataset.go);
        if (pressed === 0) water.jump(0);
        if (still) water.frame = STOPS[pressed];
        setTimeout(() => buttons.find((b) => !b.hidden)?.focus({ preventScroll: true }), 60);
      },
      { signal },
    ),
  );

  return ({ now, dt, height, narrow, low }) => {
    const box = section.getBoundingClientRect();
    if (box.bottom <= 0) return water.rest();
    const p = -box.top / height;

    const at = p < 0.95 ? -1 : p < 1.52 ? 0 : p < 2.06 ? 1 : 2;
    if (at !== scrolled) {
      scrolled = at;
      pressed = null;
    }
    const stop = pressed ?? at;
    const goal = stop < 0 ? 0 : STOPS[stop];
    if (!started) water.frame = goal;
    started = true;
    if (goal < water.frame - 1 && pressed === null) water.jump(goal);
    water.goal = goal;
    /* 쉬지 않고 내려가는 사람도 결말을 보고 간다. 스크롤이 한 단계 앞서면 물이 두 배로 따라온다 */
    const behind = pressed === null && at > 0 && water.frame < STOPS[at - 1];
    water.rate = behind ? 2 : water.frame < 26 ? 0.62 : 1;
    /* 세로 화면에서는 단추 아래에 물길을 놓는다. 화면이 짧으면 문이 단추에 닿지 않을 만큼 줄인다.
       낮은 화면에서는 오른쪽으로 물려, 물길의 테두리가 글 뒤로 지나가지 않게 한다 */
    const above = row.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 10;
    const room = 1 - above / stage.offsetHeight;
    water.focus = narrow ? 0.56 : low ? 0.62 : 0.5;
    water.win = narrow ? [0, 0, 1, clamp(room / GATE_TOP, 0.4, 0.56)] : low ? [0.34, 0, 1, 1] : WHOLE;
    water.veil = [0, narrow ? 0 : 0.5, 0];
    water.tick(dt, now);
    loading.hidden = water.ready;

    const told = p > 0.86 || pressed !== null;
    beats.forEach((beat, i) => turn(beat, i === Number(told) && !(p > 0.76 && p < 0.86 && !pressed)));
    turn(tag, told && !narrow && !low && !water.blank);
    const step = stepAt(water.frame);
    if (step === shown) return;
    shown = step;
    steps.forEach((element, i) => turn(element, i === step));
    buttons.forEach((button) => (button.hidden = Number(button.dataset.go) !== BUTTON[step]));
  };
}
