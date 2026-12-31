import { useTranslation } from "react-i18next";
import type { NewDemographicQuestion } from "../../types";
import {
  FeatureFlags,
  isFeatureEnabled,
} from "../../utils/constants/feature-flags";
import type { MoreOptions } from "../../utils/more-options";
import { dropBlankCustomQuestions } from "../create-room/create-post-utils";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { Switch } from "../ui/switch";
import { cn } from "../ui/utils";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  SHEET_CLASS_NAME,
} from "./class-names";
import { DemographicQuestions } from "./DemographicQuestions";
import "../cards/shared/cards.css";

const OPTION_CLASS_NAME =
  "normal-bg card-option-border dark-text flex shrink-0 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3";
const OPTION_DESCRIPTION_CLASS_NAME =
  "secondary-text-strong block text-[13px] leading-snug";

interface OptionSwitchProps {
  option: "requiresAccount" | "requiresCardApproval";
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}

function OptionSwitch({ option, isOn, onChange }: OptionSwitchProps) {
  const { t } = useTranslation(["postOptions"]);
  const switchId = `more-options-${option}`;
  const labelId = `${switchId}-label`;
  const descriptionId = `${switchId}-description`;

  return (
    <label htmlFor={switchId} className={OPTION_CLASS_NAME}>
      <span className="min-w-0 flex-1">
        <span
          id={labelId}
          className="block text-[15px] font-semibold"
        >
          {t(`${option}.label`)}
        </span>
        <span
          id={descriptionId}
          className={OPTION_DESCRIPTION_CLASS_NAME}
        >
          {t(`${option}.description`)}
        </span>
      </span>
      <Switch
        id={switchId}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        checked={isOn}
        onCheckedChange={onChange}
      />
    </label>
  );
}

interface MoreOptionsSheetProps {
  open: boolean;
  moreOptions: MoreOptions;
  onMoreOptionsChange: (moreOptions: MoreOptions) => void;
  onOpenChange: (open: boolean) => void;
}

export function MoreOptionsSheet({
  open,
  moreOptions,
  onMoreOptionsChange,
  onOpenChange,
}: MoreOptionsSheetProps) {
  const { t } = useTranslation(["postOptions"]);

  const handleRequiresAccountChange = (requiresAccount: boolean) => {
    onMoreOptionsChange({ ...moreOptions, requiresAccount });
  };

  const handleRequiresCardApprovalChange = (
    requiresCardApproval: boolean,
  ) => {
    onMoreOptionsChange({ ...moreOptions, requiresCardApproval });
  };

  const handleDemographicQuestionsChange = (
    demographicQuestions: NewDemographicQuestion[],
  ) => {
    onMoreOptionsChange({ ...moreOptions, demographicQuestions });
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen)
      handleDemographicQuestionsChange(
        dropBlankCustomQuestions(moreOptions.demographicQuestions),
      );
    onOpenChange(isOpen);
  };

  const handleDone = () => {
    handleOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className={SHEET_CLASS_NAME}
      >
        <SheetTitle className={HEADING_CLASS_NAME}>
          {t("moreOptions")}
        </SheetTitle>
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">
          {isFeatureEnabled(FeatureFlags.DEMOGRAPHICS) && (
            <DemographicQuestions
              questions={moreOptions.demographicQuestions}
              onQuestionsChange={handleDemographicQuestionsChange}
            />
          )}
          <OptionSwitch
            option="requiresAccount"
            isOn={moreOptions.requiresAccount}
            onChange={handleRequiresAccountChange}
          />
          {isFeatureEnabled(FeatureFlags.STATEMENT_APPROVAL) && (
            <OptionSwitch
              option="requiresCardApproval"
              isOn={moreOptions.requiresCardApproval}
              onChange={handleRequiresCardApprovalChange}
            />
          )}
        </div>
        <Button
          type="button"
          onClick={handleDone}
          className={cn(PRIMARY_BUTTON_CLASS_NAME, "shrink-0")}
        >
          {t("done")}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
