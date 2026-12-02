import { assert } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isValidNewCard } from "../../src/supabase/functions/server/card-utils.ts";
import { SIMULATION_POSTS } from "./simulation-content.ts";

Deno.test("every simulation seed card passes the server's card check", () => {
  const cards = SIMULATION_POSTS.flatMap((post) => post.cards ?? []);
  assert(cards.length > 0);
  for (const card of cards) assert(isValidNewCard(card), card.text);
});
