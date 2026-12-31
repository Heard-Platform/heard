import { ImagePlus, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Cover } from "../../types";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";
import { CoverImage } from "./CoverImage";
import "../cards/shared/cards.css";

const ROW_CLASS_NAME =
  "dark-text h-14 shrink-0 justify-start gap-3 rounded-[14px] px-3.5 text-[15px] font-semibold";
const EMPTY_ROW_CLASS_NAME =
  "card-add-option-border border-[1.5px] border-dashed bg-transparent";
const FILLED_ROW_CLASS_NAME = "normal-bg card-option-border";

interface CoverRowProps {
  cover: Cover | null;
  isUploadingImage: boolean;
  onClick: () => void;
}

export function CoverRow({
  cover,
  isUploadingImage,
  onClick,
}: CoverRowProps) {
  const { t } = useTranslation(["coverPicker"]);
  const hasCover = cover !== null;
  const coverText = hasCover ? t("changeCover") : t("addCover");

  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      onClick={onClick}
      className={cn(
        ROW_CLASS_NAME,
        hasCover ? FILLED_ROW_CLASS_NAME : EMPTY_ROW_CLASS_NAME,
      )}
    >
      {isUploadingImage && (
        <Loader2 aria-hidden="true" className="size-5 animate-spin" />
      )}
      {!isUploadingImage && hasCover && (
        <CoverImage
          cover={cover}
          altText=""
          className="h-10 w-14 rounded-lg"
        />
      )}
      {!isUploadingImage && !hasCover && (
        <ImagePlus aria-hidden="true" className="size-5" />
      )}
      {isUploadingImage ? t("uploading") : coverText}
    </Button>
  );
}
