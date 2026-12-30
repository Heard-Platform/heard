import { useEffect, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { SubHeard } from "../../types";
import { formatSubHeardDisplay } from "../../utils/subheard";
import { CommunityIcon } from "../community/CommunityIcon";
import { CreateCommunityDialog } from "../community/CreateCommunityDialog";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { Skeleton } from "../ui/skeleton";
import { cn } from "../ui/utils";
import { HEADING_CLASS_NAME } from "./class-names";
import "../cards/shared/cards.css";

const SHEET_CLASS_NAME =
  "card-option-bg max-h-[85dvh] gap-3.5 rounded-t-3xl border-0 px-5 pt-5 pb-4";
const ROW_CLASS_NAME =
  "dark-text h-14 w-full shrink-0 rounded-2xl text-base font-semibold";
const COMMUNITY_CLASS_NAME = cn(
  ROW_CLASS_NAME,
  "normal-bg card-option-border justify-start gap-3 px-3",
);
const POST_COUNT_CLASS_NAME =
  "secondary-text-strong block text-xs font-normal";
const START_NEW_CLASS_NAME = cn(
  ROW_CLASS_NAME,
  "card-add-option-border border-[1.5px] border-dashed bg-transparent",
);
const LOADING_ROW_COUNT = 3;

interface CommunityOptionsProps {
  selectedCommunityName: string;
  userId: string;
  onLoadCommunities: () => Promise<SubHeard[]>;
  onSelectCommunity: (communityName: string) => void;
}

function CommunityOptions({
  selectedCommunityName,
  userId,
  onLoadCommunities,
  onSelectCommunity,
}: CommunityOptionsProps) {
  const { t } = useTranslation(["communityPicker"]);
  const [communities, setCommunities] = useState<SubHeard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  const [isStartingNew, setIsStartingNew] = useState(false);
  const shouldPickNewRef = useRef(false);

  useEffect(() => {
    onLoadCommunities()
      .then(setCommunities)
      .catch((error) => {
        console.error("Failed to load communities:", error);
        setHasLoadFailed(true);
      })
      .finally(() => setIsLoading(false));

    return () => {
      shouldPickNewRef.current = false;
    };
  }, []);

  const handleStartNew = () => {
    shouldPickNewRef.current = true;
    setIsStartingNew(true);
  };

  const handleCreated = (communityName: string) => {
    if (shouldPickNewRef.current) onSelectCommunity(communityName);
  };

  const handleCloseNew = () => {
    shouldPickNewRef.current = false;
    setIsStartingNew(false);
  };

  return (
    <>
      <div
        aria-busy={isLoading}
        className="flex min-h-0 flex-col gap-2 overflow-y-auto"
      >
        {isLoading && <p className="sr-only">{t("loading")}</p>}
        {isLoading &&
          Array.from({ length: LOADING_ROW_COUNT }, (_, index) => (
            <Skeleton key={index} className={ROW_CLASS_NAME} />
          ))}
        {hasLoadFailed && (
          <p role="alert" className="secondary-text-strong text-sm">
            {t("loadFailed")}
          </p>
        )}
        {communities.map(({ name, count = 0 }) => (
          <Button
            key={name}
            type="button"
            variant="outline"
            aria-pressed={name === selectedCommunityName}
            onClick={() => onSelectCommunity(name)}
            className={COMMUNITY_CLASS_NAME}
          >
            <CommunityIcon communityName={name} />
            <span className="min-w-0 flex-1 text-left leading-tight">
              <span className="block truncate">
                {formatSubHeardDisplay(name)}
              </span>
              <span className={POST_COUNT_CLASS_NAME}>
                {t("postCount", { count })}
              </span>
            </span>
            {name === selectedCommunityName && (
              <Check aria-hidden="true" className="size-5" />
            )}
          </Button>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleStartNew}
        className={START_NEW_CLASS_NAME}
      >
        <Plus aria-hidden="true" className="size-4" />
        {t("startNew")}
      </Button>
      <CreateCommunityDialog
        isOpen={isStartingNew}
        userId={userId}
        onCreated={handleCreated}
        onClose={handleCloseNew}
      />
    </>
  );
}

interface CommunityPickerSheetProps extends CommunityOptionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommunityPickerSheet({
  open,
  onOpenChange,
  ...optionsProps
}: CommunityPickerSheetProps) {
  const { t } = useTranslation(["communityPicker"]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        className={SHEET_CLASS_NAME}
      >
        <SheetTitle className={HEADING_CLASS_NAME}>
          {t("title")}
        </SheetTitle>
        <CommunityOptions {...optionsProps} />
      </SheetContent>
    </Sheet>
  );
}
