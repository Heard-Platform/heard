import _ from "lodash";
import type { NewDemographicQuestion } from "../types";

export interface MoreOptions {
  requiresAccount: boolean;
  requiresCardApproval: boolean;
  demographicQuestions: NewDemographicQuestion[];
}

export const DEFAULT_MORE_OPTIONS: MoreOptions = {
  requiresAccount: false,
  requiresCardApproval: false,
  demographicQuestions: [],
};

export const countOptionsInUse = ({
  requiresAccount,
  requiresCardApproval,
  demographicQuestions,
}: MoreOptions): number =>
  _.compact([requiresAccount, requiresCardApproval]).length +
  demographicQuestions.length;
