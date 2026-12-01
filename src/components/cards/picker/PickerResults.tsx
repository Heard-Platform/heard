import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { PickerOptionShares } from "./PickerOptionShares";
import {
  describePickerResponders,
  describePickerYourPicks,
} from "../../../utils/card-results";
import type { EventPickerCard } from "../../../types";

interface PickerResultsProps {
  card: EventPickerCard;
  yourPickedOptionIds?: string[];
}

export function PickerResults({
  card,
  yourPickedOptionIds,
}: PickerResultsProps) {
  return (
    <CardFace card={card} mode="results">
      <PickerOptionShares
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
