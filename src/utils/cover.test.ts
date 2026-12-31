import { describe, expect, it } from "vitest";
import { getCoverImageUrl, getYouTubeCover } from "./cover";

const VIDEO_URL = "https://www.youtube.com/watch?v=jNQXAC9IVRw";

describe("getYouTubeCover", () => {
  it("makes a cover from a YouTube link", () => {
    expect(getYouTubeCover(VIDEO_URL)).toEqual({
      type: "youtube",
      url: VIDEO_URL,
    });
  });

  it("trims spaces around the link", () => {
    expect(getYouTubeCover(`  ${VIDEO_URL} `)?.url).toBe(VIDEO_URL);
  });

  it.each(["", "https://vimeo.com/123", "https://youtu.be/jNQ"])(
    "makes no cover from %j",
    (linkText) => {
      expect(getYouTubeCover(linkText)).toBeNull();
    },
  );
});

describe("getCoverImageUrl", () => {
  it("uses a photo's own link", () => {
    const url = "https://example.com/rat.jpg";
    expect(getCoverImageUrl({ type: "image", url })).toBe(url);
  });

  it("uses YouTube's thumbnail for a video", () => {
    expect(
      getCoverImageUrl({
        type: "youtube",
        url: "https://youtu.be/jNQXAC9IVRw?t=5",
      }),
    ).toBe("https://img.youtube.com/vi/jNQXAC9IVRw/hqdefault.jpg");
  });
});
