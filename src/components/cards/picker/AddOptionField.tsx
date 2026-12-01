import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { MAXIMUM_OPTION_LENGTH } from "../../../utils/card-maker";

interface AddOptionFieldProps {
  onAddOption: (label: string) => void;
}

export function AddOptionField({ onAddOption }: AddOptionFieldProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [draftLabel, setDraftLabel] = useState("");
  const trimmedLabel = draftLabel.trim();

  const handleStartAdding = () => {
    setIsAdding(true);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (trimmedLabel === "") return;
    onAddOption(trimmedLabel);
    setDraftLabel("");
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <button
        type="button"
        onClick={handleStartAdding}
        className="card-add-option-border secondary-text-strong flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed text-sm font-semibold"
      >
        <Plus className="size-4" />
        Add an option
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex shrink-0 gap-2">
      <Input
        autoFocus
        aria-label="Your option"
        placeholder="Your option"
        maxLength={MAXIMUM_OPTION_LENGTH}
        value={draftLabel}
        onChange={(event) => setDraftLabel(event.target.value)}
        className="h-10 flex-1 rounded-xl text-base md:text-base"
      />
      <Button
        type="submit"
        disabled={trimmedLabel === ""}
        className="h-10 shrink-0 rounded-xl px-4 font-bold"
      >
        Add
      </Button>
    </form>
  );
}
