import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { RankerStandings } from "./RankerStandings";
import { describeRankerResponders } from "../../../utils/card-results";
import type { EventRankerCard } from "../../../types";

interface RankerFeedTileProps {
  card: EventRankerCard;
}

export function RankerFeedTile({ card }: RankerFeedTileProps) {
  return (
    <CardFace card={card} mode="display-feed">
      <RankerStandings card={card} surface="display-feed" />
      <ResultsFootnote
        surface="display-feed"
        details={describeRankerResponders(card)}
      />
    </CardFace>
  );
}
