import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { SliderHistogram } from "./SliderHistogram";
import {
  describeSliderRoomAnswers,
  getSliderSummary,
} from "../../../utils/card-results";
import type { EventSliderCard } from "../../../types";

interface SliderFeedTileProps {
  card: EventSliderCard;
}

export function SliderFeedTile({ card }: SliderFeedTileProps) {
  return (
    <CardFace card={card} mode="display-feed">
      <SliderHistogram card={card} surface="display-feed" />
      <ResultsFootnote
        surface="display-feed"
        details={describeSliderRoomAnswers(getSliderSummary(card))}
      />
    </CardFace>
  );
}
