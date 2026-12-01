import { Button } from "../../ui/button";

const VOTE_BUTTON_CLASS_NAME = "h-14 rounded-2xl text-base font-bold";

interface StatementVoteButtonsProps {
  onAgree: () => void;
  onDisagree: () => void;
  onPass: () => void;
}

export function StatementVoteButtons({
  onAgree,
  onDisagree,
  onPass,
}: StatementVoteButtonsProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <Button
        type="button"
        onClick={onDisagree}
        className={`card-disagree-solid-bg ${VOTE_BUTTON_CLASS_NAME}`}
      >
        Disagree
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={onPass}
        className={`normal-bg card-pass-border border-[1.5px] ${VOTE_BUTTON_CLASS_NAME}`}
      >
        <span className="secondary-text-strong">Pass</span>
      </Button>
      <Button
        type="button"
        onClick={onAgree}
        className={`card-agree-solid-bg ${VOTE_BUTTON_CLASS_NAME}`}
      >
        Agree
      </Button>
    </div>
  );
}
