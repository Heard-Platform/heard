import type { ComponentProps, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../ui/sheet";
import { CreatePostFrame } from "./CreatePostFrame";

interface CreatePostSheetProps {
  open: boolean;
  title?: string;
  children: ReactNode;
  onOpenChange: (open: boolean) => void;
}

export function CreatePostSheet({ open, title, children, onOpenChange }: CreatePostSheetProps) {
  const { t } = useTranslation(["createPostSheet"]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[calc(100dvh-0.75rem)] gap-0 overflow-hidden rounded-t-[20px] border-0 p-0 [&>button:last-child]:hidden"
      >
        <SheetTitle className="sr-only">{title || t("title")}</SheetTitle>
        <SheetDescription className="sr-only">{t("description")}</SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  );
}

interface CreatePostShellProps extends ComponentProps<typeof CreatePostFrame> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePostShell({ open, onOpenChange, title, ...frameProps }: CreatePostShellProps) {
  return (
    <CreatePostSheet open={open} title={title} onOpenChange={onOpenChange}>
      <CreatePostFrame title={title} onClose={() => onOpenChange(false)} {...frameProps} />
    </CreatePostSheet>
  );
}
