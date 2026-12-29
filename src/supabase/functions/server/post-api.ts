// @ts-ignore
import { Context, Hono } from "npm:hono";
import { API_URL_PREFIX } from "./constants.tsx";
import { setPostLiked } from "./post-like-utils.ts";
import { defineRoute } from "./route-wrapper.tsx";

const app = new Hono();

app.post(
  `${API_URL_PREFIX}/post/:postId/like`,
  defineRoute(
    {
      postId: { type: "string", required: true },
      isLiked: { type: "boolean", required: true },
    },
    async (
      { postId, isLiked }: { postId: string; isLiked: boolean },
      c: Context,
    ) => {
      await setPostLiked(postId, c.get("userId"), isLiked);
    },
    "Failed to update the like",
  ),
);

export { app as postApi };
