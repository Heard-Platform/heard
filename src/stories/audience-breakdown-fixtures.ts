import type {
  AudienceBreakdownOption,
  AudienceBreakdownQuestion,
} from "../types";

const audienceShare = (
  label: string,
  percent: number,
): AudienceBreakdownOption => ({ label, percent, isOptOut: false });

const optOutShare = (percent: number): AudienceBreakdownOption => ({
  label: "Prefer not to say",
  percent,
  isOptOut: true,
});

const ROLE_BREAKDOWN: AudienceBreakdownQuestion = {
  questionId: 1,
  text: "Are you a...",
  multiSelect: false,
  hasEnoughAnswers: true,
  options: [
    audienceShare("Undergrad student", 55),
    audienceShare("Grad student", 20),
    audienceShare("Faculty", 10),
    audienceShare("Other", 10),
    optOutShare(5),
  ],
  hasHiddenAnswers: false,
};

const FIELD_BREAKDOWN: AudienceBreakdownQuestion = {
  questionId: 2,
  text: "What is your field of study or work?",
  multiSelect: false,
  hasEnoughAnswers: true,
  options: [
    audienceShare("Humanities", 15),
    audienceShare("Social sciences", 30),
    audienceShare("STEM", 15),
    audienceShare("Law or policy", 25),
    audienceShare("Other", 10),
  ],
  hasHiddenAnswers: true,
};

const POLITICAL_ORIENTATION_BREAKDOWN: AudienceBreakdownQuestion = {
  questionId: 3,
  text: "How would you describe your political orientation?",
  multiSelect: false,
  hasEnoughAnswers: true,
  options: [
    audienceShare("Conservative", 15),
    audienceShare("Moderate", 25),
    audienceShare("Liberal", 30),
    audienceShare("Progressive", 20),
    audienceShare("Other", 5),
    optOutShare(5),
  ],
  hasHiddenAnswers: false,
};

const GENDER_BREAKDOWN: AudienceBreakdownQuestion = {
  questionId: 4,
  text: "What is your gender?",
  multiSelect: false,
  hasEnoughAnswers: false,
  options: [],
  hasHiddenAnswers: false,
};

const IDENTITY_BREAKDOWN: AudienceBreakdownQuestion = {
  questionId: 5,
  text: "How do you identify?",
  multiSelect: true,
  hasEnoughAnswers: true,
  options: [
    audienceShare("White", 40),
    audienceShare("Black", 15),
    audienceShare("Arab", 10),
    audienceShare("Jewish", 20),
    audienceShare("Muslim", 15),
    audienceShare("Christian", 30),
    audienceShare("Other", 15),
  ],
  hasHiddenAnswers: true,
};

export const FULL_ROOM_BREAKDOWN = [
  ROLE_BREAKDOWN,
  FIELD_BREAKDOWN,
  POLITICAL_ORIENTATION_BREAKDOWN,
  GENDER_BREAKDOWN,
  IDENTITY_BREAKDOWN,
];

export const toNotEnoughAnswers = (
  question: AudienceBreakdownQuestion,
): AudienceBreakdownQuestion => ({
  ...question,
  hasEnoughAnswers: false,
  options: [],
  hasHiddenAnswers: false,
});
