import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Cover } from "../../types";
import { getYouTubeCover } from "../../utils/cover";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet";
import { cn } from "../ui/utils";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
} from "./class-names";
import { CoverImage } from "./CoverImage";
import "../cards/shared/cards.css";

const SHEET_CLASS_NAME =
  "card-option-bg max-h-[85dvh] gap-3.5 rounded-t-3xl border-0 px-5 pt-5 pb-4";
const PHOTO_BUTTON_CLASS_NAME =
  "card-add-option-border dark-text h-14 w-full shrink-0 rounded-2xl border-[1.5px] border-dashed bg-transparent text-base font-semibold";
const LINK_LABEL_CLASS_NAME =
  "secondary-text-strong text-sm font-semibold";
const LINK_FIELD_CLASS_NAME =
  "normal-bg card-option-border dark-text h-12 w-full rounded-2xl border px-3.5 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";
const REMOVE_BUTTON_CLASS_NAME =
  "secondary-text-strong h-11 shrink-0 text-sm font-semibold";
const LINK_FIELD_ID = "cover-youtube-link";
const LINK_ERROR_ID = "cover-youtube-link-error";

interface CoverOptionsProps {
  cover: Cover | null;
  isUploadingImage: boolean;
  onImageUpload: (imageFile: File) => void;
  onCoverChange: (cover: Cover | null) => void;
}

function CoverOptions({
  cover,
  isUploadingImage,
  onImageUpload,
  onCoverChange,
}: CoverOptionsProps) {
  const { t } = useTranslation(["coverPicker"]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [linkText, setLinkText] = useState(
    cover?.type === "youtube" ? cover.url : "",
  );
  const isLinkInvalid =
    linkText.trim() !== "" && getYouTubeCover(linkText) === null;

  useEffect(() => {
    if (cover?.type === "image") setLinkText("");
  }, [cover]);

  const handleChoosePhoto = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const imageFile = event.target.files?.[0];
    if (imageFile) onImageUpload(imageFile);
    event.target.value = "";
  };

  const handleLinkChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newLinkText = event.target.value;
    const youTubeCover = getYouTubeCover(newLinkText);

    setLinkText(newLinkText);
    if (youTubeCover !== null || cover?.type === "youtube")
      onCoverChange(youTubeCover);
  };

  const handleRemove = () => {
    setLinkText("");
    onCoverChange(null);
  };

  return (
    <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto">
      {cover !== null && (
        <CoverImage
          cover={cover}
          altText={t("coverAlt")}
          className="h-28 w-full rounded-2xl"
        />
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        type="button"
        variant="outline"
        disabled={isUploadingImage}
        onClick={handleChoosePhoto}
        className={PHOTO_BUTTON_CLASS_NAME}
      >
        {isUploadingImage ? (
          <Loader2
            aria-hidden="true"
            className="size-5 animate-spin"
          />
        ) : (
          <ImagePlus aria-hidden="true" className="size-5" />
        )}
        {isUploadingImage ? t("uploading") : t("choosePhoto")}
      </Button>
      <div className="flex shrink-0 flex-col gap-1.5 p-[3px]">
        <label
          htmlFor={LINK_FIELD_ID}
          className={LINK_LABEL_CLASS_NAME}
        >
          {t("youTubeLinkLabel")}
        </label>
        <input
          id={LINK_FIELD_ID}
          type="url"
          placeholder="https://youtu.be/..."
          disabled={isUploadingImage}
          aria-invalid={isLinkInvalid}
          aria-describedby={isLinkInvalid ? LINK_ERROR_ID : undefined}
          value={linkText}
          onChange={handleLinkChange}
          className={LINK_FIELD_CLASS_NAME}
        />
        {isLinkInvalid && (
          <p
            id={LINK_ERROR_ID}
            role="alert"
            className="attention-text text-sm"
          >
            {t("youTubeLinkInvalid")}
          </p>
        )}
      </div>
      {cover !== null && !isUploadingImage && (
        <Button
          type="button"
          variant="ghost"
          onClick={handleRemove}
          className={REMOVE_BUTTON_CLASS_NAME}
        >
          {t("removeCover")}
        </Button>
      )}
    </div>
  );
}

interface CoverPickerSheetProps extends CoverOptionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CoverPickerSheet({
  open,
  onOpenChange,
  ...optionsProps
}: CoverPickerSheetProps) {
  const { t } = useTranslation(["coverPicker"]);

  const handleDone = () => {
    onOpenChange(false);
  };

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
        <CoverOptions {...optionsProps} />
        <Button
          type="button"
          onClick={handleDone}
          className={cn(PRIMARY_BUTTON_CLASS_NAME, "shrink-0")}
        >
          {t("done")}
        </Button>
      </SheetContent>
    </Sheet>
  );
}
