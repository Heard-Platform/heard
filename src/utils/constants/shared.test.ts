import { expect, it } from "vitest";
import * as serverSharedConstants from "../../supabase/functions/server/shared-constants";
import * as sharedConstants from "./shared";

it("matches the server's shared constants", () => {
  expect({ ...sharedConstants }).toStrictEqual({
    ...serverSharedConstants,
  });
});
