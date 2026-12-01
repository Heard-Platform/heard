import { Reorder, useDragControls } from "motion/react";
import { useTranslation } from "react-i18next";
import type { PointerEvent } from "react";
import { GripVertical, Plus, X } from "lucide-react";
import { Input } from "../../ui/input";
import {
  MAXIMUM_MAKER_OPTIONS,
  MAXIMUM_OPTION_LENGTH,
  createMakerOption,
  type MakerOption,
} from "../../../utils/card-maker";

const OPTION_LIST_CLASS_NAME =
  "-mx-1 flex max-h-44 min-h-0 flex-col gap-1.5 overflow-y-auto px-1 py-0.5";
const ADD_OPTION_BUTTON_CLASS_NAME =
  "card-primary-text flex h-9 cursor-pointer items-center gap-1.5 self-start rounded-full px-1.5 text-sm font-bold";
const OPTION_ROW_CLASS_NAME =
  "card-option-bg card-option-border relative flex h-10 shrink-0 items-center gap-2 rounded-xl border-[1.5px] pr-1";
const DRAG_HANDLE_CLASS_NAME =
  "secondary-text flex h-full w-7 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing";
const OPTION_LABEL_FIELD_CLASS_NAME =
  "dark-text h-9 min-w-0 flex-1 border-none bg-transparent px-1 text-base shadow-none md:text-base";
const REMOVE_OPTION_BUTTON_CLASS_NAME =
  "secondary-text flex size-9 shrink-0 cursor-pointer items-center justify-center";
const NUMBER_MARKER_CLASS_NAME =
  "secondary-text-strong w-4 shrink-0 text-center text-sm font-bold tabular-nums";
const CIRCLE_MARKER_CLASS_NAME =
  "card-add-option-border size-[18px] shrink-0 rounded-full border-2";
const SQUARE_MARKER_CLASS_NAME =
  "card-add-option-border size-[18px] shrink-0 rounded-[5px] border-2";

const DRAGGING_SCALE = 1.03;

export type MakerOptionMarker = "circle" | "square" | "number";

interface MakerOptionListProps {
  options: MakerOption[];
  marker: MakerOptionMarker;
  onOptionsChange: (options: MakerOption[]) => void;
}

export function MakerOptionList({
  options,
  marker,
  onOptionsChange,
}: MakerOptionListProps) {
  const { t } = useTranslation(["cardMaker"]);
  const optionIds = options.map((option) => option.id);
  const canAddOption = options.length < MAXIMUM_MAKER_OPTIONS;

  const handleReorder = (reorderedOptionIds: string[]) => {
    onOptionsChange(
      reorderedOptionIds.map((optionId) =>
        findOption(options, optionId),
      ),
    );
  };

  const handleLabelChange = (optionId: string, label: string) => {
    onOptionsChange(
      options.map((option) =>
        option.id === optionId ? { ...option, label } : option,
      ),
    );
  };

  const handleRemove = (optionId: string) => {
    onOptionsChange(
      options.filter((option) => option.id !== optionId),
    );
  };

  const handleAddOption = () => {
    onOptionsChange([...options, createMakerOption("")]);
  };

  return (
    <div className="flex min-h-0 flex-col gap-1.5">
      <Reorder.Group
        axis="y"
        values={optionIds}
        onReorder={handleReorder}
        layoutScroll
        data-vaul-no-drag
        className={OPTION_LIST_CLASS_NAME}
      >
        {options.map((option, index) => (
          <MakerOptionRow
            key={option.id}
            option={option}
            position={index + 1}
            marker={marker}
            onLabelChange={handleLabelChange}
            onRemove={handleRemove}
          />
        ))}
      </Reorder.Group>
      {canAddOption && (
        <button
          type="button"
          onClick={handleAddOption}
          className={ADD_OPTION_BUTTON_CLASS_NAME}
        >
          <Plus className="size-4" />
          {t("addOption")}
        </button>
      )}
    </div>
  );
}

interface MakerOptionRowProps {
  option: MakerOption;
  position: number;
  marker: MakerOptionMarker;
  onLabelChange: (optionId: string, label: string) => void;
  onRemove: (optionId: string) => void;
}

function MakerOptionRow({
  option,
  position,
  marker,
  onLabelChange,
  onRemove,
}: MakerOptionRowProps) {
  const { t } = useTranslation(["cardMaker"]);
  const dragControls = useDragControls();

  const handleGripPointerDown = (event: PointerEvent) => {
    dragControls.start(event);
  };

  return (
    <Reorder.Item
      value={option.id}
      dragListener={false}
      dragControls={dragControls}
      whileDrag={{ scale: DRAGGING_SCALE, zIndex: 10 }}
      className={OPTION_ROW_CLASS_NAME}
    >
      <span
        aria-hidden="true"
        onPointerDown={handleGripPointerDown}
        className={DRAG_HANDLE_CLASS_NAME}
      >
        <GripVertical className="size-4" />
      </span>
      <OptionMarker marker={marker} position={position} />
      <Input
        aria-label={t("optionLabel", { position })}
        placeholder={t("optionLabel", { position })}
        maxLength={MAXIMUM_OPTION_LENGTH}
        value={option.label}
        onChange={(event) =>
          onLabelChange(option.id, event.target.value)
        }
        className={OPTION_LABEL_FIELD_CLASS_NAME}
      />
      <button
        type="button"
        aria-label={t("removeOption", { position })}
        onClick={() => onRemove(option.id)}
        className={REMOVE_OPTION_BUTTON_CLASS_NAME}
      >
        <X className="size-4" />
      </button>
    </Reorder.Item>
  );
}

interface OptionMarkerProps {
  marker: MakerOptionMarker;
  position: number;
}

function OptionMarker({ marker, position }: OptionMarkerProps) {
  if (marker === "number")
    return (
      <span className={NUMBER_MARKER_CLASS_NAME}>
        {position}
      </span>
    );
  if (marker === "circle")
    return (
      <span className={CIRCLE_MARKER_CLASS_NAME} />
    );
  if (marker === "square")
    return (
      <span className={SQUARE_MARKER_CLASS_NAME} />
    );
  throw new Error(`Unknown option marker ${marker}`);
}

const findOption = (
  options: MakerOption[],
  optionId: string,
): MakerOption => {
  const option = options.find(
    (candidate) => candidate.id === optionId,
  );
  if (!option) throw new Error(`No maker option ${optionId}`);
  return option;
};
