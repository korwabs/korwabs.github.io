/** 지금 어디까지 왔는지를 알리는 세 기호. 사이트 어디서나 같게 쓴다 */
export type State = "works" | "building" | "planned";

const SHAPE: Record<State, JSX.Element> = {
  works: <circle cx="12" cy="12" r="9" fill="currentColor" />,
  building: (
    <>
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
    </>
  ),
  planned: <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />,
};

export default function Status({ state, className }: { state: State; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {SHAPE[state]}
    </svg>
  );
}
