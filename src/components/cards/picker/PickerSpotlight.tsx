import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { PickerResults } from "./PickerResults";
import { describePickerResponders } from "../../../utils/card-results";
import type { EventPickerCard } from "../../../types";

interface PickerSpotlightProps {
  card: EventPickerCard;
}

export function PickerSpotlight({ card }: PickerSpotlightProps) {
  return (
    <CardFace card={card} mode="display-spotlight">
      <PickerResults card={card} surface="display-spotlight" />
      <ResultsFootnote
        surface="display-spotlight"
        details={describePickerResponders(card)}
      />
    </CardFace>
  );
}
