import { useState } from "react";
import { CoverPickerSheet } from "../components/post-creation/CoverPickerSheet";
import { Button } from "../components/ui/button";
import type { Cover } from "../types";
import { StoryContainer } from "./StoryContainer";

const PHOTO_COVER: Cover = {
  type: "image",
  url: "https://picsum.photos/id/237/800/500",
};
const YOUTUBE_COVER: Cover = {
  type: "youtube",
  url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
};

interface SheetDemoProps {
  initialCover?: Cover | null;
  isUploadingImage?: boolean;
}

function SheetDemo({
  initialCover = null,
  isUploadingImage = false,
}: SheetDemoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [cover, setCover] = useState(initialCover);

  const handleImageUpload = (imageFile: File) => {
    setCover({ type: "image", url: URL.createObjectURL(imageFile) });
  };

  return (
    <>
      <Button type="button" onClick={() => setIsOpen(true)}>
        Pick a cover
      </Button>
      <CoverPickerSheet
        open={isOpen}
        cover={cover}
        isUploadingImage={isUploadingImage}
        onImageUpload={handleImageUpload}
        onCoverChange={setCover}
        onOpenChange={setIsOpen}
      />
    </>
  );
}

export function CoverPickerSheetStory() {
  return (
    <StoryContainer
      title="Cover Picker Sheet"
      description="A photo or a YouTube video for a new post. Nothing is really uploaded here."
      variants={[
        { id: "none", label: "No cover", children: <SheetDemo /> },
        {
          id: "photo",
          label: "Photo",
          children: <SheetDemo initialCover={PHOTO_COVER} />,
        },
        {
          id: "youtube",
          label: "YouTube",
          children: <SheetDemo initialCover={YOUTUBE_COVER} />,
        },
        {
          id: "uploading",
          label: "Uploading",
          children: <SheetDemo isUploadingImage />,
        },
      ]}
    />
  );
}
