import type { AvatarAnimal } from "../utils/constants/avatars";
import type { SimpleVoteType } from "./index";

export type EventCardMode =
  | "voting"
  | "results"
  | "display-spotlight"
  | "display-feed";

export type EventCardResultsSurface = Exclude<
  EventCardMode,
  "voting"
>;

export type EventCardAuthor =
  | { kind: "host" }
  | { kind: "participant"; animal: AvatarAnimal }
  | { kind: "you"; animal: AvatarAnimal };

export interface EventStatementVoteCounts {
  agree: number;
  disagree: number;
  pass: number;
}

export interface EventStatementCard {
  type: "statement";
  id: string;
  text: string;
  author: EventCardAuthor;
  voteCounts: EventStatementVoteCounts;
}

export type EventPickerSelection = "one" | "any";

export type EventPickerLayout = "list" | "cloud";

export interface EventPickerOption {
  id: string;
  label: string;
  pickCount: number;
}

export interface EventPickerCard {
  type: "picker";
  id: string;
  text: string;
  author: EventCardAuthor;
  selection: EventPickerSelection;
  maximumPicks?: number;
  layout: EventPickerLayout;
  options: EventPickerOption[];
  responderCount: number;
}

export interface EventRankerOption {
  id: string;
  label: string;
  rankCounts: number[];
}

export interface EventRankerCard {
  type: "ranker";
  id: string;
  text: string;
  author: EventCardAuthor;
  options: EventRankerOption[];
  responderCount: number;
}

export interface EventSliderCard {
  type: "slider";
  id: string;
  text: string;
  author: EventCardAuthor;
  lowLabel: string;
  highLabel: string;
  answerCountsByValue: number[];
}

export type EventCard =
  | EventStatementCard
  | EventPickerCard
  | EventRankerCard
  | EventSliderCard;

export type EventCardAnswer =
  | { type: "statement"; vote: SimpleVoteType }
  | { type: "picker"; optionIds: string[] }
  | { type: "ranker"; optionIds: string[] }
  | { type: "slider"; value: number };
