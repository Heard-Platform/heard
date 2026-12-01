import { AnimalHeadWindow } from "../room/VoterAnimalHead";
import {
  getAvatarThumbnailImage,
  type AvatarAnimal,
} from "../../utils/constants/avatars";

const PROFILE_PIC_CROP_RATIO = 0.5;

interface ProfilePicProps {
  animal: AvatarAnimal;
}

export function ProfilePic({ animal }: ProfilePicProps) {
  return (
    <span className="pass-tint-bg flex size-full items-center justify-center overflow-hidden rounded-full">
      <AnimalHeadWindow
        avatarImage={getAvatarThumbnailImage(animal)}
        isHighlighted={true}
        cropRatio={PROFILE_PIC_CROP_RATIO}
        className="w-[190%] shrink-0 translate-x-[8%] translate-y-[-10%]"
      />
    </span>
  );
}
