/** 구역 위로 차오르는 실시간 수면. engine/surface.ts가 그린다 */
export default function Surface({ kind }: { kind: "light" | "dark" }) {
  return <canvas className="sf" data-surface={kind} aria-hidden="true" />;
}
