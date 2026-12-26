/* 장면 묶음(scripts/pack-landing-frames.mjs가 만든다)을 앞에서부터 읽는다.
   다 받을 때까지 기다리지 않고, 도착한 그림을 바로 넘긴다 */
export async function streamFrames(
  url: string,
  signal: AbortSignal,
  onFrame: (index: number, frame: Blob) => void,
) {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error(`장면을 받지 못했습니다: ${url} ${response.status}`);
  const reader = response.body.getReader();

  let parts: Uint8Array[] = [];
  let held = 0;
  /** 모아 둔 조각에서 앞의 size 바이트를 꺼낸다. 모자라면 null */
  const take = (size: number) => {
    if (held < size) return null;
    const out = new Uint8Array(size);
    let filled = 0;
    while (filled < size) {
      const part = parts[0];
      const n = Math.min(part.length, size - filled);
      out.set(part.subarray(0, n), filled);
      filled += n;
      if (n === part.length) parts.shift();
      else parts[0] = part.subarray(n);
    }
    held -= size;
    return out;
  };
  const numbers = (bytes: Uint8Array) => {
    const view = new DataView(bytes.buffer);
    return Array.from({ length: bytes.length / 4 }, (_, i) => view.getUint32(i * 4, true));
  };

  let count = -1;
  let sizes: number[] | null = null;
  let next = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (value) {
      parts.push(value);
      held += value.length;
    }
    if (count < 0) {
      const head = take(4);
      if (head) count = numbers(head)[0];
    }
    if (count >= 0 && !sizes) {
      const head = take(count * 4);
      if (head) sizes = numbers(head);
    }
    while (sizes && next < count) {
      const bytes = take(sizes[next]);
      if (!bytes) break;
      onFrame(next++, new Blob([bytes], { type: "image/webp" }));
    }
    if (done) break;
  }
  if (next !== count) throw new Error(`장면이 중간에 끊겼습니다: ${url} ${next}/${count}`);
}
