import { useTranslation } from "react-i18next";
import "../../cards/shared/cards.css";

const FAKE_BUTTON_CLASS_NAME =
  "card-add-option-border flex h-10 flex-1 items-center justify-center rounded-2xl border-[1.5px] border-dashed text-sm";

export function FakeVoteButtons() {
  const { t } = useTranslation(["statementCard"]);

  return (
    <div
      aria-hidden="true"
      className="secondary-text flex cursor-default gap-2.5 select-none"
    >
      <span className={FAKE_BUTTON_CLASS_NAME}>
        {t("disagreeLabel")}
      </span>
      <span className={FAKE_BUTTON_CLASS_NAME}>{t("agreeLabel")}</span>
    </div>
  );
}
