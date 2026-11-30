import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { PickerOptionShares } from "./PickerOptionShares";
import { describePickerResponders } from "../../../utils/card-results";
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
        yourAnswerLabel={describeYourPicks(card, yourPickedOptionIds)}
        details={describePickerResponders(card)}
      />
    </CardFace>
  );
}

const describeYourPicks = (
  card: EventPickerCard,
  yourPickedOptionIds?: string[],
): string | undefined => {
  if (!yourPickedOptionIds) return undefined;
  const pickedOptions = card.options.filter((option) =>
    yourPickedOptionIds.includes(option.id),
  );
  if (pickedOptions.length === 0) return undefined;
  if (pickedOptions.length === 1) {
    return `You picked ${pickedOptions[0].label}`;
  }
  return `You picked ${pickedOptions.length}`;
};
