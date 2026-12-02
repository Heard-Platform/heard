import { Eye, EyeOff } from "lucide-react";
import type {
  SupportViewAttendeeCard,
  SupportViewAttendeeStatement,
} from "../../../types";
import { formatElapsed, orderNewestFirst } from "../../../utils/event-support";
import { Button } from "../../ui/button";
import { AwaitingApprovalBox } from "./AwaitingApprovalBox";
import { SupportNote, SupportPanel } from "../support/SupportParts";

const CARD_TYPE_LABELS: Record<SupportViewAttendeeCard["type"], string> =
  {
    picker: "Pick",
    ranker: "Rank",
    slider: "Slider",
  };

interface EventApprovalProps {
  eventName: string;
  attendeeStatements: SupportViewAttendeeStatement[];
  attendeeCards: SupportViewAttendeeCard[];
  updatingIds: string[];
  now: number;
  onSetStatementHidden: (
    statement: SupportViewAttendeeStatement,
    isHidden: boolean,
  ) => void;
  onSetCardHidden: (
    card: SupportViewAttendeeCard,
    isHidden: boolean,
  ) => void;
}

export function EventApproval({
  eventName,
  attendeeStatements,
  attendeeCards,
  updatingIds,
  now,
  onSetStatementHidden,
  onSetCardHidden,
}: EventApprovalProps) {
  const reviewedStatements = attendeeStatements.filter(
    (statement) => !statement.isAwaitingApproval,
  );
  const reviewedRows = orderNewestFirst([
    ...reviewedStatements.map((statement) => ({
      item: statement,
      createdAt: statement.createdAt,
      typeLabel: null,
      onToggleHidden: () =>
        onSetStatementHidden(statement, !statement.isHidden),
    })),
    ...attendeeCards.map((card) => ({
      item: card,
      createdAt: card.createdAt,
      typeLabel: CARD_TYPE_LABELS[card.type],
      onToggleHidden: () => onSetCardHidden(card, !card.isHidden),
    })),
  ]);

  return (
    <div className="display-screen-bg min-h-dvh">
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <header>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {eventName}
          </h1>
          <p className="text-sm secondary-text">Statement approval</p>
        </header>
        <AwaitingApprovalBox
          attendeeStatements={attendeeStatements}
          updatingStatementIds={updatingIds}
          now={now}
          onSetStatementHidden={onSetStatementHidden}
        />
        <SupportPanel title={`Reviewed · ${reviewedRows.length}`}>
          {reviewedRows.length === 0 ? (
            <SupportNote>Nothing reviewed yet.</SupportNote>
          ) : (
            <ul className="divide-y">
              {reviewedRows.map(({ item, typeLabel, onToggleHidden }) => (
                <ReviewedRow
                  key={item.id}
                  item={item}
                  typeLabel={typeLabel}
                  isUpdating={updatingIds.includes(item.id)}
                  now={now}
                  onToggleHidden={onToggleHidden}
                />
              ))}
            </ul>
          )}
        </SupportPanel>
      </div>
    </div>
  );
}

interface ReviewedRowProps {
  item: Pick<
    SupportViewAttendeeStatement,
    "id" | "text" | "postNumber" | "isHidden" | "createdAt"
  >;
  typeLabel: string | null;
  isUpdating: boolean;
  now: number;
  onToggleHidden: () => void;
}

function ReviewedRow({
  item,
  typeLabel,
  isUpdating,
  now,
  onToggleHidden,
}: ReviewedRowProps) {
  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 ${item.isHidden ? "opacity-50" : ""}`}
    >
      <div className="min-w-0 space-y-1.5">
        <p className="font-semibold leading-snug">
          {item.isHidden && (
            <span className="mr-2 text-xs font-bold uppercase tracking-wider secondary-text">
              Hidden
            </span>
          )}
          {item.text}
        </p>
        <SupportNote>
          {typeLabel && `${typeLabel} · `}Q{item.postNumber} ·{" "}
          {formatElapsed(now - item.createdAt)} ago
        </SupportNote>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5"
        disabled={isUpdating}
        onClick={onToggleHidden}
      >
        {item.isHidden ? (
          <Eye className="h-4 w-4" />
        ) : (
          <EyeOff className="h-4 w-4" />
        )}
        {item.isHidden ? "Unhide" : "Hide"}
      </Button>
    </li>
  );
}
