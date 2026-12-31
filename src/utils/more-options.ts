import _ from "lodash";

export interface MoreOptions {
  requiresAccount: boolean;
  requiresCardApproval: boolean;
}

export const DEFAULT_MORE_OPTIONS: MoreOptions = {
  requiresAccount: false,
  requiresCardApproval: false,
};

export const countOptionsInUse = ({
  requiresAccount,
  requiresCardApproval,
}: MoreOptions): number =>
  _.compact([requiresAccount, requiresCardApproval]).length;
