import { useState } from "react";
import { LikeButton } from "../components/room/LikeButton";
import { StoryContainer } from "./StoryContainer";

export default {
  title: "Room/LikeButton",
};

interface ToggleableLikeButtonProps {
  initialIsLiked: boolean;
  initialLikeCount: number;
}

function ToggleableLikeButton({
  initialIsLiked,
  initialLikeCount,
}: ToggleableLikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  const handleToggle = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  return (
    <div className="flex justify-center py-16">
      <LikeButton
        isLiked={isLiked}
        likeCount={likeCount}
        onToggle={handleToggle}
      />
    </div>
  );
}

export function LikeButtonStory() {
  return (
    <StoryContainer
      title="Like Button"
      description="Likes a post. Tap to like, which plays the pop, and tap again to unlike, which doesn't. At zero there is no number."
      variants={[
        {
          id: "no-likes",
          label: "No likes yet",
          description:
            "Tap to see the first like celebration. Unlike and like again to replay it.",
          children: (
            <ToggleableLikeButton
              initialIsLiked={false}
              initialLikeCount={0}
            />
          ),
        },
        {
          id: "some-likes",
          label: "Some likes",
          children: (
            <ToggleableLikeButton
              initialIsLiked={false}
              initialLikeCount={12}
            />
          ),
        },
        {
          id: "liked-by-you",
          label: "Liked by you",
          description:
            "Already liked when it loads, so the heart is filled and doesn't pop.",
          children: (
            <ToggleableLikeButton
              initialIsLiked
              initialLikeCount={13}
            />
          ),
        },
        {
          id: "big-count",
          label: "Big count",
          description: "Tap to roll over from 999 to 1,000.",
          children: (
            <ToggleableLikeButton
              initialIsLiked={false}
              initialLikeCount={999}
            />
          ),
        },
      ]}
    />
  );
}
