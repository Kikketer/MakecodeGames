import { describe, expect, it } from "vitest";
import type { StaticGame } from "@/app/games/types";
import { buildSearchData } from "./search-snapshot";

function makeStaticGame(): StaticGame {
  return {
    id: "game-1",
    share_url: "https://arcade.makecode.com/share",
    makecode_id: "share-id",
    title: "Space Game",
    description: "A long description",
    thumb_url: "https://example.com/thumb.png",
    game_url: "https://example.com/play",
    author_username: "author",
    first_seen_at: "2026-08-01T00:00:00Z",
    last_seen_at: "2026-08-02T00:00:00Z",
    posted_at: "2026-08-01T12:00:00Z",
    likes: 4,
    clicks: 5,
    link_clicks: 6,
    plays: 7,
    forum_url: "https://forum.example.com/t/space",
    forum_topic_title: "Space topic",
    replies: 8,
    views: 9,
    post_cooked: "<p>large jam post</p>",
    forum_topic_ids: [101],
    jam_ids: ["jam-1"],
    forum_category_ids: [7],
    hot_score: 1.25,
    trending_score: 2.5,
    sort_date: "2026-08-01T12:00:00Z",
  };
}

describe("buildSearchData", () => {
  it("keeps only the fields needed by browser search and game cards", () => {
    const topic = {
      forum_topic_id: 101,
      title: "Space topic",
      category_name: "Games",
      reply_count: 8,
      view_count: 9,
    };
    const result = buildSearchData({
      generatedAt: "2026-12-18T00:00:00Z",
      jams: [{ id: "jam-1", title: "Jam" }],
      topics: [topic],
      games: [makeStaticGame()],
    });

    expect(result).toEqual({
      generatedAt: "2026-12-18T00:00:00Z",
      topics: [topic],
      games: [
        {
          id: "game-1",
          title: "Space Game",
          thumb_url: "https://example.com/thumb.png",
          game_url: "https://example.com/play",
          author_username: "author",
          posted_at: "2026-08-01T12:00:00Z",
          first_seen_at: "2026-08-01T00:00:00Z",
          likes: 4,
          plays: 7,
          forum_url: "https://forum.example.com/t/space",
          forum_topic_title: "Space topic",
          forum_topic_ids: [101],
          hot_score: 1.25,
        },
      ],
    });
    expect(result.games[0]).not.toHaveProperty("post_cooked");
    expect(result.games[0]).not.toHaveProperty("description");
    expect(result.games[0]).not.toHaveProperty("share_url");
  });
});
