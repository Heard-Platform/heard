import { useState, type ChangeEvent } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../ui/button";

const DESCRIPTION_MAX_LENGTH = 500;
const ADD_BUTTON_CLASS_NAME =
  "secondary-text-strong h-11 text-sm font-semibold has-[>svg]:px-0";
const FIELD_CLASS_NAME =
  "dark-text field-sizing-content min-h-11 w-full resize-none bg-transparent py-2.5 text-base leading-snug outline-none placeholder:text-muted-foreground";

interface DescriptionFieldProps {
  description: string;
  onDescriptionChange: (description: string) => void;
}

export function DescriptionField({
  description,
  onDescriptionChange,
}: DescriptionFieldProps) {
  const { t } = useTranslation(["descriptionField"]);
  const [isOpen, setIsOpen] = useState(description !== "");

  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleDescriptionChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {
    onDescriptionChange(event.target.value);
  };

  if (isOpen)
    return (
      <textarea
        autoFocus={description === ""}
        aria-label={t("descriptionLabel")}
        placeholder={t("descriptionPlaceholder")}
        maxLength={DESCRIPTION_MAX_LENGTH}
        rows={3}
        value={description}
        onChange={handleDescriptionChange}
        className={FIELD_CLASS_NAME}
      />
    );

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleOpen}
      className={ADD_BUTTON_CLASS_NAME}
    >
      <Plus aria-hidden="true" className="size-4" />
      {t("addDescription")}
    </Button>
  );
}
