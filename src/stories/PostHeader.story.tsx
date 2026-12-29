import { MoreHorizontal } from "lucide-react";
import { I18nextProvider } from "react-i18next";
import { PostHeader } from "../components/room/PostHeader";
import { Button } from "../components/ui/button";
import { Toaster } from "../components/ui/sonner";
import i18n from "../i18n";
import type { DebateRoom } from "../types";
import { ONE_HOUR_MS, ONE_MINUTE_MS } from "../utils/time";
import { FeedPhoneFrame } from "./Frames";
import { StoryContainer } from "./StoryContainer";
import { mockRooms } from "./mockData";

export default {
  title: "Room/PostHeader",
};

const spanishI18n = i18n.cloneInstance({ lng: "es" });

const communityRoom: DebateRoom = {
  ...mockRooms[0],
  subHeard: "columbia-heights",
};
const closingSoonRoom: DebateRoom = {
  ...mockRooms[1],
  subHeard: "van-ness",
  endTime: Date.now() + 5 * ONE_HOUR_MS,
};
const longCommunityNameRoom: DebateRoom = {
  ...mockRooms[2],
  subHeard: "friends-of-the-soapstone-valley-park-trail",
  endTime: Date.now() + 42 * ONE_MINUTE_MS,
};
const importedRoom: DebateRoom = {
  ...mockRooms[1],
  subHeard: "navy-yard",
  hostId: "reddit-importer",
};

const longSpanishAuthorRoom: DebateRoom = {
  ...mockRooms[2],
  id: "long-spanish-author-0",
  subHeard: "anacostia",
  endTime: Date.now() + 42 * ONE_MINUTE_MS,
};

const everyRoom = [
  communityRoom,
  closingSoonRoom,
  longCommunityNameRoom,
  importedRoom,
];
const spanishRooms = [longSpanishAuthorRoom, ...everyRoom];

const handleOpenCommunity = () => console.log("Open community");

const menuButton = (
  <Button
    variant="secondary"
    size="icon"
    className="heard-pill w-9 h-9"
  >
    <MoreHorizontal className="w-4 h-4" />
  </Button>
);

interface PostHeaderListProps {
  rooms: DebateRoom[];
  isInCommunityFeed?: boolean;
  isCompleted?: boolean;
}

function PostHeaderList({
  rooms,
  isInCommunityFeed = false,
  isCompleted = false,
}: PostHeaderListProps) {
  return (
    <FeedPhoneFrame>
      <div className="w-full space-y-4">
        {rooms.map((room) => (
          <div
            key={room.subHeard}
            className="normal-bg normal-border rounded-2xl border px-2 py-4"
          >
            <PostHeader
              room={room}
              isInCommunityFeed={isInCommunityFeed}
              isCompleted={isCompleted}
              menu={menuButton}
              onOpenCommunity={handleOpenCommunity}
            />
          </div>
        ))}
      </div>
    </FeedPhoneFrame>
  );
}

export function PostHeaderStory() {
  return (
    <>
      <Toaster />
      <StoryContainer
        title="Post Header"
        description="The top row of a feed post: where it's from, who asked, time left and the menu."
        variants={[
          {
            id: "all-posts",
            label: "All posts",
            description:
              "The community leads. Tapping its icon or name logs to the console. The last post is imported, so it says Added by Heard.",
            children: <PostHeaderList rooms={everyRoom} />,
          },
          {
            id: "in-community",
            label: "Inside a community",
            description:
              "The author leads, with that animal as the picture.",
            children: (
              <PostHeaderList rooms={everyRoom} isInCommunityFeed />
            ),
          },
          {
            id: "completed",
            label: "Completed",
            description: "No time left once voting is over.",
            children: (
              <PostHeaderList rooms={everyRoom} isCompleted />
            ),
          },
          {
            id: "spanish",
            label: "Spanish",
            description:
              "Both feeds. The first post has the longest author name, oso perezoso optimista, in its last hour.",
            children: (
              <I18nextProvider i18n={spanishI18n}>
                <div className="flex flex-wrap gap-6">
                  <PostHeaderList rooms={spanishRooms} />
                  <PostHeaderList
                    rooms={spanishRooms}
                    isInCommunityFeed
                  />
                </div>
              </I18nextProvider>
            ),
          },
        ]}
      />
    </>
  );
}
