import type { AvatarAnimal } from "../utils/constants/avatars";
import type { VoteType } from "./index";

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
  superAgree: number;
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

export type EventCardType = EventCard["type"];

export type EventPostCard = Exclude<EventCard, EventStatementCard> & {
  createdAt: number;
};

export type NewEventCard =
  | { type: "statement"; text: string }
  | {
      type: "picker";
      text: string;
      selection: EventPickerSelection;
      layout: EventPickerLayout;
      optionLabels: string[];
    }
  | { type: "ranker"; text: string; optionLabels: string[] }
  | {
      type: "slider";
      text: string;
      lowLabel: string;
      highLabel: string;
    };

export type EventCardAnswer =
  | { type: "statement"; vote: VoteType }
  | { type: "picker"; optionIds: string[] }
  | { type: "ranker"; optionIds: string[] }
  | { type: "slider"; value: number };
