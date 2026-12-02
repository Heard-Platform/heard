import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil } from "lucide-react";
import { ActionHint, VotingLayout } from "../shared/VotingLayout";
import { StatementShareBar, VOTE_LABELS } from "./StatementShareBar";
import { StatementVoteButtons } from "./StatementVoteButtons";
import { describeStatementResponders } from "../../../utils/card-results";
import type {
  EventStatementCard,
  VoteType,
} from "../../../types";

const REWRITE_BUTTON_CLASS_NAME =
  "secondary-text-strong flex shrink-0 cursor-pointer items-center gap-1.5 self-start text-sm font-semibold underline-offset-2 hover:underline";

interface StatementVotingProps {
  card: EventStatementCard;
  cardsBehindCount: number;
  onAgree: () => void;
  onDisagree: () => void;
  onPass: () => void;
  onSuperAgree: () => void;
  onRewrite: () => void;
}

export function StatementVoting({
  card,
  cardsBehindCount,
  onAgree,
  onDisagree,
  onPass,
  onSuperAgree,
  onRewrite,
}: StatementVotingProps) {
  const { t } = useTranslation(["statementCard"]);
  const [yourVote, setYourVote] = useState<VoteType | null>(
    null,
  );

  const handleAgree = () => {
    setYourVote("agree");
    onAgree();
  };

  const handleDisagree = () => {
    setYourVote("disagree");
    onDisagree();
  };

  const handlePass = () => {
    setYourVote("pass");
    onPass();
  };

  const handleSuperAgree = () => {
    setYourVote("super_agree");
    onSuperAgree();
  };

  return (
    <VotingLayout
      card={card}
      cardsBehindCount={cardsBehindCount}
      actions={
        yourVote === null ? (
          <StatementVoteButtons
            onAgree={handleAgree}
            onDisagree={handleDisagree}
            onPass={handlePass}
            onSuperAgree={handleSuperAgree}
          />
        ) : (
          <ActionHint>{describeYourVote(card, yourVote)}</ActionHint>
        )
      }
    >
      <button
        type="button"
        onClick={onRewrite}
        className={REWRITE_BUTTON_CLASS_NAME}
      >
        <Pencil className="size-3.5" />
        {t("rewriteLabel")}
      </button>
      {yourVote !== null && (
        <>
          <div className="flex-1" />
          <StatementShareBar
            voteCounts={card.voteCounts}
            surface="results"
          />
        </>
      )}
    </VotingLayout>
  );
}

const describeYourVote = (
  card: EventStatementCard,
  yourVote: VoteType,
): string => {
  const responders = describeStatementResponders(card.voteCounts);
  return `You: ${VOTE_LABELS[yourVote]} · ${responders}`;
};
