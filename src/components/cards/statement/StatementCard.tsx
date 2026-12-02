import type {
  DisplayCardProps,
  ResultsCardProps,
  VotingCardProps,
} from "../shared/card-props";
import { StatementFeedTile } from "./StatementFeedTile";
import { StatementResults } from "./StatementResults";
import { StatementSpotlight } from "./StatementSpotlight";
import { StatementVoting } from "./StatementVoting";
import type {
  EventCardAnswer,
  EventStatementCard,
  VoteType,
} from "../../../types";

interface StatementVotingCardProps
  extends VotingCardProps<EventStatementCard> {
  onRewrite: (text: string) => void;
}

type StatementCardProps =
  | StatementVotingCardProps
  | ResultsCardProps<EventStatementCard>
  | DisplayCardProps<EventStatementCard>;

export function StatementCard(props: StatementCardProps) {
  if (props.mode === "voting") {
    const { card, cardsBehindCount, onAnswer, onRewrite } = props;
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
        onSuperAgree={() =>
          onAnswer({ type: "statement", vote: "super_agree" })
        }
        onRewrite={() => onRewrite(card.text)}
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
): VoteType | undefined =>
  yourAnswer?.type === "statement" ? yourAnswer.vote : undefined;
