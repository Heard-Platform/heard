import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { SliderHistogram } from "./SliderHistogram";
import {
  describeSliderRoomAnswers,
  getSliderSummary,
} from "../../../utils/card-results";
import type { EventSliderCard } from "../../../types";

interface SliderSpotlightProps {
  card: EventSliderCard;
}

export function SliderSpotlight({ card }: SliderSpotlightProps) {
  return (
    <CardFace card={card} mode="display-spotlight">
      <SliderHistogram card={card} surface="display-spotlight" />
      <ResultsFootnote
        surface="display-spotlight"
        details={describeSliderRoomAnswers(getSliderSummary(card))}
      />
    </CardFace>
  );
}
