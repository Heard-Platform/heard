import { useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import type { SubHeard } from "../../types";
import { api } from "../../utils/api";
import type { ApiResponse } from "../../utils/api-client";
import { COMMUNITY_NAME_TAKEN_ERROR } from "../../utils/constants/errors";
import { normalizeSubHeardName } from "../../utils/subheard";
import {
  HEADING_CLASS_NAME,
  PRIMARY_BUTTON_CLASS_NAME,
  SECONDARY_BUTTON_CLASS_NAME,
} from "../post-creation/class-names";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import { cn } from "../ui/utils";
import { CommunitySettingsPanel } from "./CommunitySettingsPanel";
import "../cards/shared/cards.css";

const DIALOG_CLASS_NAME =
  "card-option-bg dark-text gap-5 rounded-3xl border-0 p-5 sm:max-w-md";
const NAME_FIELD_CLASS_NAME =
  "normal-bg card-option-border dark-text h-12 w-full rounded-2xl border px-3.5 text-base font-semibold placeholder:font-normal placeholder:text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const NAME_FIELD_ID = "community-name";
const NAME_MAX_LENGTH = 50;
const BLANK_COMMUNITY: Partial<SubHeard> = {
  name: "",
  isPrivate: false,
  hostOnlyPosting: false,
};

const createCommunity = (community: Partial<SubHeard>) =>
  api.createSubHeard(community);

interface CreateCommunityDialogProps {
  isOpen: boolean;
  userId: string;
  onCreateCommunity?: (
    community: Partial<SubHeard>,
  ) => Promise<ApiResponse<unknown>>;
  onCreated: (communityName: string) => void;
  onClose: () => void;
}

export function CreateCommunityDialog({
  isOpen,
  onCreateCommunity = createCommunity,
  onCreated,
  onClose,
}: CreateCommunityDialogProps) {
  const { t } = useTranslation(["createCommunity"]);
  const [community, setCommunity] = useState(BLANK_COMMUNITY);
  const [isCreating, setIsCreating] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const communityName = community.name ?? "";
  const canCreate = communityName.trim() !== "" && !isCreating;

  const handleCreate = async () => {
    if (!canCreate) return;

    setIsCreating(true);
    try {
      const response = await onCreateCommunity(community);

      if (response?.success) {
        setCommunity(BLANK_COMMUNITY);
        onCreated(normalizeSubHeardName(communityName));
        onClose();
        toast.success(t("created", { communityName }));
      } else if (response?.error === COMMUNITY_NAME_TAKEN_ERROR) {
        toast.error(t("nameTaken"));
      } else {
        throw new Error(
          response?.error || "Failed to create community",
        );
      }
    } catch (error) {
      console.error("Failed to create community:", error);
      toast.error(t("createFailed"));
    } finally {
      setIsCreating(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setCommunity(BLANK_COMMUNITY);
      onClose();
    }
  };

  const handleCommunityChange = (updates: Partial<SubHeard>) => {
    setCommunity((prev) => ({ ...prev, ...updates }));
  };

  const handleNameKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Enter") handleCreate();
  };

  const handleOpenAutoFocus = (event: Event) => {
    event.preventDefault();
    nameRef.current?.focus();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        onOpenAutoFocus={handleOpenAutoFocus}
        className={DIALOG_CLASS_NAME}
      >
        <DialogHeader className="text-left">
          <DialogTitle className={cn(HEADING_CLASS_NAME, "pr-6")}>
            {t("title")}
          </DialogTitle>
          <DialogDescription className="secondary-text-strong">
            {t("description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor={NAME_FIELD_ID}>{t("nameLabel")}</Label>
          <input
            ref={nameRef}
            id={NAME_FIELD_ID}
            placeholder={t("namePlaceholder")}
            maxLength={NAME_MAX_LENGTH}
            value={communityName}
            onChange={(event) =>
              handleCommunityChange({ name: event.target.value })
            }
            onKeyDown={handleNameKeyDown}
            className={NAME_FIELD_CLASS_NAME}
          />
          <p className="secondary-text-strong text-xs">
            {t("nameHint")}
          </p>
        </div>

        <CommunitySettingsPanel
          community={community}
          isUpdating={isCreating}
          onChange={handleCommunityChange}
        />

        <div className="flex gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className={cn(SECONDARY_BUTTON_CLASS_NAME, "flex-1")}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            disabled={!canCreate}
            onClick={handleCreate}
            className={cn(PRIMARY_BUTTON_CLASS_NAME, "flex-1")}
          >
            {isCreating ? t("creating") : t("create")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
