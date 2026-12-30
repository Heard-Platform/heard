import { useState } from "react";
// @ts-ignore
import { toast } from "sonner@2.0.3";
import { CreateCommunityDialog } from "../components/community/CreateCommunityDialog";
import { Button } from "../components/ui/button";
import { Toaster } from "../components/ui/sonner";
import type { ApiResponse } from "../utils/api-client";
import { COMMUNITY_NAME_TAKEN_ERROR } from "../utils/constants/errors";
import { StoryContainer } from "./StoryContainer";

const MOCK_DELAY_MS = 800;
const MOCK_USER_ID = "story-user";

const respondWith = async (
  response: ApiResponse<unknown>,
): Promise<ApiResponse<unknown>> => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
  return response;
};

const createMockCommunity = () => respondWith({ success: true });

const refuseTakenName = () =>
  respondWith({ success: false, error: COMMUNITY_NAME_TAKEN_ERROR });

const failToCreateCommunity = () =>
  respondWith({
    success: false,
    error: "Pretend error: the community wasn't created",
  });

interface DialogDemoProps {
  onCreateCommunity: () => Promise<ApiResponse<unknown>>;
}

function DialogDemo({ onCreateCommunity }: DialogDemoProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Start a new community
      </Button>
      <CreateCommunityDialog
        isOpen={isOpen}
        userId={MOCK_USER_ID}
        onCreateCommunity={onCreateCommunity}
        onCreated={(communityName) => toast(`Open ${communityName}`)}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}

export function CreateCommunityDialogStory() {
  return (
    <>
      <Toaster />
      <StoryContainer
        title="Create Community Dialog"
        description="Starting a new community. Nothing is really created here."
        variants={[
          {
            id: "create",
            label: "Create",
            children: (
              <DialogDemo onCreateCommunity={createMockCommunity} />
            ),
          },
          {
            id: "name-taken",
            label: "Name taken",
            description: "Says so and keeps what you typed.",
            children: (
              <DialogDemo onCreateCommunity={refuseTakenName} />
            ),
          },
          {
            id: "create-fails",
            label: "Create fails",
            description: "Shows an error and keeps what you typed.",
            children: (
              <DialogDemo onCreateCommunity={failToCreateCommunity} />
            ),
          },
        ]}
      />
    </>
  );
}
