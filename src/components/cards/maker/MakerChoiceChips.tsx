import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group";
import { cn } from "../../ui/utils";

const CHIP_CLASS_NAME =
  "h-8 flex-none cursor-pointer rounded-full border-[1.5px] px-3 text-[13px] font-bold first:rounded-full last:rounded-full";
const SELECTED_CHIP_CLASS_NAME = "card-choice-selected";
const UNSELECTED_CHIP_CLASS_NAME =
  "normal-bg card-option-border secondary-text-strong";

export interface MakerChoice<Value extends string> {
  value: Value;
  label: string;
}

interface MakerChoiceChipsProps<Value extends string> {
  label: string;
  choices: MakerChoice<Value>[];
  selectedValue: Value;
  onSelect: (value: Value) => void;
}

export function MakerChoiceChips<Value extends string>({
  label,
  choices,
  selectedValue,
  onSelect,
}: MakerChoiceChipsProps<Value>) {
  const handleValueChange = (value: string) => {
    const choice = choices.find(
      (candidate) => candidate.value === value,
    );
    if (choice) onSelect(choice.value);
  };

  return (
    <ToggleGroup
      type="single"
      aria-label={label}
      value={selectedValue}
      onValueChange={handleValueChange}
      className="gap-1.5"
    >
      {choices.map((choice) => (
        <ToggleGroupItem
          key={choice.value}
          value={choice.value}
          className={cn(
            CHIP_CLASS_NAME,
            choice.value === selectedValue
              ? SELECTED_CHIP_CLASS_NAME
              : UNSELECTED_CHIP_CLASS_NAME,
          )}
        >
          {choice.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
