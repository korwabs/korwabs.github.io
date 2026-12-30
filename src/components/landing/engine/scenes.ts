/* 페이지에 있는 물 장면과 수면만 찾아 한 박자로 돌린다.
   페이지를 떠나면 돌려받은 함수를 부른다. 요청과 그림판, 들어 둔 귀를 모두 거둔다 */
import { createClosing } from "./closing";
import { createGate } from "./gate";
import { clamp } from "./math";
import { createNovan } from "./novan";
import { all, type Kit, type Scene } from "./stage";
import { createStory } from "./story";
import { createSharedPlate, createSurface, type SurfaceKind } from "./surface";

const SCENES: Record<string, (section: HTMLElement, kit: Kit) => Scene> = {
  story: createStory,
  gate: createGate,
  novan: createNovan,
  closing: createClosing,
};

export function startScenes(root: HTMLElement): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  const kit: Kit = { still: matchMedia("(prefers-reduced-motion:reduce)").matches, signal };

  const scenes = all(root, "[data-scene]").map((section) => SCENES[section.dataset.scene!](section, kit));
  const edges = all<HTMLCanvasElement>(root, "canvas[data-surface]");
  const plate = edges.length ? createSharedPlate(signal) : null;
  const surfaces = edges.map((canvas) => createSurface(canvas, canvas.dataset.surface as SurfaceKind, plate, kit));

  let request = 0;
  let last = 0;
  let lastY = scrollY;
  let scrollSpeed = 0;
  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    /* 화면을 드물게 그리는 기기에서도 물은 제 속도로 흐른다. 자리를 비웠다 돌아온 만큼은 건너뛴다 */
    const dt = clamp((now - last) / 1000, 0.001, 0.1);
    last = now;
    scrollSpeed = scrollSpeed * 0.6 + (scrollY - lastY) * 0.4;
    lastY = scrollY;
    const width = innerWidth;
    const height = innerHeight;
    /* 낮은 화면은 폭이 좁아도 글과 그림을 나란히 둔다. 장면들의 CSS와 같은 조건이다 */
    const low = height <= 500;
    const narrow = (width <= 900 && !low) || width / height < 1.1;
    scenes.forEach((scene) => scene({ now, dt, width, height, narrow, low }));
    surfaces.forEach((surface) => surface.tick(dt, scrollSpeed));
  };

  /* 글자의 크기가 정해진 뒤에 시작한다 */
  document.fonts.ready.then(() => {
    if (signal.aborted) return;
    request = requestAnimationFrame((now) => {
      last = now;
      frame(now);
    });
  });
  signal.addEventListener("abort", () => cancelAnimationFrame(request));
  return () => stop.abort();
}
