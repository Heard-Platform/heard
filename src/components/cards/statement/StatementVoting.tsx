import { useState } from "react";
import { ActionHint, VotingLayout } from "../shared/VotingLayout";
import { StatementShareBar, VOTE_LABELS } from "./StatementShareBar";
import { StatementVoteButtons } from "./StatementVoteButtons";
import { describeStatementResponders } from "../../../utils/card-results";
import type {
  EventStatementCard,
  SimpleVoteType,
} from "../../../types";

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
  const [yourVote, setYourVote] = useState<SimpleVoteType | null>(
    null,
  );

  const handleAgree = () => {
    setYourVote("agree");
    onAgree();
  };

  const handleDisagree = () => {
    setYourVote("disagree");
    onDisagree();
  };

  const handlePass = () => {
    setYourVote("pass");
    onPass();
  };

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        yourVote === null ? (
          <StatementVoteButtons
            onAgree={handleAgree}
            onDisagree={handleDisagree}
            onPass={handlePass}
          />
        ) : (
          <ActionHint>{describeYourVote(card, yourVote)}</ActionHint>
        )
      }
    >
      {yourVote !== null && (
        <>
          <div className="flex-1" />
          <StatementShareBar
            voteCounts={card.voteCounts}
            surface="results"
          />
        </>
      )}
    </VotingLayout>
  );
}

const describeYourVote = (
  card: EventStatementCard,
  yourVote: SimpleVoteType,
): string => {
  const responders = describeStatementResponders(card.voteCounts);
  return `You: ${VOTE_LABELS[yourVote]} · ${responders}`;
};
