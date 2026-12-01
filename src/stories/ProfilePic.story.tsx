import { ProfilePic } from "../components/widgets/ProfilePic";
import { AVATAR_OPTIONS } from "../utils/constants/avatars";
import { StoryContainer } from "./StoryContainer";

const SIZE_CLASS_NAMES = [
  "size-[26px]",
  "size-[30px]",
  "size-[64px]",
];

function EveryAnimal() {
  return (
    <div className="flex flex-col gap-6">
      {SIZE_CLASS_NAMES.map((sizeClassName) => (
        <div key={sizeClassName} className="flex items-center gap-4">
          <p className="w-28 text-sm font-semibold">{sizeClassName}</p>
          {AVATAR_OPTIONS.map((avatarOption) => (
            <div
              key={avatarOption.value}
              className="flex flex-col items-center gap-1"
            >
              <span className={sizeClassName}>
                <ProfilePic animal={avatarOption.value} />
              </span>
              <span className="text-xs">{avatarOption.label}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function ProfilePicStory() {
  return (
    <StoryContainer
      title="Profile Pic"
      description="An animal's head in a round badge. It fills whatever size its parent sets."
      variants={[
        {
          id: "every-animal",
          label: "Every animal",
          children: <EveryAnimal />,
        },
      ]}
    />
  );
}
