import { useTranslation } from "react-i18next";
import { QRCodeSVG } from "qrcode.react";
import { AVATAR_OPTIONS } from "../../../../utils/constants/avatars";
import { ProfilePic } from "../../../widgets/ProfilePic";

const HEADER_CLASS_NAME =
  "flex shrink-0 items-center gap-[1.9cqw] px-[3.75cqw] pt-[1.2cqw]";
const TOPIC_CLASS_NAME =
  "stage-panel-bg flex min-w-0 flex-1 items-center gap-[1.1cqw] rounded-[1.25cqw] px-[1.4cqw] py-[0.8cqw]";
const NOW_PILL_CLASS_NAME =
  "stage-pill flex h-[1.7cqw] shrink-0 items-center rounded-full px-[0.7cqw] text-[0.85cqw] font-extrabold uppercase tracking-[0.08em]";
const TOPIC_TITLE_CLASS_NAME =
  "line-clamp-2 text-[1.9cqw] font-bold leading-tight";
const TOPIC_DETAILS_CLASS_NAME =
  "stage-muted-text flex items-center gap-[0.6cqw] text-[1.1cqw] font-semibold";
const CROWD_HEAD_LIMIT = 5;
const CROWD_CLASS_NAME = "flex pl-[0.5cqw]";
const CROWD_HEAD_CLASS_NAME =
  "stage-page-border -ml-[0.5cqw] size-[1.8cqw] rounded-full border-[0.12cqw]";
const PAUSED_CLASS_NAME =
  "stage-pill rounded-full px-[0.8cqw] py-[0.2cqw] text-[0.9cqw] font-extrabold uppercase tracking-[0.08em]";
const QR_CLASS_NAME =
  "stage-qr-bg aspect-square w-[7.2cqw] rounded-[0.6cqw] p-[0.5cqw]";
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
        <span className="flex min-w-0 flex-col gap-[0.2cqw]">
          <span className={TOPIC_TITLE_CLASS_NAME}>{title}</span>
          <span className={TOPIC_DETAILS_CLASS_NAME}>
            <span className={NOW_PILL_CLASS_NAME}>{t("now")}</span>
            <span>
              {t("topicPosition", {
                position: topicPosition,
                total: topicCount,
              })}
            </span>
            <span>·</span>
            <span className={CROWD_CLASS_NAME}>
              {AVATAR_OPTIONS.slice(
                0,
                Math.min(peopleHere, CROWD_HEAD_LIMIT),
              ).map((avatar) => (
                <span
                  key={avatar.value}
                  className={CROWD_HEAD_CLASS_NAME}
                >
                  <ProfilePic animal={avatar.value} />
                </span>
              ))}
            </span>
            <span className="tabular-nums">
              {t("peopleHere", { count: peopleHere })}
            </span>
            {isVotingPaused && (
              <span className={PAUSED_CLASS_NAME}>
                {t("votingPaused")}
              </span>
            )}
          </span>
        </span>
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
