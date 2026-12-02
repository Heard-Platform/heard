import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { StatementShareBar } from "./StatementShareBar";
import { describeStatementVotes } from "../../../utils/card-results";
import type { EventStatementCard } from "../../../types";

interface StatementFeedTileProps {
  card: EventStatementCard;
}

export function StatementFeedTile({ card }: StatementFeedTileProps) {
  return (
    <CardFace card={card} mode="display-feed">
      <StatementShareBar
        voteCounts={card.voteCounts}
        surface="display-feed"
      />
      <ResultsFootnote
        surface="display-feed"
        details={describeStatementVotes(card.voteCounts)}
      />
    </CardFace>
  );
}
