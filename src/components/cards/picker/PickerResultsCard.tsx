import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { PickerResults } from "./PickerResults";
import {
  describePickerResponders,
  describePickerYourPicks,
} from "../../../utils/card-results";
import type { EventPickerCard } from "../../../types";

interface PickerResultsCardProps {
  card: EventPickerCard;
  yourPickedOptionIds?: string[];
}

export function PickerResultsCard({
  card,
  yourPickedOptionIds,
}: PickerResultsCardProps) {
  return (
    <CardFace card={card} mode="results">
      <PickerResults
        card={card}
        surface="results"
        yourPickedOptionIds={yourPickedOptionIds}
      />
      <ResultsFootnote
        surface="results"
        yourAnswerLabel={describePickerYourPicks(
          card,
          yourPickedOptionIds,
        )}
        details={describePickerResponders(card)}
      />
    </CardFace>
  );
}
