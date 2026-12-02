import { PickerCard } from "./picker/PickerCard";
import { RankerCard } from "./ranker/RankerCard";
import type {
  DisplayCardProps,
  ResultsCardProps,
  VotingCardProps,
} from "./shared/card-props";
import { SliderCard } from "./slider/SliderCard";
import { StatementCard } from "./statement/StatementCard";
import type { EventCard } from "../../types";

interface PostVotingCardProps extends VotingCardProps<EventCard> {
  onAddOption?: (label: string) => void;
  onRewrite: (text: string) => void;
}

type PostCardProps =
  | PostVotingCardProps
  | ResultsCardProps<EventCard>
  | DisplayCardProps<EventCard>;

export function PostCard(props: PostCardProps) {
  const { card } = props;
  if (card.type === "statement") {
    return <StatementCard {...props} card={card} />;
  }
  if (card.type === "picker") {
    return <PickerCard {...props} card={card} />;
  }
  if (card.type === "ranker") {
    return <RankerCard {...props} card={card} />;
  }
  if (card.type === "slider") {
    return <SliderCard {...props} card={card} />;
  }
}
