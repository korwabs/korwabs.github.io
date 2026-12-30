/* 그릇: 흔들리는 물에 손을 대면 물결이 인다. 메일을 보내려 하면 물방울이 떨어진다 */
import { createBowl } from "./bowl";
import { clamp } from "./math";
import { addCanvas, all, BACKGROUND, one, type Kit, type Scene } from "./stage";
import { aside } from "./window";

/** 그림에서 그릇 테두리의 윗변이 있는 자리(위에서부터) */
const RIM = 0.17;

export function createClosing(section: HTMLElement, { still, signal }: Kit): Scene {
  const stage = one(section, "[data-stage]");
  const words = one(section, "[data-words]");
  const bowl = createBowl(addCanvas(stage, signal), {
    images: ["/landing/bowl-water.webp", "/landing/bowl-empty.webp"],
    background: BACKGROUND,
    still,
    signal,
  });
  const near = () => 0.4 * Math.random() - 0.2;
  all(section, "[data-drop]").forEach((button) =>
    button.addEventListener(
      "click",
      () => [0, 170, 340].forEach((wait) => setTimeout(() => bowl.drop(near(), near(), 0.8), wait)),
      { signal },
    ),
  );

  return ({ dt, width, height, narrow, low }) => {
    const box = section.getBoundingClientRect();
    if (box.top > height * 1.4 || box.bottom < 0) return;
    bowl.focus = narrow ? 0.72 : 0.53;
    /* 세로 화면에서는 글 아래에 그릇을 놓는다. 무대가 낮으면 그릇이 글에 닿지 않을 만큼 줄인다 */
    const room = 1 - (words.offsetTop + words.offsetHeight + 28) / stage.offsetHeight;
    bowl.win = narrow ? [0, 0, 1, clamp(room / (1 - RIM), 0.4, 0.62)] : aside(width / height, low ? 2.3 : 1.76);
    bowl.veil = narrow ? [0, 1] : [0.55, 1];
    bowl.tick(dt);
  };
}
