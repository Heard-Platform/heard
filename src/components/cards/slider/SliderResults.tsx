import { CardFace } from "../shared/CardFace";
import { ResultsFootnote } from "../shared/ResultsFootnote";
import { SliderHistogram } from "./SliderHistogram";
import {
  describeSliderRoomAnswers,
  getSliderSummary,
} from "../../../utils/card-results";
import type { EventSliderCard } from "../../../types";

interface SliderResultsProps {
  card: EventSliderCard;
  yourValue?: number;
}

export function SliderResults({
  card,
  yourValue,
}: SliderResultsProps) {
  return (
    <CardFace card={card} mode="results">
      <SliderHistogram
        card={card}
        surface="results"
        yourValue={yourValue}
      />
      <ResultsFootnote
        surface="results"
        yourAnswerLabel={
          yourValue === undefined
            ? undefined
            : `You said ${yourValue}`
        }
        details={describeSliderRoomAnswers(getSliderSummary(card))}
      />
    </CardFace>
  );
}
