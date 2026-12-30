/* 물 장면들이 함께 쓰는 약속. 장면 하나는 "무대를 받아 매 순간 할 일을 돌려주는 함수"다 */
import type { Vec3 } from "./math";

/** 한 순간의 화면 */
export interface Moment {
  now: number;
  /** 지난 순간부터 흐른 시간(초) */
  dt: number;
  width: number;
  height: number;
  /** 세로로 긴 화면. 그림을 아래에, 글을 위에 둔다. 조건은 scenes.ts에 있다 */
  narrow: boolean;
  /** 휴대폰을 눕힌 것처럼 낮은 화면 */
  low: boolean;
}

export interface Kit {
  /** 움직임 줄이기를 켠 사람에게는 멈춘 그림만 보인다 */
  still: boolean;
  /** 페이지를 떠나면 울린다 */
  signal: AbortSignal;
}

export type Scene = (moment: Moment) => void;

/** 장면의 어두운 바탕. landing.css의 --dk와 같다 */
export const BACKGROUND: Vec3 = [0.043, 0.149, 0.161];

/** 무대에 그림판을 놓는다. 한 번 돌려준 판은 다시 쓸 수 없어서 React가 아니라 여기서 만들고 치운다 */
export function addCanvas(stage: HTMLElement, signal: AbortSignal) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  stage.prepend(canvas);
  signal.addEventListener("abort", () => canvas.remove(), { once: true });
  return canvas;
}

export const one = <T extends HTMLElement = HTMLElement>(root: HTMLElement, query: string) => root.querySelector<T>(query)!;
export const all = <T extends HTMLElement = HTMLElement>(root: HTMLElement, query: string) =>
  Array.from(root.querySelectorAll<T>(query));

/** 켜고 끄기. 글자는 React가 맡고 여기서는 data-on만 바꾼다(언어를 바꿔도 켜 둔 상태가 남는다) */
export const turn = (element: Element, on: boolean) => element.toggleAttribute("data-on", on);
