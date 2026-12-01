import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
} from "../../ui/drawer";
import { MakerForm } from "./MakerForm";
import {
  buildNewEventCard,
  createEmptyCardDraft,
  pickQuestionPlaceholderKeys,
} from "../../../utils/card-maker";
import type { NewEventCard } from "../../../types";

const SHEET_CLASS_NAME =
  "normal-bg dark-text rounded-t-3xl border-none data-[vaul-drawer-direction=bottom]:max-h-[96dvh]";
const SHEET_BODY_CLASS_NAME =
  "flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-5 pb-4 pt-2";
const CLOSE_BUTTON_CLASS_NAME =
  "secondary-text-strong -mr-3 flex size-11 cursor-pointer items-center justify-center";

interface MakerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCard: (newCard: NewEventCard) => Promise<boolean>;
}

export function MakerSheet({
  isOpen,
  onClose,
  onPostCard,
}: MakerSheetProps) {
  const { t } = useTranslation(["cardMaker"]);
  const defaultSliderLabels = {
    lowLabel: t("sliderLowDefault"),
    highLabel: t("sliderHighDefault"),
  };
  const [draft, setDraft] = useState(() =>
    createEmptyCardDraft(defaultSliderLabels),
  );
  const [placeholderKeys, setPlaceholderKeys] = useState(
    pickQuestionPlaceholderKeys,
  );
  const [isPosting, setIsPosting] = useState(false);

  const handleOpenChange = (isNowOpen: boolean) => {
    if (!isNowOpen) onClose();
  };

  const handlePost = async () => {
    setIsPosting(true);
    try {
      const wasPosted = await onPostCard(buildNewEventCard(draft));
      if (!wasPosted) return;
    } finally {
      setIsPosting(false);
    }
    setDraft(createEmptyCardDraft(defaultSliderLabels));
    setPlaceholderKeys(pickQuestionPlaceholderKeys());
    onClose();
  };

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange}>
      <DrawerContent className={SHEET_CLASS_NAME}>
        <motion.div
          layoutScroll
          className={SHEET_BODY_CLASS_NAME}
        >
          <div className="flex h-10 shrink-0 items-center">
            <DrawerTitle className="dark-text flex-1 text-[22px] font-bold">
              {t("title")}
            </DrawerTitle>
            <DrawerClose
              aria-label={t("close")}
              className={CLOSE_BUTTON_CLASS_NAME}
            >
              <X className="size-4" />
            </DrawerClose>
          </div>
          <MakerForm
            draft={draft}
            questionPlaceholder={t(placeholderKeys[draft.type])}
            isPosting={isPosting}
            onDraftChange={setDraft}
            onPost={handlePost}
          />
        </motion.div>
      </DrawerContent>
    </Drawer>
  );
}
