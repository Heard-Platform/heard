import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "../../ui/input";
import {
  SLIDER_STARTING_VALUE,
  SliderScale,
} from "../slider/SliderScale";
import { MAXIMUM_SLIDER_LABEL_LENGTH } from "../../../utils/card-maker";

const LABEL_FIELD_CLASS_NAME =
  "card-option-bg card-option-border dark-text h-10 rounded-xl border-[1.5px] text-base md:text-base";
const PREVIEW_CLASS_NAME =
  "card-option-bg flex flex-col gap-1.5 rounded-2xl px-3 py-2.5";
const PREVIEW_TITLE_CLASS_NAME =
  "secondary-text text-[11px] font-extrabold tracking-wider";

interface MakerSliderProps {
  lowLabel: string;
  highLabel: string;
  onLowLabelChange: (lowLabel: string) => void;
  onHighLabelChange: (highLabel: string) => void;
}

export function MakerSlider({
  lowLabel,
  highLabel,
  onLowLabelChange,
  onHighLabelChange,
}: MakerSliderProps) {
  const { t } = useTranslation(["cardMaker"]);
  return (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-2 gap-2.5">
        <SliderLabelField
          id="maker-slider-low-label"
          title={t("sliderLowTitle")}
          value={lowLabel}
          onChange={onLowLabelChange}
        />
        <SliderLabelField
          id="maker-slider-high-label"
          title={t("sliderHighTitle")}
          value={highLabel}
          onChange={onHighLabelChange}
        />
      </div>
      <SliderPreview lowLabel={lowLabel} highLabel={highLabel} />
    </div>
  );
}

interface SliderLabelFieldProps {
  id: string;
  title: string;
  value: string;
  onChange: (value: string) => void;
}

function SliderLabelField({
  id,
  title,
  value,
  onChange,
}: SliderLabelFieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label
        htmlFor={id}
        className="secondary-text-strong text-xs font-bold"
      >
        {title}
      </label>
      <Input
        id={id}
        maxLength={MAXIMUM_SLIDER_LABEL_LENGTH}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={LABEL_FIELD_CLASS_NAME}
      />
    </div>
  );
}

interface SliderPreviewProps {
  lowLabel: string;
  highLabel: string;
}

function SliderPreview({ lowLabel, highLabel }: SliderPreviewProps) {
  const { t } = useTranslation(["cardMaker"]);
  const [value, setValue] = useState(SLIDER_STARTING_VALUE);
  const previewAriaLabel = t("sliderPreviewLabel", {
    lowLabel,
    highLabel,
  });
  return (
    <div className={PREVIEW_CLASS_NAME}>
      <span className={PREVIEW_TITLE_CLASS_NAME}>
        {t("sliderPreviewTitle")}
      </span>
      <SliderScale
        value={value}
        lowLabel={lowLabel}
        highLabel={highLabel}
        ariaLabel={previewAriaLabel}
        onValueChange={setValue}
      />
    </div>
  );
}
