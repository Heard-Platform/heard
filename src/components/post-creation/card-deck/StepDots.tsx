import _ from "lodash";
import { useTranslation } from "react-i18next";
import { cn } from "../../ui/utils";

interface StepDotsProps {
  currentStepNumber: number;
  stepCount: number;
}

export function StepDots({
  currentStepNumber,
  stepCount,
}: StepDotsProps) {
  const { t } = useTranslation(["cardDeckCreation"]);

  return (
    <div
      role="img"
      aria-label={t("stepProgress", { currentStepNumber, stepCount })}
      className="flex gap-1.5"
    >
      {_.range(1, stepCount + 1).map((stepNumber) => (
        <span
          key={stepNumber}
          className={cn(
            "h-2 rounded-full",
            stepNumber === currentStepNumber ? "w-[22px]" : "w-2",
            stepNumber <= currentStepNumber
              ? "dark-bg"
              : "progress-track-bg",
          )}
        />
      ))}
    </div>
  );
}
