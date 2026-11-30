import type { CardProps } from "../shared/card-props";
import { SliderFeedTile } from "./SliderFeedTile";
import { SliderResults } from "./SliderResults";
import { SliderSpotlight } from "./SliderSpotlight";
import { SliderVoting } from "./SliderVoting";
import type {
  EventCardAnswer,
  EventSliderCard,
} from "../../../types";

type SliderCardProps = CardProps<EventSliderCard>;

export function SliderCard(props: SliderCardProps) {
  if (props.mode === "voting") {
    const { card, cardsBehindCount, onAnswer } = props;
    return (
      <SliderVoting
        key={card.id}
        card={card}
        cardsBehindCount={cardsBehindCount}
        onAnswer={(value) => onAnswer({ type: "slider", value })}
      />
    );
  }
  if (props.mode === "results") {
    return (
      <SliderResults
        card={props.card}
        yourValue={getYourValue(props.yourAnswer)}
      />
    );
  }
  if (props.mode === "display-spotlight") {
    return <SliderSpotlight card={props.card} />;
  }
  if (props.mode === "display-feed") {
    return <SliderFeedTile card={props.card} />;
  }
}

const getYourValue = (
  yourAnswer?: EventCardAnswer,
): number | undefined =>
  yourAnswer?.type === "slider" ? yourAnswer.value : undefined;
