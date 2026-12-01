import { Slider } from "../../ui/slider";

export const SLIDER_STARTING_VALUE = 5;

const VALUE_CLASS_NAME =
  "card-primary-text text-center text-5xl font-extrabold tabular-nums";
const SCALE_LABELS_CLASS_NAME =
  "secondary-text-strong flex justify-between gap-3 text-xs font-semibold";

interface SliderScaleProps {
  value: number;
  lowLabel: string;
  highLabel: string;
  ariaLabel: string;
  onValueChange: (value: number) => void;
}

export function SliderScale({
  value,
  lowLabel,
  highLabel,
  ariaLabel,
  onValueChange,
}: SliderScaleProps) {
  const handleValueChange = (values: number[]) => {
    onValueChange(values[0]);
  };

  return (
    <>
      <p className={VALUE_CLASS_NAME}>{value}</p>
      <Slider
        min={0}
        max={10}
        step={1}
        value={[value]}
        aria-label={ariaLabel}
        onValueChange={handleValueChange}
        className="card-slider py-3"
      />
      <div className={SCALE_LABELS_CLASS_NAME}>
        <span className="truncate">0 · {lowLabel}</span>
        <span className="truncate">10 · {highLabel}</span>
      </div>
    </>
  );
}
