import type { EventCardResultsSurface } from "../../../types";

const SIZE_BY_SURFACE: Record<EventCardResultsSurface, string> = {
  results: "text-xs",
  "display-spotlight": "text-[1.5cqw]",
  "display-feed": "text-[0.9cqw]",
};

interface ResultsFootnoteProps {
  surface: EventCardResultsSurface;
  yourAnswerLabel?: string;
  details: string;
}

export function ResultsFootnote({
  surface,
  yourAnswerLabel,
  details,
}: ResultsFootnoteProps) {
  const parts = yourAnswerLabel
    ? [yourAnswerLabel, details]
    : [details];
  return (
    <p
      className={`secondary-text-strong font-semibold ${SIZE_BY_SURFACE[surface]}`}
    >
      {parts.join(" · ")}
    </p>
  );
}
