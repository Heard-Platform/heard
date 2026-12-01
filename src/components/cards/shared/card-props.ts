import type { EventCardAnswer } from "../../../types";

export interface VotingCardProps<Card> {
  mode: "voting";
  card: Card;
  cardsBehindCount: number;
  onAnswer: (answer: EventCardAnswer) => void;
}

export interface ResultsCardProps<Card> {
  mode: "results";
  card: Card;
  yourAnswer?: EventCardAnswer;
}

export interface DisplayCardProps<Card> {
  mode: "display-spotlight" | "display-feed";
  card: Card;
}

export type CardProps<Card> =
  | VotingCardProps<Card>
  | ResultsCardProps<Card>
  | DisplayCardProps<Card>;
