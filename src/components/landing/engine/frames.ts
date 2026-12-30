/* 장면 묶음(scripts/pack-landing-frames.mjs가 만든다)을 받는다.
   다 받은 묶음은 페이지를 떠나도 들고 있어, 돌아왔을 때 바로 이어서 그린다 */

/** 앞에서부터 도착하는 대로 frames에 채워진다 */
export interface Roll {
  frames: Blob[];
  failed: boolean;
}

interface Request extends Roll {
  users: number;
  done: boolean;
  stop: AbortController;
}

const rolls = new Map<string, Request>();

/** 묶음을 받기 시작한다. 쓰는 곳이 모두 떠나면(signal) 덜 받은 요청은 멈춘다 */
export function openRoll(url: string, signal: AbortSignal): Roll {
  let roll = rolls.get(url);
  if (!roll) {
    const fresh: Request = { frames: [], failed: false, users: 0, done: false, stop: new AbortController() };
    const forget = () => rolls.get(url) === fresh && rolls.delete(url);
    streamFrames(url, fresh.stop.signal, (i, frame) => (fresh.frames[i] = frame))
      .then(() => (fresh.done = true))
      .catch((error) => {
        forget();
        if (fresh.stop.signal.aborted) return;
        console.error(error);
        fresh.failed = true;
      });
    fresh.stop.signal.addEventListener("abort", forget);
    rolls.set(url, fresh);
    roll = fresh;
  }
  const mine = roll;
  mine.users++;
  signal.addEventListener("abort", () => --mine.users === 0 && !mine.done && mine.stop.abort(), { once: true });
  return mine;
}

/** 곧 갈 것 같은 페이지의 묶음을 미리 받는다. 가지 않으면 잠시 뒤 멈춘다 */
export function warmRoll(url: string) {
  const wait = new AbortController();
  openRoll(url, wait.signal);
  setTimeout(() => wait.abort(), 6000);
}

/** 묶음을 읽으며 그림을 하나씩 넘긴다. 다 받을 때까지 기다리지 않는다 */
async function streamFrames(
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
