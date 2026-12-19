import type { SearchGame, StaticGame, StaticGameData, StaticSearchData } from "@/app/games/types";

export function toSearchGame(game: StaticGame): SearchGame {
  return {
    id: game.id,
    title: game.title,
    thumb_url: game.thumb_url,
    game_url: game.game_url,
    author_username: game.author_username,
    posted_at: game.posted_at,
    first_seen_at: game.first_seen_at,
    likes: game.likes,
    plays: game.plays,
    forum_url: game.forum_url,
    forum_topic_title: game.forum_topic_title,
    forum_topic_ids: game.forum_topic_ids,
    hot_score: game.hot_score,
  };
}

export function buildSearchData(data: StaticGameData): StaticSearchData {
  return {
    generatedAt: data.generatedAt,
    topics: data.topics,
    games: data.games.map(toSearchGame),
  };
}
