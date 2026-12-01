import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { StatementShareBar } from "./StatementShareBar";
import { describeStatementResponders } from "../../../utils/card-results";
import type { EventStatementCard } from "../../../types";

interface StatementSpotlightProps {
  card: EventStatementCard;
}

export function StatementSpotlight({
  card,
}: StatementSpotlightProps) {
  return (
    <CardFace card={card} mode="display-spotlight">
      <StatementShareBar
        voteCounts={card.voteCounts}
        surface="display-spotlight"
      />
      <ResultsFootnote
        surface="display-spotlight"
        details={describeStatementResponders(card.voteCounts)}
      />
    </CardFace>
  );
}
