import { motion } from "motion/react";
import { GROW_TRANSITION } from "../shared/GrowingFill";
import { getStatementVoteShares } from "../../../utils/card-results";
import type {
  EventCardResultsSurface,
  EventStatementVoteCounts,
  SimpleVoteType,
} from "../../../types";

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

export const VOTE_LABELS: Record<SimpleVoteType, string> = {
  agree: "Agree",
  disagree: "Disagree",
  pass: "Pass",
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
      <div className={`flex overflow-hidden ${sizes.bar}`}>
        <VoteShareSegment
          className="agree-bg"
          sharePercent={voteShares.agreePercent}
        />
        <VoteShareSegment
          className="card-neutral-fill"
          sharePercent={voteShares.passPercent}
        />
        <VoteShareSegment
          className="disagree-bg"
          sharePercent={voteShares.disagreePercent}
        />
      </div>
      <div className={`flex justify-between ${sizes.labels}`}>
        <VoteShareLabel
          className="agree-text"
          label={VOTE_LABELS.agree}
          sharePercent={voteShares.agreePercent}
          isLeading={leadingVote === "agree"}
        />
        <VoteShareLabel
          className="secondary-text-strong"
          label={VOTE_LABELS.pass}
          sharePercent={voteShares.passPercent}
          isLeading={leadingVote === "pass"}
        />
        <VoteShareLabel
          className="disagree-text"
          label={VOTE_LABELS.disagree}
          sharePercent={voteShares.disagreePercent}
          isLeading={leadingVote === "disagree"}
        />
      </div>
    </>
  );
}

interface VoteShareSegmentProps {
  className: string;
  sharePercent: number;
}

function VoteShareSegment({
  className,
  sharePercent,
}: VoteShareSegmentProps) {
  return (
    <motion.div
      className={className}
      initial={{ width: 0 }}
      animate={{ width: `${sharePercent}%` }}
      transition={GROW_TRANSITION}
    />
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
