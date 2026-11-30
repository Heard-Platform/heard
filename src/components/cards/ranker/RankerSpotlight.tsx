import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { RankerStandings } from "./RankerStandings";
import { describeRankerResponders } from "../../../utils/card-results";
import type { EventRankerCard } from "../../../types";

interface RankerSpotlightProps {
  card: EventRankerCard;
}

export function RankerSpotlight({ card }: RankerSpotlightProps) {
  return (
    <CardFace card={card} mode="display-spotlight">
      <RankerStandings card={card} surface="display-spotlight" />
      <ResultsFootnote
        surface="display-spotlight"
        details={describeRankerResponders(card)}
      />
    </CardFace>
  );
}
