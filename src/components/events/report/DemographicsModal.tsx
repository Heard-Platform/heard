import { useTranslation } from "react-i18next";
import type { AudienceBreakdownQuestion } from "../../../types";
import { AudienceBreakdown } from "../display/AudienceBreakdown";
import { Dialog, DialogContent, DialogTitle } from "../../ui/dialog";

const MODAL_CLASSES =
  "w-[min(95vw,calc(95dvh*16/9))] max-w-none border-0 bg-transparent p-0 shadow-none [&>button]:hidden";
const SCREEN_CLASSES =
  "display-screen-bg @container relative aspect-video w-full overflow-hidden rounded-2xl";

interface DemographicsModalProps {
  questions: AudienceBreakdownQuestion[] | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DemographicsModal({
  questions,
  isOpen,
  onClose,
}: DemographicsModalProps) {
  const { t } = useTranslation(["eventReport"]);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={MODAL_CLASSES}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">
          {t("demographicsLabel")}
        </DialogTitle>
        <div className={SCREEN_CLASSES}>
          <AudienceBreakdown questions={questions} onClose={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
