import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { RankerStandings } from "./RankerStandings";
import { describeRankerResponders } from "../../../utils/card-results";
import type { EventRankerCard } from "../../../types";

interface RankerResultsProps {
  card: EventRankerCard;
  yourOrderedOptionIds?: string[];
}

export function RankerResults({
  card,
  yourOrderedOptionIds,
}: RankerResultsProps) {
  return (
    <CardFace card={card} mode="results">
      <RankerStandings
        card={card}
        surface="results"
        yourOrderedOptionIds={yourOrderedOptionIds}
      />
      <ResultsFootnote
        surface="results"
        yourAnswerLabel={describeYourTopOption(
          card,
          yourOrderedOptionIds,
        )}
        details={describeRankerResponders(card)}
      />
    </CardFace>
  );
}

const describeYourTopOption = (
  card: EventRankerCard,
  yourOrderedOptionIds?: string[],
): string | undefined => {
  const yourTopOption = card.options.find(
    (option) => option.id === yourOrderedOptionIds?.[0],
  );
  return yourTopOption && `Your #1: ${yourTopOption.label}`;
};
