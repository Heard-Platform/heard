import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

const MAXIMUM_OPTION_LENGTH = 40;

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
      <input
        autoFocus
        aria-label="Your option"
        placeholder="Your option"
        maxLength={MAXIMUM_OPTION_LENGTH}
        value={draftLabel}
        onChange={(event) => setDraftLabel(event.target.value)}
        className="card-input-border normal-bg dark-text h-10 min-w-0 flex-1 rounded-xl border-[1.5px] px-3 text-[15px] font-medium"
      />
      <button
        type="submit"
        disabled={trimmedLabel === ""}
        className="dark-bg normal-text h-10 cursor-pointer rounded-xl px-4 text-sm font-bold disabled:cursor-default disabled:opacity-40"
      >
        Add
      </button>
    </form>
  );
}
