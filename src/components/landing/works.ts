/* 해 온 일 아홉 가지의 차례와 사실, 그림. 글은 copy.ts의 works에 있다 */
import type { Copy } from "./copy";

export type Slug = keyof Copy["works"];

/** 화면 사진. 설명(대체 글)은 copy.ts의 shots와 같은 차례다 */
export interface Shot {
  src: string;
  width: number;
  height: number;
  /** 휴대폰 화면처럼 좁은 것은 두 장을 나란히 놓는다 */
  half?: boolean;
}

export interface Work {
  slug: Slug;
  /** 자체 솔루션인지, 구성원이 수행한 프로젝트인지 */
  own: boolean;
  /** 해와 달. 출시 전이면 없다 */
  period?: string;
  /** 누구나 열어 볼 수 있는 주소 */
  site?: string;
  /** 사진이 없는 작업은 직접 그린 부품이 대신한다 */
  shots: Shot[];
  /** 사진 아래 꼬리표 */
  note?: keyof Copy["work"]["captions"];
}

export const WORKS: Work[] = [
  {
    slug: "cxp",
    own: true,
    period: "2025.12–2026.03",
    site: "https://cxp.wabs.io",
    shots: [
      { src: "/landing/work/cxp-globe.webp", width: 1440, height: 915 },
      { src: "/landing/work/cxp-report.webp", width: 1520, height: 451 },
    ],
    note: "example",
  },
  {
    slug: "dagen",
    own: true,
    period: "2025.11–2026.04",
    shots: [{ src: "/landing/work/dagen-history.webp", width: 1520, height: 1096 }],
    note: "example",
  },
  { slug: "feedev", own: true, shots: [] },
  { slug: "luna", own: false, period: "2026.02–2026.07", shots: [] },
  {
    slug: "lamda",
    own: false,
    period: "2025.07–2025.11",
    shots: [{ src: "/landing/work/lamda-agents.webp", width: 726, height: 400 }],
    note: "demo",
  },
  {
    slug: "multi-agent",
    own: false,
    period: "2025.03–2026.10",
    shots: [
      { src: "/landing/work/multi-agent-next.webp", width: 367, height: 516, half: true },
      { src: "/landing/work/multi-agent-mail.webp", width: 367, height: 516, half: true },
    ],
    note: "demo",
  },
  {
    slug: "harness-monitor",
    own: false,
    period: "2025.09–2026.01",
    shots: [{ src: "/landing/work/harness-monitor-search.webp", width: 720, height: 442 }],
    note: "demo",
  },
  {
    slug: "enms",
    own: false,
    period: "2025.06–2025.12",
    shots: [{ src: "/landing/work/enms-3d.webp", width: 640, height: 286 }],
    note: "demo",
  },
  {
    slug: "meeting-assistant",
    own: false,
    period: "2025.01–2025.06",
    shots: [{ src: "/landing/work/meeting-assistant-upload.webp", width: 1205, height: 353 }],
    note: "demo",
  },
];

export const workOf = (slug: string) => WORKS.find((work) => work.slug === slug)!;
export const cardImage = (slug: Slug) => `/landing/work/${slug}.webp`;
