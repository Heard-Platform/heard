import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { PickerResults } from "./PickerResults";
import { describePickerResponders } from "../../../utils/card-results";
import type { EventPickerCard } from "../../../types";

interface PickerFeedTileProps {
  card: EventPickerCard;
}

export function PickerFeedTile({ card }: PickerFeedTileProps) {
  return (
    <CardFace card={card} mode="display-feed">
      <PickerResults card={card} surface="display-feed" />
      <ResultsFootnote
        surface="display-feed"
        details={describePickerResponders(card)}
      />
    </CardFace>
  );
}
