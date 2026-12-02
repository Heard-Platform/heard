import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  EyeOff,
  LayoutGrid,
  List,
  Pause,
  Play,
  Presentation,
  Users,
} from "lucide-react";
import type { ModeratorAction } from "../../../../types";
import {
  DISPLAY_MODES,
  type DisplayMode,
} from "../../../../utils/display-stage";
import { Button } from "../../../ui/button";
import { cn } from "../../../ui/utils";

const BAR_CLASS_NAME =
  "stage-control-bar absolute bottom-[1.6cqw] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border p-1.5 transition-all duration-300";
const HIDDEN_BAR_CLASS_NAME =
  "pointer-events-none translate-y-2 opacity-0 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100";
const ICON_BUTTON_CLASS_NAME =
  "stage-control-button size-11 rounded-full";
const TAB_CLASS_NAME =
  "stage-control-button h-11 gap-2 rounded-full pr-4 pl-3 text-sm font-bold";
const SELECTED_TAB_CLASS_NAME = "stage-control-selected";
const PAUSED_BUTTON_CLASS_NAME = "stage-control-paused";
const END_BUTTON_CLASS_NAME =
  "stage-control-paused h-11 rounded-full px-4 text-sm font-bold";
const DIVIDER_CLASS_NAME = "stage-control-divider mx-1 h-6 w-px";
const STATS_CLASS_NAME =
  "stage-muted-text px-2 text-sm font-semibold tabular-nums whitespace-nowrap";

const MODE_ICONS: Record<DisplayMode, ReactNode> = {
  statements: <List />,
  feed: <LayoutGrid />,
  highlights: <Presentation />,
};

const MODE_LABEL_KEYS = {
  statements: "modeStatements",
  feed: "modeFeed",
  highlights: "modeHighlights",
} as const satisfies Record<DisplayMode, string>;

interface ControlBarProps {
  mode: DisplayMode;
  isVotingPaused: boolean;
  peopleHere: number;
  finishedCurrentPost: number;
  canGoBack: boolean;
  isLastPost: boolean;
  isHidden: boolean;
  isBusy: boolean;
  onModeChange: (mode: DisplayMode) => void;
  onAction: (action: ModeratorAction) => void;
  onEndRequest: () => void;
  onShowAudienceBreakdown: () => void;
  onHideScreen: () => void;
}

export function ControlBar({
  mode,
  isVotingPaused,
  peopleHere,
  finishedCurrentPost,
  canGoBack,
  isLastPost,
  isHidden,
  isBusy,
  onModeChange,
  onAction,
  onEndRequest,
  onShowAudienceBreakdown,
  onHideScreen,
}: ControlBarProps) {
  const { t } = useTranslation(["display"]);
  const pauseLabel = isVotingPaused
    ? t("resumeVoting")
    : t("pauseVoting");

  const handleTogglePause = () => {
    onAction(isVotingPaused ? "resume" : "pause");
  };

  return (
    <div
      className={cn(BAR_CLASS_NAME, isHidden && HIDDEN_BAR_CLASS_NAME)}
    >
      <Button
        type="button"
        size="icon"
        aria-label={t("back")}
        title={t("back")}
        disabled={isBusy || !canGoBack}
        onClick={() => onAction("back")}
        className={ICON_BUTTON_CLASS_NAME}
      >
        <ChevronLeft />
      </Button>
      <Button
        type="button"
        size="icon"
        aria-label={pauseLabel}
        title={pauseLabel}
        disabled={isBusy}
        onClick={handleTogglePause}
        className={cn(
          ICON_BUTTON_CLASS_NAME,
          isVotingPaused && PAUSED_BUTTON_CLASS_NAME,
        )}
      >
        {isVotingPaused ? <Play /> : <Pause />}
      </Button>
      {isLastPost ? (
        <Button
          type="button"
          disabled={isBusy}
          onClick={onEndRequest}
          className={END_BUTTON_CLASS_NAME}
        >
          {t("endSession")}
        </Button>
      ) : (
        <Button
          type="button"
          size="icon"
          aria-label={t("next")}
          title={t("next")}
          disabled={isBusy}
          onClick={() => onAction("next")}
          className={ICON_BUTTON_CLASS_NAME}
        >
          <ChevronRight />
        </Button>
      )}
      <span className={DIVIDER_CLASS_NAME} />
      <div
        role="group"
        aria-label={t("displayMode")}
        className="flex gap-1"
      >
        {DISPLAY_MODES.map((displayMode) => (
          <Button
            key={displayMode}
            type="button"
            aria-pressed={displayMode === mode}
            onClick={() => onModeChange(displayMode)}
            className={cn(
              TAB_CLASS_NAME,
              displayMode === mode && SELECTED_TAB_CLASS_NAME,
            )}
          >
            {MODE_ICONS[displayMode]}
            {t(MODE_LABEL_KEYS[displayMode])}
          </Button>
        ))}
      </div>
      <span className={DIVIDER_CLASS_NAME} />
      <span className={STATS_CLASS_NAME}>
        {t("attendeeStats", {
          here: peopleHere,
          finished: finishedCurrentPost,
        })}
      </span>
      <Button
        type="button"
        size="icon"
        aria-label={t("whosInTheRoom")}
        title={t("whosInTheRoom")}
        onClick={onShowAudienceBreakdown}
        className={ICON_BUTTON_CLASS_NAME}
      >
        <Users />
      </Button>
      <Button
        type="button"
        size="icon"
        aria-label={t("hideScreen")}
        title={t("hideScreen")}
        onClick={onHideScreen}
        className={ICON_BUTTON_CLASS_NAME}
      >
        <EyeOff />
      </Button>
    </div>
  );
}
