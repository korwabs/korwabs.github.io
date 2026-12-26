/* 렌더링한 장면(webp 여러 장)을 한 파일로 묶는다.
   node scripts/pack-landing-frames.mjs <그림 폴더> <나갈 파일.bin>
   형식: 장수(uint32), 장마다의 크기(uint32 × 장수), 그림 데이터. 모두 리틀 엔디언.
   받는 쪽(src/components/landing/engine/frames.ts)은 앞에서부터 읽으며 도착한 그림을 바로 쓴다 */
import fs from "fs";
import path from "path";

const [dir, out] = process.argv.slice(2);
if (!dir || !out) {
  console.error("사용법: node scripts/pack-landing-frames.mjs <그림 폴더> <나갈 파일.bin>");
  process.exit(1);
}

const files = fs.readdirSync(dir).filter((name) => name.endsWith(".webp")).sort();
if (!files.length) {
  console.error(`webp 그림이 없습니다: ${dir}`);
  process.exit(1);
}

const frames = files.map((name) => fs.readFileSync(path.join(dir, name)));
const head = Buffer.alloc(4 * (frames.length + 1));
head.writeUInt32LE(frames.length, 0);
frames.forEach((frame, i) => head.writeUInt32LE(frame.length, 4 * (i + 1)));
fs.writeFileSync(out, Buffer.concat([head, ...frames]));
console.log(`${out}: ${frames.length}장, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
