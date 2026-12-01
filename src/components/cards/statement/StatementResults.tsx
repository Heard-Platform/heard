import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { StatementShareBar, VOTE_LABELS } from "./StatementShareBar";
import { describeStatementResponders } from "../../../utils/card-results";
import type {
  EventStatementCard,
  SimpleVoteType,
} from "../../../types";

interface StatementResultsProps {
  card: EventStatementCard;
  yourVote?: SimpleVoteType;
}

export function StatementResults({
  card,
  yourVote,
}: StatementResultsProps) {
  return (
    <CardFace card={card} mode="results">
      <StatementShareBar
        voteCounts={card.voteCounts}
        surface="results"
      />
      <ResultsFootnote
        surface="results"
        yourAnswerLabel={yourVote && `You: ${VOTE_LABELS[yourVote]}`}
        details={describeStatementResponders(card.voteCounts)}
      />
    </CardFace>
  );
}
