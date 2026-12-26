/* 스크롤 자리에 맞춰 장면과 글을 켜고 끈다.
   클래스와 hidden만 바꾼다. 글자는 React가 맡는다(언어를 바꿔도 여기서 켜 둔 상태는 남는다) */
import { createBowl } from "./bowl";
import { clamp, ease, type Vec3, type Vec4 } from "./math";
import { createReel } from "./reel";
import { createSharedPlate, createSurface, type SurfaceKind } from "./surface";

const BACKGROUND: Vec3 = [0.043, 0.149, 0.161];

/** 첫 장면의 멈춤: 첫 방울 / 몇 방울 / 많은 방울이 합쳐진 뒤 */
const HERO_STOPS = [52, 188, 347];
/** 문장은 물이 그만큼 모였을 때 켜진다 */
const MISSION_AT = [98, 262, 300];
/** 물길 장면의 멈춤: 문에 막힘 / 결재 대기 / 그릇까지 흘러듦 */
const GATE_STOPS = [59, 73, 214];
/** 단계마다 보일 단추(data-go): 막힘에서는 보충하기, 대기에서는 승인하기, 끝나면 다시 */
const GATE_BUTTON = [1, 1, 2, 0];
const gateStep = (frame: number) => (frame < 33 ? 0 : frame < 63 ? 1 : frame < 77 ? 2 : 3);

export function startLanding(root: HTMLElement): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const one = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const all = <T extends HTMLElement>(q: string) => Array.from(root.querySelectorAll<T>(q));

  const story = one("#story");
  const storyStage = one("#story .stage");
  const heroCanvas = one<HTMLCanvasElement>("#c-hero");
  const gateCanvas = one<HTMLCanvasElement>("#c-gate");
  const novanStage = one(".nvs");
  const endSection = one("#contact");
  const top = one(".top");
  const loading = one(".load");
  const gateTag = one(".tag");
  const beats = all(".bt");
  const mission = all(".say span[data-lit]");
  const steps = all(".sts>div");
  const buttons = all<HTMLButtonElement>("[data-go]");
  const sections = all("main>section");

  const common = { background: BACKGROUND, still, signal };
  const hero = createReel(heroCanvas, {
    ...common,
    src: "/landing/hero.bin",
    frames: 348,
    fps: 30,
    area: storyStage,
    bodies: [
      { at: 52, lead: 20, center: [0.7008, 0.5153], radius: [0.2203, 0.289], strength: 1 },
      { at: 188, lead: 8, center: [0.682, 0.521], radius: [0.192, 0.226], strength: 0.8 },
      { at: 347, lead: 10, center: [0.681, 0.524], radius: [0.158, 0.143], strength: 0.55 },
    ],
  });
  const gate = createReel(gateCanvas, {
    ...common,
    src: "/landing/gate.bin",
    frames: 215,
    fps: 24,
    area: storyStage,
  });
  const novanCanvas = one<HTMLCanvasElement>("#c-novan");
  const novan = createReel(novanCanvas, {
    ...common,
    src: "/landing/novan.bin",
    frames: 178,
    fps: 24,
    area: novanCanvas.parentElement!,
  });
  const bowl = createBowl(one<HTMLCanvasElement>("#c-end"), {
    ...common,
    images: ["/landing/bowl-water.webp", "/landing/bowl-empty.webp"],
  });
  const plate = createSharedPlate(signal);
  const surfaces = all<HTMLCanvasElement>(".sf").map((canvas) =>
    createSurface(canvas, canvas.dataset.kind as SurfaceKind, plate, { still, signal }),
  );

  /* 물길 장면: 글은 물의 현재 프레임을 따라 바뀐다. 단추를 누르면 스크롤보다 단추가 먼저다 */
  let shownStep = -1;
  let scrollStop = -1;
  let pressedStop: number | null = null;
  buttons.forEach((button) =>
    button.addEventListener(
      "click",
      () => {
        pressedStop = Number(button.dataset.go);
        if (pressedStop === 0) gate.jump(0);
        if (still) gate.frame = GATE_STOPS[pressedStop];
        setTimeout(() => buttons.find((b) => !b.hidden)?.focus({ preventScroll: true }), 60);
      },
      { signal },
    ),
  );

  /* 메일을 보내려 하면 그릇에 물방울이 떨어진다 */
  all("#contact .btn").forEach((button) =>
    button.addEventListener(
      "click",
      () => {
        for (let i = 0; i < 3; i++) {
          setTimeout(() => bowl.drop(0.4 * Math.random() - 0.2, 0.4 * Math.random() - 0.2, 0.8), i * 170);
        }
      },
      { signal },
    ),
  );

  let request = 0;
  let last = 0;
  let lastY = scrollY;
  let scrollSpeed = 0;

  const header = (y: number, H: number) => {
    if (y < 80 || y < lastY - 2) top.classList.remove("away");
    else if (y > lastY + 2) top.classList.add("away");
    let current = story;
    for (const section of sections) {
      const surface = section.querySelector<HTMLElement>(".sf");
      const edge = section.getBoundingClientRect().top - (surface ? surface.clientHeight * 0.6 : 0);
      if (edge < 36) current = section;
    }
    top.classList.toggle("dark", current.classList.contains("dk"));
    top.classList.toggle("solid", y > H * 0.5 && story.getBoundingClientRect().bottom <= H * 1.2);
  };

  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    const y = scrollY;
    const H = innerHeight;
    const W = innerWidth;
    /* 세로 화면은 휴대폰 배치, 4:3에 가까우면 그릇을 오른쪽으로 조금 물린다 */
    const narrow = W <= 900 || W / H < 1.1;
    const boxy = narrow ? 0 : clamp((1.56 - W / H) / 0.23);
    const boxyWindow: Vec4 | null = boxy ? [0.28 * boxy, 0.12 * boxy, 1, 1 - 0.14 * boxy] : null;
    scrollSpeed = scrollSpeed * 0.6 + (y - lastY) * 0.4;
    header(y, H);
    lastY = y;

    const storyBox = story.getBoundingClientRect();
    const p = -storyBox.top / H;
    if (storyBox.bottom > 0) {
      const toGate = ease(3.05, 3.5, p);
      const beat = p < 0.62 ? 0 : p < 3 ? 1 : p < 4.25 ? 2 : 3;
      const between = (p > 0.5 && p < 0.62) || (p > 2.9 && p < 3.2) || (p > 4.15 && p < 4.3) || p > 7.4;
      beats.forEach((e, i) => e.classList.toggle("on", i === beat && !between));

      if (p < 3.6) {
        const goal = p < 1.15 ? HERO_STOPS[0] : p < 1.95 ? HERO_STOPS[1] : HERO_STOPS[2];
        if (goal < hero.frame - 1 && !(hero.frame <= HERO_STOPS[0] && goal === HERO_STOPS[0])) hero.jump(goal);
        hero.goal = goal;
        const behind =
          (goal > HERO_STOPS[0] && hero.frame < HERO_STOPS[0]) || (goal > HERO_STOPS[1] && hero.frame < HERO_STOPS[1]);
        hero.rate = behind ? 2 : 1;
        hero.focus = 0.7;
        hero.veil = narrow ? [0, 0, 0] : [0.7 + 0.2 * ease(0.6, 1.1, p), 0.7, 0];
        hero.win = narrow ? [0, 0, 1, 0.6] : boxyWindow;
        hero.tick(dt, now);
      }
      const lit = [
        p > 0.62,
        hero.frame >= MISSION_AT[0],
        hero.frame >= MISSION_AT[1],
        hero.frame >= MISSION_AT[2],
        hero.frame >= MISSION_AT[2],
      ];
      mission.forEach((e, i) => e.classList.toggle("lit", p < 3.1 ? lit[i] : true));
      heroCanvas.style.opacity = String(1 - toGate);
      gateCanvas.style.opacity = String(toGate);
      loading.hidden = hero.ready;

      if (p > 2) {
        const at = p < 4.35 ? -1 : p < 5.35 ? 0 : p < 6.35 ? 1 : 2;
        if (at !== scrollStop) {
          scrollStop = at;
          pressedStop = null;
        }
        const stopAt = pressedStop ?? at;
        const goal = stopAt < 0 ? 0 : GATE_STOPS[stopAt];
        if (goal < gate.frame - 1 && pressedStop === null) gate.jump(goal);
        gate.goal = goal;
        gate.rate = gate.frame < 26 ? 0.62 : 1;
        gate.focus = narrow ? 0.56 : 0.5;
        gate.win = narrow ? [0, 0, 1, 0.56] : null;
        gate.veil = [0, narrow ? 0 : 0.5, 0];
        if (toGate > 0 || !gate.ready) gate.tick(dt, now);
      }
      const step = gateStep(gate.frame);
      if (step !== shownStep) {
        shownStep = step;
        steps.forEach((e, i) => e.classList.toggle("on", i === step));
        buttons.forEach((b) => (b.hidden = Number(b.dataset.go) !== GATE_BUTTON[step]));
      }
      gateTag.classList.toggle("on", beat === 3 && !between && !narrow);
    } else {
      hero.rest();
      gate.rest();
    }

    const novanBox = novanStage.getBoundingClientRect();
    if (novanBox.top < H * 1.6 && novanBox.bottom > -H * 0.5) {
      novan.goal = novanBox.top < H * 0.45 ? 177 : 0;
      if (novanBox.top > H * 1.2 && novan.frame > 20) novan.frame = 0;
      novan.focus = narrow ? 0.27 : 0.5;
      novan.win = narrow ? [0, 0, 1, 0.54] : null;
      novan.veil = narrow ? [0, 1, 0] : [0, 1, 0.82];
      novan.foot = 1;
      novan.tick(dt, now);
    } else {
      novan.rest();
    }

    if (endSection.getBoundingClientRect().top < H * 1.4) {
      bowl.focus = 0.72;
      bowl.win = narrow ? [0, 0, 1, 0.62] : boxyWindow;
      bowl.veil = narrow ? [0, 1] : [0.55, 1];
      bowl.tick(dt);
    }
    surfaces.forEach((surface) => surface.tick(dt, scrollSpeed));
  };

  document.fonts.ready.then(() => {
    if (signal.aborted) return;
    request = requestAnimationFrame((t) => {
      last = t;
      frame(t);
    });
  });
  signal.addEventListener("abort", () => {
    cancelAnimationFrame(request);
    hero.rest();
    gate.rest();
    novan.rest();
  });
  return () => stop.abort();
}
