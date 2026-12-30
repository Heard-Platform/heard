import type { DebateRoom } from "../../../types";
import { CreatePostSheet } from "../../create-room/CreatePostShell";
import {
  DeckMakerFlow,
  type DeckMakerFlowProps,
} from "./DeckMakerFlow";

interface DeckMakerProps
  extends Omit<DeckMakerFlowProps, "onClose"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeckMaker({
  open,
  onOpenChange,
  onViewPost,
  ...flowProps
}: DeckMakerProps) {
  const handleClose = () => {
    onOpenChange(false);
  };

  const handleViewPost = (room: DebateRoom) => {
    onOpenChange(false);
    onViewPost(room);
  };

  return (
    <CreatePostSheet open={open} onOpenChange={onOpenChange}>
      <DeckMakerFlow
        {...flowProps}
        onClose={handleClose}
        onViewPost={handleViewPost}
      />
    </CreatePostSheet>
  );
}
