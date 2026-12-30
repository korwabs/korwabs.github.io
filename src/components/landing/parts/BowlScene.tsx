import { useCopy } from "../language";
import Phrase from "../Phrase";
import { CopyAddress, EMAIL, MailButton } from "./Mail";
import s from "./BowlScene.module.css";

/** 물이 담긴 그릇 곁에서 메일을 권한다. 홈의 끝과 문의의 처음이 같은 장면이다 */
export default function BowlScene({ as: Title }: { as: "h1" | "h2" }) {
  const { contact } = useCopy();
  return (
    <div className="stage" data-stage>
      <div className={s.words} data-words>
        <Title className="call">
          <Phrase text={contact.title} />
        </Title>
        <a className={s.address} href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <div className="acts">
          <MailButton />
          <CopyAddress />
        </div>
      </div>
    </div>
  );
}
