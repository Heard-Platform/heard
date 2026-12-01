import type { CardProps } from "../shared/card-props";
import { RankerFeedTile } from "./RankerFeedTile";
import { RankerResults } from "./RankerResults";
import { RankerSpotlight } from "./RankerSpotlight";
import { RankerVoting } from "./RankerVoting";
import type {
  EventCardAnswer,
  EventRankerCard,
} from "../../../types";

type RankerCardProps = CardProps<EventRankerCard>;

export function RankerCard(props: RankerCardProps) {
  if (props.mode === "voting") {
    const { card, cardsBehindCount, onAnswer } = props;
    return (
      <RankerVoting
        key={card.id}
        card={card}
        cardsBehindCount={cardsBehindCount}
        onAnswer={(optionIds) =>
          onAnswer({ type: "ranker", optionIds })
        }
      />
    );
  }
  if (props.mode === "results") {
    return (
      <RankerResults
        card={props.card}
        yourOrderedOptionIds={getYourOrderedOptionIds(
          props.yourAnswer,
        )}
      />
    );
  }
  if (props.mode === "display-spotlight") {
    return <RankerSpotlight card={props.card} />;
  }
  if (props.mode === "display-feed") {
    return <RankerFeedTile card={props.card} />;
  }
}

const getYourOrderedOptionIds = (
  yourAnswer?: EventCardAnswer,
): string[] | undefined =>
  yourAnswer?.type === "ranker" ? yourAnswer.optionIds : undefined;
