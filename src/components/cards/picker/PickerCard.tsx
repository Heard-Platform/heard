import type {
  DisplayCardProps,
  ResultsCardProps,
  VotingCardProps,
} from "../shared/card-props";
import { PickerFeedTile } from "./PickerFeedTile";
import { PickerResultsCard } from "./PickerResultsCard";
import { PickerSpotlight } from "./PickerSpotlight";
import { PickerVoting } from "./PickerVoting";
import type {
  EventCardAnswer,
  EventPickerCard,
} from "../../../types";

interface PickerVotingCardProps extends VotingCardProps<EventPickerCard> {
  onAddOption?: (label: string) => void;
}

type PickerCardProps =
  | PickerVotingCardProps
  | ResultsCardProps<EventPickerCard>
  | DisplayCardProps<EventPickerCard>;

export function PickerCard(props: PickerCardProps) {
  if (props.mode === "voting") {
    const { card, cardsBehindCount, onAnswer, onAddOption } = props;
    return (
      <PickerVoting
        key={card.id}
        card={card}
        cardsBehindCount={cardsBehindCount}
        onAnswer={(optionIds) =>
          onAnswer({ type: "picker", optionIds })
        }
        onAddOption={onAddOption}
      />
    );
  }
  if (props.mode === "results") {
    return (
      <PickerResultsCard
        card={props.card}
        yourPickedOptionIds={getYourPickedOptionIds(props.yourAnswer)}
      />
    );
  }
  if (props.mode === "display-spotlight") {
    return <PickerSpotlight card={props.card} />;
  }
  if (props.mode === "display-feed") {
    return <PickerFeedTile card={props.card} />;
  }
}

const getYourPickedOptionIds = (
  yourAnswer?: EventCardAnswer,
): string[] | undefined =>
  yourAnswer?.type === "picker" ? yourAnswer.optionIds : undefined;
