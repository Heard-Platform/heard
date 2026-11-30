import { VoteButtonRow } from "../../VoteButton";
import { VotingLayout } from "../shared/VotingLayout";
import type { EventStatementCard } from "../../../types";

interface StatementVotingProps {
  card: EventStatementCard;
  cardsBehindCount: number;
  onAgree: () => void;
  onDisagree: () => void;
  onPass: () => void;
}

export function StatementVoting({
  card,
  cardsBehindCount,
  onAgree,
  onDisagree,
  onPass,
}: StatementVotingProps) {
  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        <VoteButtonRow
          onAgree={onAgree}
          onDisagree={onDisagree}
          onPass={onPass}
        />
      }
    />
  );
}
