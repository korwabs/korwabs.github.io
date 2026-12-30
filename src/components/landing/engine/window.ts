/* 그림을 놓을 창. 화면의 왼쪽, 아래, 오른쪽, 위(0..1)로 적는다 */
import { clamp, type Vec4 } from "./math";

/** 화면 전체 */
export const WHOLE: Vec4 = [0, 0, 1, 1];

/** 화면이 widest보다 4:3에 가까워질수록 그림을 오른쪽으로 물려 글과 떨어뜨린다 */
export const aside = (aspect: number, widest: number): Vec4 => {
  const by = clamp((widest - aspect) / (widest - 4 / 3));
  return [0.28 * by, 0.12 * by, 1, 1 - 0.14 * by];
};

/** 16:9 그림에서 창에 보일 부분: 가운데 x·y, 너비, 높이. focus는 되도록 가운데 둘 자리(0..1)다 */
export const crop = ([left, bottom, right, top]: Vec4, aspect: number, focus: number): Vec4 => {
  const shape = (aspect * (right - left)) / (top - bottom) / (16 / 9);
  const height = Math.min(1, 1 / shape);
  const width = height * shape;
  return [clamp(focus, width / 2, 1 - width / 2), 0.5, width, height];
};

/** 창의 가장자리를 바탕색에 묻는다. 창이 화면보다 작은 만큼만 묻는다 */
export const EDGE_GLSL = `float edge(vec2 p,vec4 R){float t=min(.14,1.-R.w),up=t>0.?1.-smoothstep(R.w-t,R.w,p.y):1.;return up*mix(1.,smoothstep(R.x,R.x+.2,p.x)*smoothstep(R.y,R.y+.12,p.y),min(1.,R.x*10.));}`;
