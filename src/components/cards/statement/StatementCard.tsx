import type { CardProps } from "../shared/card-props";
import { StatementFeedTile } from "./StatementFeedTile";
import { StatementResults } from "./StatementResults";
import { StatementSpotlight } from "./StatementSpotlight";
import { StatementVoting } from "./StatementVoting";
import type {
  EventCardAnswer,
  EventStatementCard,
  SimpleVoteType,
} from "../../../types";

type StatementCardProps = CardProps<EventStatementCard>;

export function StatementCard(props: StatementCardProps) {
  if (props.mode === "voting") {
    const { card, cardsBehindCount, onAnswer } = props;
    return (
      <StatementVoting
        key={card.id}
        card={card}
        cardsBehindCount={cardsBehindCount}
        onAgree={() => onAnswer({ type: "statement", vote: "agree" })}
        onDisagree={() =>
          onAnswer({ type: "statement", vote: "disagree" })
        }
        onPass={() => onAnswer({ type: "statement", vote: "pass" })}
      />
    );
  }
  if (props.mode === "results") {
    return (
      <StatementResults
        card={props.card}
        yourVote={getYourVote(props.yourAnswer)}
      />
    );
  }
  if (props.mode === "display-spotlight") {
    return <StatementSpotlight card={props.card} />;
  }
  if (props.mode === "display-feed") {
    return <StatementFeedTile card={props.card} />;
  }
}

const getYourVote = (
  yourAnswer?: EventCardAnswer,
): SimpleVoteType | undefined =>
  yourAnswer?.type === "statement" ? yourAnswer.vote : undefined;
