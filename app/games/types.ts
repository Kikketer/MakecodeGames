export type GameWithStats = {
  id: string;
  share_url: string;
  makecode_id: string;
  title: string;
  description: string | null;
  thumb_url: string;
  game_url: string;
  author_username: string | null;
  first_seen_at: string;
  last_seen_at: string;
  posted_at: string | null;
  likes: number;
  clicks: number;
  link_clicks: number;
  plays: number;
  forum_url: string;
  forum_topic_title: string | null;
  replies: number;
  views: number;
  post_cooked: string | null;
};

export type GameCardData = Pick<
  GameWithStats,
  | "id"
  | "title"
  | "thumb_url"
  | "game_url"
  | "author_username"
  | "posted_at"
  | "likes"
  | "plays"
  | "forum_url"
  | "forum_topic_title"
>;

export type StaticGame = GameWithStats & {
  forum_topic_ids: number[];
  jam_ids: string[];
  forum_category_ids: number[];
  hot_score: number;
  trending_score: number;
  sort_date: string;
};

export type SearchGame = GameCardData &
  Pick<StaticGame, "first_seen_at" | "forum_topic_ids" | "hot_score">;

export type GameJam = {
  id: string;
  title: string;
};

export type StaticGameData = {
  generatedAt: string;
  jams: GameJam[];
  topics: ForumTopic[];
  games: StaticGame[];
};

export type StaticSearchData = {
  generatedAt: string;
  topics: ForumTopic[];
  games: SearchGame[];
};

export type ForumTopic = {
  forum_topic_id: number;
  title: string;
  category_name: string | null;
  reply_count: number;
  view_count: number;
};

export type SearchGamesAndTopicsResult = {
  topics: ForumTopic[];
  games: SearchGame[];
};
