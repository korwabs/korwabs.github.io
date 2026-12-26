import { Fragment } from "react";

/* 문구의 줄바꿈 표시를 그린다(약속은 copy.ts 머리말).
   반드시 바뀌는 줄은 .ln, 문장은 .sn, 의미 덩어리는 .ch로 감싼다. 줄은 이 경계에서만 바뀐다.
   덩어리 사이에는 진짜 빈칸을 넣어 복사하거나 읽어 줄 때 낱말이 붙지 않게 한다 */
const SENTENCE_END = /[.?!]["”]?$/;

/** 한 줄을 문장으로, 문장을 의미 덩어리로 나눈다 */
function toSentences(line: string): string[][] {
  const sentences: string[][] = [[]];
  for (const chunk of line.split("|")) {
    sentences[sentences.length - 1].push(chunk);
    if (SENTENCE_END.test(chunk)) sentences.push([]);
  }
  return sentences.filter((chunks) => chunks.length);
}

const Chunks = ({ chunks }: { chunks: string[] }) =>
  chunks.length === 1 ? (
    <>{chunks[0]}</>
  ) : (
    <>
      {chunks.map((chunk, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="ch">{chunk}</span>
        </Fragment>
      ))}
    </>
  );

/** 문장이 둘 이상이면 문장마다 묶는다. 다 들어가지 않는 문장은 새 줄에서 시작한다 */
const Line = ({ line }: { line: string }) => {
  const sentences = toSentences(line);
  if (sentences.length === 1) return <Chunks chunks={sentences[0]} />;
  return (
    <>
      {sentences.map((chunks, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="sn">
            <Chunks chunks={chunks} />
          </span>
        </Fragment>
      ))}
    </>
  );
};

export default function Phrase({ text }: { text: string }) {
  const lines = text.split("\n");
  if (lines.length === 1) return <Line line={text} />;
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && "\n"}
          <span className="ln">
            <Line line={line} />
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** 표시를 뺀 글자. 읽어 주는 이름에 쓴다 */
export const plain = (text: string) => text.replace(/[|\n]/g, " ").replace(/ +/g, " ");
