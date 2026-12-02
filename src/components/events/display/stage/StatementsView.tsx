import { useTranslation } from "react-i18next";
import { Star } from "lucide-react";
import type { Statement } from "../../../../types";
import {
  getVoteShares,
  isAttendeeStatement,
} from "../../../../utils/event-display";

const VIEW_CLASS_NAME =
  "flex min-h-0 flex-1 flex-col gap-[1.1cqw] overflow-y-auto px-[7.5cqw] pb-[7.5cqw]";
const HEADINGS_CLASS_NAME =
  "stage-muted-text stage-page-bg sticky top-0 z-10 flex shrink-0 items-center gap-[1.9cqw] px-[1.6cqw] pb-[0.3cqw] text-[1.1cqw] font-extrabold uppercase tracking-[0.08em]";
const SHARES_COLUMN_CLASS_NAME =
  "flex w-[32.8cqw] shrink-0 justify-between";
const VOTES_COLUMN_CLASS_NAME = "w-[5.5cqw] shrink-0 text-right";
const ROW_CLASS_NAME =
  "stage-panel-bg flex min-h-[5cqw] w-full shrink-0 cursor-pointer items-center gap-[1.9cqw] rounded-[1.25cqw] px-[1.6cqw] py-[0.8cqw] text-left";
const ROW_TEXT_CLASS_NAME =
  "flex min-w-0 flex-1 flex-wrap items-center gap-[0.8cqw] text-[1.72cqw] font-semibold leading-tight";
const ROW_CHIP_CLASS_NAME =
  "stage-pill inline-flex items-center gap-[0.3cqw] rounded-full px-[0.6cqw] py-[0.25cqw] text-[0.9cqw] font-bold uppercase tracking-wider";
const ROW_SHARES_CLASS_NAME =
  "flex w-[32.8cqw] shrink-0 flex-col gap-[0.5cqw]";
const SHARE_BAR_CLASS_NAME =
  "flex h-[1.4cqw] overflow-hidden rounded-full";
const SHARE_PERCENTS_CLASS_NAME =
  "flex justify-between text-[1.25cqw] font-bold tabular-nums";
const ROW_VOTES_CLASS_NAME =
  "stage-muted-text w-[5.5cqw] shrink-0 text-right text-[1.56cqw] font-bold tabular-nums";
const EMPTY_CLASS_NAME =
  "stage-muted-text py-[4cqw] text-center text-[1.6cqw] font-semibold";

interface StatementsViewProps {
  statements: Statement[];
  startedAt: number | null;
  onSelectStatement: (statementId: string) => void;
}

export function StatementsView({
  statements,
  startedAt,
  onSelectStatement,
}: StatementsViewProps) {
  const { t } = useTranslation(["display"]);

  return (
    <div className={VIEW_CLASS_NAME}>
      <div className={HEADINGS_CLASS_NAME}>
        <span className="flex-1">{t("statementsHeading")}</span>
        <span className={SHARES_COLUMN_CLASS_NAME}>
          <span className="stage-agree-text">{t("agree")}</span>
          <span>{t("pass")}</span>
          <span className="stage-disagree-text">{t("disagree")}</span>
        </span>
        <span className={VOTES_COLUMN_CLASS_NAME}>{t("votes")}</span>
      </div>
      {statements.length === 0 && (
        <p className={EMPTY_CLASS_NAME}>{t("noStatements")}</p>
      )}
      {statements.map((statement) => (
        <StatementLine
          key={statement.id}
          statement={statement}
          isFromTheRoom={isAttendeeStatement(statement, startedAt)}
          onSelect={onSelectStatement}
        />
      ))}
    </div>
  );
}

interface StatementLineProps {
  statement: Statement;
  isFromTheRoom: boolean;
  onSelect: (statementId: string) => void;
}

function StatementLine({
  statement,
  isFromTheRoom,
  onSelect,
}: StatementLineProps) {
  const { t } = useTranslation(["display"]);
  const voteShares = getVoteShares(statement);

  return (
    <button
      type="button"
      onClick={() => onSelect(statement.id)}
      className={ROW_CLASS_NAME}
    >
      <span className={ROW_TEXT_CLASS_NAME}>
        <span>{statement.text}</span>
        {isFromTheRoom && (
          <span className={ROW_CHIP_CLASS_NAME}>
            {t("fromTheRoom")}
          </span>
        )}
        {statement.superAgrees > 0 && (
          <span className={ROW_CHIP_CLASS_NAME}>
            <Star className="size-[0.9cqw] fill-current" />
            {statement.superAgrees}
          </span>
        )}
      </span>
      <span className={ROW_SHARES_CLASS_NAME}>
        <span className={SHARE_BAR_CLASS_NAME}>
          <span
            className="stage-agree-fill"
            style={{ width: `${voteShares.agree}%` }}
          />
          <span
            className="stage-pass-fill"
            style={{ width: `${voteShares.pass}%` }}
          />
          <span
            className="stage-disagree-fill"
            style={{ width: `${voteShares.disagree}%` }}
          />
        </span>
        <span className={SHARE_PERCENTS_CLASS_NAME}>
          <span className="stage-agree-text">
            {Math.round(voteShares.agree)}%
          </span>
          <span className="stage-muted-text">
            {Math.round(voteShares.pass)}%
          </span>
          <span className="stage-disagree-text">
            {Math.round(voteShares.disagree)}%
          </span>
        </span>
      </span>
      <span className={ROW_VOTES_CLASS_NAME}>{voteShares.total}</span>
    </button>
  );
}
