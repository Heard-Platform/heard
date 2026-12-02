import { useTranslation } from "react-i18next";
import { QRCodeSVG } from "qrcode.react";
import { AVATAR_OPTIONS } from "../../../../utils/constants/avatars";
import { ProfilePic } from "../../../widgets/ProfilePic";

const HEADER_CLASS_NAME =
  "flex shrink-0 items-center gap-[1.9cqw] px-[3.75cqw] pt-[1.4cqw]";
const TOPIC_CLASS_NAME =
  "stage-panel-bg flex min-w-0 items-center gap-[1.1cqw] rounded-[1.25cqw] px-[1.4cqw] py-[0.8cqw]";
const NOW_PILL_CLASS_NAME =
  "stage-pill flex h-[2cqw] shrink-0 items-center rounded-full px-[0.8cqw] text-[0.95cqw] font-extrabold uppercase tracking-[0.08em]";
const TOPIC_TITLE_CLASS_NAME =
  "line-clamp-2 text-[1.9cqw] font-bold leading-tight";
const TOPIC_POSITION_CLASS_NAME =
  "stage-muted-text text-[1.1cqw] font-semibold";
const CROWD_HEAD_LIMIT = 5;
const HEADCOUNT_ROW_CLASS_NAME = "flex items-center gap-[0.8cqw]";
const CROWD_CLASS_NAME = "flex pl-[0.6cqw]";
const CROWD_HEAD_CLASS_NAME =
  "stage-page-border -ml-[0.6cqw] size-[2.4cqw] rounded-full border-[0.15cqw]";
const HEADCOUNT_CLASS_NAME =
  "stage-muted-text flex shrink-0 flex-col items-end gap-[0.4cqw] text-[1.2cqw] font-semibold";
const PAUSED_CLASS_NAME =
  "stage-pill rounded-full px-[0.8cqw] py-[0.3cqw] text-[0.95cqw] font-extrabold uppercase tracking-[0.08em]";
const QR_CLASS_NAME =
  "stage-qr-bg aspect-square w-[8cqw] rounded-[0.6cqw] p-[0.55cqw]";
const JOIN_LABEL_CLASS_NAME =
  "stage-accent-text text-center text-[0.95cqw] font-bold tracking-wide";

interface HeaderProps {
  title: string;
  topicPosition: number;
  topicCount: number;
  peopleHere: number;
  isVotingPaused: boolean;
  joinUrl: string;
  joinLabel: string;
}

export function Header({
  title,
  topicPosition,
  topicCount,
  peopleHere,
  isVotingPaused,
  joinUrl,
  joinLabel,
}: HeaderProps) {
  const { t } = useTranslation(["display"]);

  return (
    <div className={HEADER_CLASS_NAME}>
      <div className={TOPIC_CLASS_NAME}>
        <span className={NOW_PILL_CLASS_NAME}>{t("now")}</span>
        <span className="flex min-w-0 flex-col gap-[0.2cqw]">
          <span className={TOPIC_TITLE_CLASS_NAME}>{title}</span>
          <span className={TOPIC_POSITION_CLASS_NAME}>
            {t("topicPosition", {
              position: topicPosition,
              total: topicCount,
            })}
          </span>
        </span>
      </div>
      <span className="flex-1" />
      <div className={HEADCOUNT_CLASS_NAME}>
        <span className={HEADCOUNT_ROW_CLASS_NAME}>
          <span className={CROWD_CLASS_NAME}>
            {AVATAR_OPTIONS.slice(
              0,
              Math.min(peopleHere, CROWD_HEAD_LIMIT),
            ).map((avatar) => (
              <span key={avatar.value} className={CROWD_HEAD_CLASS_NAME}>
                <ProfilePic animal={avatar.value} />
              </span>
            ))}
          </span>
          <span className="tabular-nums">
            {t("peopleHere", { count: peopleHere })}
          </span>
        </span>
        {isVotingPaused && (
          <span className={PAUSED_CLASS_NAME}>{t("votingPaused")}</span>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-[0.4cqw]">
        <div className={QR_CLASS_NAME}>
          <QRCodeSVG
            value={joinUrl}
            bgColor="transparent"
            className="block h-full w-full"
          />
        </div>
        <p className={JOIN_LABEL_CLASS_NAME}>{joinLabel}</p>
      </div>
    </div>
  );
}
