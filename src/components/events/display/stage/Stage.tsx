import { useTranslation } from "react-i18next";
import type { EventPostCard, Statement } from "../../../../types";
import {
  buildStageCards,
  pickStageStatements,
  pickTickerEntries,
  toStatementCard,
  type DisplayMode,
} from "../../../../utils/display-stage";
import { FeedView } from "./FeedView";
import { Header } from "./Header";
import { HighlightsView } from "./HighlightsView";
import { SpotlightView } from "./SpotlightView";
import { StatementsView } from "./StatementsView";
import { Ticker } from "./Ticker";
import "../../../cards/shared/cards.css";
import "./stage.css";

const STAGE_CLASS_NAME =
  "stage-bg absolute inset-0 flex flex-col overflow-hidden";
const BODY_CLASS_NAME = "flex min-h-0 flex-1 flex-col pt-[1.7cqw]";
const BACK_BUTTON_CLASS_NAME =
  "stage-panel-border h-[3.4cqw] cursor-pointer rounded-full border-[1.5px] px-[1.4cqw] text-[1.2cqw] font-bold";

interface StageProps {
  title: string;
  topicPosition: number;
  topicCount: number;
  statements: Statement[];
  cards: EventPostCard[];
  startedAt: number | null;
  mode: DisplayMode;
  spotlightCardId: string | null;
  isVotingPaused: boolean;
  peopleHere: number;
  joinUrl: string;
  joinLabel: string;
  onSpotlightCard: (cardId: string) => void;
  onCloseSpotlight: () => void;
}

export function Stage({
  title,
  topicPosition,
  topicCount,
  statements,
  cards,
  startedAt,
  mode,
  spotlightCardId,
  isVotingPaused,
  peopleHere,
  joinUrl,
  joinLabel,
  onSpotlightCard,
  onCloseSpotlight,
}: StageProps) {
  const { t } = useTranslation(["display"]);
  const stageCards = buildStageCards(statements, cards, startedAt);
  const spotlightStatement = statements.find(
    (statement) =>
      statement.id === spotlightCardId && !statement.isHidden,
  );
  const spotlightCard = spotlightStatement
    ? toStatementCard(spotlightStatement, startedAt)
    : cards.find((card) => card.id === spotlightCardId);

  const isSpotlightShown = !!spotlightCard && mode !== "highlights";

  const renderBody = () => {
    if (spotlightCard && isSpotlightShown) {
      return (
        <SpotlightView
          card={spotlightCard}
          corner={
            <button
              type="button"
              onClick={onCloseSpotlight}
              className={BACK_BUTTON_CLASS_NAME}
            >
              {mode === "feed" ? t("backToFeed") : t("back")}
            </button>
          }
        />
      );
    }
    if (mode === "statements") {
      return (
        <StatementsView
          statements={pickStageStatements(statements, startedAt)}
          startedAt={startedAt}
          onSelectStatement={onSpotlightCard}
        />
      );
    }
    if (mode === "feed") {
      return (
        <FeedView cards={stageCards} onSelectCard={onSpotlightCard} />
      );
    }
    if (mode === "highlights") {
      return <HighlightsView cards={stageCards} />;
    }
  };

  return (
    <div className={STAGE_CLASS_NAME}>
      <Ticker
        entries={pickTickerEntries(statements, cards, startedAt)}
      />
      {!isSpotlightShown && (
        <Header
          title={title}
          topicPosition={topicPosition}
          topicCount={topicCount}
          peopleHere={peopleHere}
          isVotingPaused={isVotingPaused}
          joinUrl={joinUrl}
          joinLabel={joinLabel}
        />
      )}
      <div className={BODY_CLASS_NAME}>{renderBody()}</div>
    </div>
  );
}
