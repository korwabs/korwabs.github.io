import type { ReactNode } from "react";

/** 왼쪽 제목, 오른쪽 내용 */
export const Split = ({ title, children }: { title: ReactNode; children: ReactNode }) => (
  <div className="ix">
    <div className="l">{title}</div>
    <div className="r">{children}</div>
  </div>
);

/** 구역 위로 차오르는 실시간 수면. engine/surface.ts가 그린다 */
export const Surface = ({ kind }: { kind: "light" | "dark" }) => (
  <canvas className="sf" data-kind={kind} aria-hidden="true" />
);
