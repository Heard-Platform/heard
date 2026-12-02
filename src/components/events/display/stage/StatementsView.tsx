import { useTranslation } from "react-i18next";
import { Star } from "lucide-react";
import type { Statement } from "../../../../types";
import {
  getVoteShares,
  isAttendeeStatement,
} from "../../../../utils/event-display";

const VIEW_CLASS_NAME =
  "flex min-h-0 flex-1 flex-col gap-[0.6cqw] overflow-y-auto px-[3.75cqw] pb-[7.5cqw]";
const HEADINGS_CLASS_NAME =
  "stage-page-bg sticky top-0 z-10 flex shrink-0 justify-end gap-[1cqw] px-[1.3cqw] text-[0.95cqw] font-extrabold uppercase tracking-[0.08em]";
const PERCENT_CELL_CLASS_NAME = "w-[5.6cqw] text-right";
const ROW_CLASS_NAME =
  "stage-panel-bg relative grid min-h-[3.7cqw] w-full shrink-0 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-[1.4cqw] overflow-hidden rounded-[0.7cqw] px-[1.3cqw] py-[0.7cqw] text-left";
const ROW_TEXT_CLASS_NAME =
  "relative flex min-w-0 items-center gap-[0.8cqw] text-[1.75cqw] font-semibold leading-tight";
const ROW_CHIP_CLASS_NAME =
  "stage-pill inline-flex shrink-0 items-center gap-[0.3cqw] rounded-full px-[0.6cqw] py-[0.25cqw] text-[0.9cqw] font-bold uppercase tracking-wider";
const ROW_PERCENTS_CLASS_NAME =
  "relative flex gap-[1cqw] whitespace-nowrap text-[1.9cqw] font-extrabold leading-none tabular-nums";
const WAITING_CLASS_NAME =
  "stage-muted-text relative whitespace-nowrap text-[1.15cqw] font-semibold";
const SHARE_EDGE_CLASS_NAME = "absolute inset-y-0 w-[0.35cqw]";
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
        <span className={`stage-agree-text ${PERCENT_CELL_CLASS_NAME}`}>
          {t("agree")}
        </span>
        <span className={`stage-disagree-text ${PERCENT_CELL_CLASS_NAME}`}>
          {t("disagree")}
        </span>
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
      <span aria-hidden className="absolute inset-0 flex">
        <span
          className="stage-agree-tint-bg relative h-full transition-[width] duration-700 ease-out"
          style={{ width: `${voteShares.agree}%` }}
        >
          {voteShares.agree > 0 && (
            <span className={`stage-agree-fill left-0 ${SHARE_EDGE_CLASS_NAME}`} />
          )}
        </span>
        <span className="h-full flex-1" />
        <span
          className="stage-disagree-tint-bg relative h-full transition-[width] duration-700 ease-out"
          style={{ width: `${voteShares.disagree}%` }}
        >
          {voteShares.disagree > 0 && (
            <span className={`stage-disagree-fill right-0 ${SHARE_EDGE_CLASS_NAME}`} />
          )}
        </span>
      </span>
      <span className={ROW_TEXT_CLASS_NAME}>
        <span className="min-w-0 truncate">{statement.text}</span>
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
      {voteShares.total === 0 ? (
        <span className={WAITING_CLASS_NAME}>{t("waitingForVotes")}</span>
      ) : (
        <span className={ROW_PERCENTS_CLASS_NAME}>
          <span className={PERCENT_CELL_CLASS_NAME}>
            {Math.round(voteShares.agree)}%
          </span>
          <span className={PERCENT_CELL_CLASS_NAME}>
            {Math.round(voteShares.disagree)}%
          </span>
        </span>
      )}
    </button>
  );
}
