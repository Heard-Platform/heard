
import { Environment } from "../../types";
import { getEnvironment } from "./general";

export enum FeatureFlags {
  ONLY_JOINED_COMMUNITIES = "ONLY_JOINED_COMMUNITIES",
  DEMOGRAPHICS = "DEMOGRAPHICS",
  EVENTS = "EVENTS",
  FLYER_SWIPE = "FLYER_SWIPE",
  CIVIC_FLYER_RESULTS = "CIVIC_FLYER_RESULTS",
  STREAMLINED_CREATION = "STREAMLINED_CREATION",
  FEEDBACK_CARDS = "FEEDBACK_CARDS",
  LIVE_EVENTS = "LIVE_EVENTS",
  CHANCE_CARD = "CHANCE_CARD",
  VOTE_RESULT_SNACKBAR = "VOTE_RESULT_SNACKBAR",
  QUICK_FLYER_VOTE = "QUICK_FLYER_VOTE",
  EVENT_ONBOARDING_QUESTIONS = "EVENT_ONBOARDING_QUESTIONS",
  STATEMENT_APPROVAL = "STATEMENT_APPROVAL",
  FLYER_EVENT_INVITE = "FLYER_EVENT_INVITE",
  SUPER_AGREE = "SUPER_AGREE",
  NEW_EVENT_DISPLAY = "NEW_EVENT_DISPLAY",
  EVENT_CARDS = "EVENT_CARDS",
  REPORT_AUDIENCE_SWITCH = "REPORT_AUDIENCE_SWITCH",
  REPORT_DEMOGRAPHICS = "REPORT_DEMOGRAPHICS",
  REPORT_DOWNLOAD = "REPORT_DOWNLOAD",
  POST_LIKES = "POST_LIKES",
  POST_HEADER = "POST_HEADER",
  DECK_MAKER = "DECK_MAKER",
}

export interface FeatureFlagsConfig {
  [FeatureFlags.ONLY_JOINED_COMMUNITIES]: boolean;
  [FeatureFlags.DEMOGRAPHICS]: boolean;
  [FeatureFlags.EVENTS]: boolean;
  [FeatureFlags.FLYER_SWIPE]: boolean;
  [FeatureFlags.CIVIC_FLYER_RESULTS]: boolean;
  [FeatureFlags.STREAMLINED_CREATION]: boolean;
  [FeatureFlags.FEEDBACK_CARDS]: boolean;
  [FeatureFlags.LIVE_EVENTS]: boolean;
  [FeatureFlags.CHANCE_CARD]: boolean;
  [FeatureFlags.VOTE_RESULT_SNACKBAR]: boolean;
  [FeatureFlags.QUICK_FLYER_VOTE]: boolean;
  [FeatureFlags.EVENT_ONBOARDING_QUESTIONS]: boolean;
  [FeatureFlags.STATEMENT_APPROVAL]: boolean;
  [FeatureFlags.FLYER_EVENT_INVITE]: boolean;
  [FeatureFlags.SUPER_AGREE]: boolean;
  [FeatureFlags.NEW_EVENT_DISPLAY]: boolean;
  [FeatureFlags.EVENT_CARDS]: boolean;
  [FeatureFlags.REPORT_AUDIENCE_SWITCH]: boolean;
  [FeatureFlags.REPORT_DEMOGRAPHICS]: boolean;
  [FeatureFlags.REPORT_DOWNLOAD]: boolean;
  [FeatureFlags.POST_LIKES]: boolean;
  [FeatureFlags.POST_HEADER]: boolean;
  [FeatureFlags.DECK_MAKER]: boolean;
}

export const FEATURE_FLAGS: Record<Environment, FeatureFlagsConfig> = {
  production: {
    ONLY_JOINED_COMMUNITIES: true,
    DEMOGRAPHICS: true,
    EVENTS: true,
    FLYER_SWIPE: true,
    CIVIC_FLYER_RESULTS: true,
    STREAMLINED_CREATION: true,
    FEEDBACK_CARDS: true,
    LIVE_EVENTS: true,
    CHANCE_CARD: false,
    VOTE_RESULT_SNACKBAR: true,
    QUICK_FLYER_VOTE: true,
    EVENT_ONBOARDING_QUESTIONS: true,
    STATEMENT_APPROVAL: true,
    FLYER_EVENT_INVITE: true,
    SUPER_AGREE: true,
    NEW_EVENT_DISPLAY: true,
    EVENT_CARDS: true,
    REPORT_AUDIENCE_SWITCH: true,
    REPORT_DEMOGRAPHICS: true,
    REPORT_DOWNLOAD: true,
    POST_LIKES: true,
    POST_HEADER: true,
    DECK_MAKER: false,
  },
  development: {
    ONLY_JOINED_COMMUNITIES: true,
    DEMOGRAPHICS: true,
    EVENTS: false,
    FLYER_SWIPE: true,
    CIVIC_FLYER_RESULTS: true,
    STREAMLINED_CREATION: true,
    FEEDBACK_CARDS: true,
    LIVE_EVENTS: true,
    CHANCE_CARD: false,
    VOTE_RESULT_SNACKBAR: true,
    QUICK_FLYER_VOTE: true,
    EVENT_ONBOARDING_QUESTIONS: true,
    STATEMENT_APPROVAL: true,
    FLYER_EVENT_INVITE: true,
    SUPER_AGREE: true,
    NEW_EVENT_DISPLAY: true,
    EVENT_CARDS: true,
    REPORT_AUDIENCE_SWITCH: true,
    REPORT_DEMOGRAPHICS: true,
    REPORT_DOWNLOAD: true,
    POST_LIKES: true,
    POST_HEADER: true,
    DECK_MAKER: true,
  }
}

export const isFeatureEnabled = (flag: FeatureFlags): boolean => {
  const env = getEnvironment();
  return FEATURE_FLAGS[env][flag];
}