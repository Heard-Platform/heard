import { Star } from "lucide-react";
import { GrowingFill } from "../shared/GrowingFill";
import { getStatementVoteShares } from "../../../utils/card-results";
import type {
  EventCardResultsSurface,
  EventStatementVoteCounts,
  SimpleVoteType,
  VoteType,
} from "../../../types";

const AGREE_LABELS_CLASS_NAME = "flex items-center gap-[0.4em]";
const SUPER_AGREE_COUNT_CLASS_NAME =
  "card-super-agree-text inline-flex items-center gap-[0.2em] font-bold";

interface StatementShareBarSizes {
  bar: string;
  labels: string;
}

const SIZES_BY_SURFACE: Record<
  EventCardResultsSurface,
  StatementShareBarSizes
> = {
  results: {
    bar: "h-3 rounded-md",
    labels: "text-[13px]",
  },
  "display-spotlight": {
    bar: "h-[3.4cqw] rounded-[1cqw]",
    labels: "text-[2.4cqw]",
  },
  "display-feed": {
    bar: "h-[0.9cqw] rounded-[0.45cqw]",
    labels: "text-[1cqw]",
  },
};

export const VOTE_LABELS: Record<VoteType, string> = {
  agree: "Agree",
  disagree: "Disagree",
  pass: "Pass",
  super_agree: "Super agree",
};

interface StatementShareBarProps {
  voteCounts: EventStatementVoteCounts;
  surface: EventCardResultsSurface;
}

export function StatementShareBar({
  voteCounts,
  surface,
}: StatementShareBarProps) {
  const sizes = SIZES_BY_SURFACE[surface];
  const voteShares = getStatementVoteShares(voteCounts);
  const leadingVote = getLeadingVote(voteCounts);

  return (
    <>
      <div
        className={`card-neutral-fill relative overflow-hidden ${sizes.bar}`}
      >
        <GrowingFill
          sharePercent={voteShares.agreePercent}
          edge="left"
          className="card-agree-fill"
        />
        <GrowingFill
          sharePercent={voteShares.disagreePercent}
          edge="right"
          className="card-disagree-fill"
        />
      </div>
      <div className={`flex justify-between ${sizes.labels}`}>
        <span className={AGREE_LABELS_CLASS_NAME}>
          <VoteShareLabel
            className="card-agree-text"
            label={VOTE_LABELS.agree}
            sharePercent={voteShares.agreePercent}
            isLeading={leadingVote === "agree"}
          />
          {voteCounts.superAgree > 0 && (
            <span className={SUPER_AGREE_COUNT_CLASS_NAME}>
              <Star className="size-[1em] fill-current" />
              {voteCounts.superAgree}
            </span>
          )}
        </span>
        <VoteShareLabel
          className="secondary-text-strong"
          label={VOTE_LABELS.pass}
          sharePercent={voteShares.passPercent}
          isLeading={leadingVote === "pass"}
        />
        <VoteShareLabel
          className="card-disagree-text"
          label={VOTE_LABELS.disagree}
          sharePercent={voteShares.disagreePercent}
          isLeading={leadingVote === "disagree"}
        />
      </div>
    </>
  );
}

interface VoteShareLabelProps {
  className: string;
  label: string;
  sharePercent: number;
  isLeading: boolean;
}

function VoteShareLabel({
  className,
  label,
  sharePercent,
  isLeading,
}: VoteShareLabelProps) {
  return (
    <span
      className={`${className} ${isLeading ? "font-extrabold" : "font-medium"}`}
    >
      {label} {sharePercent}%
    </span>
  );
}

const getLeadingVote = (
  voteCounts: EventStatementVoteCounts,
): SimpleVoteType | null => {
  const { agree, disagree, pass } = voteCounts;
  if (agree + disagree + pass === 0) return null;
  if (agree >= disagree && agree >= pass) return "agree";
  if (disagree >= pass) return "disagree";
  return "pass";
};
