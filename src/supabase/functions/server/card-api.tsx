// @ts-ignore
import { Context, Hono } from "npm:hono";
import { defineRoute } from "./route-wrapper.tsx";
import { isValidNewCard, NEW_CARD_ERROR_MESSAGE } from "./card-utils.ts";
import { addCard } from "./add-card-utils.ts";
import type { NewCard } from "./card-types.ts";

const app = new Hono();

app.post(
  "/make-server-f1a393b4/room/:roomId/card",
  defineRoute(
    {
      roomId: { type: "string", required: true },
      card: {
        type: "object",
        required: true,
        validate: isValidNewCard,
        errorMessage: NEW_CARD_ERROR_MESSAGE,
      },
    },
    async (
      { roomId, card }: { roomId: string; card: NewCard },
      c: Context,
    ) => ({
      card: await addCard(roomId, c.get("userId"), card, Date.now()),
    }),
    "Failed to add the card",
  ),
);

export { app as cardApi };
