import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ForumTopic, StaticGame, StaticGameData } from "@/app/games/types";
import { createSupabaseApiKeyFetch } from "@/lib/supabase-api-key-fetch";
import { buildSearchData } from "@/lib/search-snapshot";

const PAGE_SIZE = 1000;

type GameScoreRow = {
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
  likes: number | null;
  clicks: number | null;
  link_clicks: number | null;
  plays: number | null;
  forum_url: string | null;
  forum_topic_title: string | null;
  replies: number | null;
  views: number | null;
  hot_score: number | null;
  trending_score: number | null;
  sort_date: string | null;
};

type ForumPostRow = {
  game_id: string;
  forum_topic_id: number;
  forum_post_id: number;
  forum_url: string;
  forum_topic_title: string | null;
  forum_category_id: number;
  forum_category_name: string | null;
  jam_id: string | null;
  posted_at: string | null;
  reply_count: number | null;
  view_count: number | null;
};

type JamPostCookedRow = {
  game_id: string;
  forum_post_id: number;
  posted_at: string | null;
  post_cooked: string | null;
};

async function fetchAll<T>(
  client: SupabaseClient,
  table: string,
  select: string,
  orderBy: string[],
): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    let query = client.from(table).select(select);
    for (const column of orderBy) query = query.order(column);
    const { data, error } = await query.range(offset, offset + PAGE_SIZE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const page = (data || []) as unknown as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

function uniqueNumbers(values: number[]): number[] {
  return [...new Set(values)];
}

function uniqueStrings(values: string[]): string[] {
  return [...new Set(values)];
}

function oldestPost(posts: ForumPostRow[]): ForumPostRow | undefined {
  return [...posts].sort((a, b) => {
    const at = a.posted_at ? new Date(a.posted_at).getTime() : Number.POSITIVE_INFINITY;
    const bt = b.posted_at ? new Date(b.posted_at).getTime() : Number.POSITIVE_INFINITY;
    if (at !== bt) return at - bt;
    return a.forum_post_id - b.forum_post_id;
  })[0];
}

async function fetchJamPostCooked(client: SupabaseClient): Promise<JamPostCookedRow[]> {
  const rows: JamPostCookedRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await client
      .from("game_forum_posts")
      .select("game_id,forum_post_id,posted_at,post_cooked")
      .not("jam_id", "is", null)
      .order("game_id")
      .order("forum_post_id")
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw new Error(`jam post contents: ${error.message}`);
    const page = (data || []) as unknown as JamPostCookedRow[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) return rows;
  }
}

function buildTopics(posts: ForumPostRow[]): ForumTopic[] {
  const byId = new Map<number, ForumTopic>();
  for (const post of posts) {
    const existing = byId.get(post.forum_topic_id);
    if (!existing) {
      byId.set(post.forum_topic_id, {
        forum_topic_id: post.forum_topic_id,
        title: post.forum_topic_title || `Topic ${post.forum_topic_id}`,
        category_name: post.forum_category_name,
        reply_count: post.reply_count || 0,
        view_count: post.view_count || 0,
      });
    } else {
      existing.reply_count = Math.max(existing.reply_count, post.reply_count || 0);
      existing.view_count = Math.max(existing.view_count, post.view_count || 0);
      if (!existing.title && post.forum_topic_title) existing.title = post.forum_topic_title;
    }
  }
  return [...byId.values()];
}

async function exportData(): Promise<StaticGameData> {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing SUPABASE_URL/NEXT_PUBLIC_SUPABASE_URL or a Supabase key");
  }

  const client = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: createSupabaseApiKeyFetch(supabaseKey) },
  });

  const [scoreRows, postRows, jamRows, excludedRows, jamCookedRows] = await Promise.all([
    fetchAll<GameScoreRow>(client, "game_scores", "*", ["id"]),
    fetchAll<ForumPostRow>(
      client,
      "game_forum_posts",
      "game_id,forum_topic_id,forum_post_id,forum_url,forum_topic_title,forum_category_id,forum_category_name,jam_id,posted_at,reply_count,view_count",
      ["game_id", "forum_topic_id", "forum_post_id"],
    ),
    fetchAll<{ id: string; title: string; announced_at: string | null }>(
      client,
      "game_jams",
      "id,title,announced_at",
      ["id"],
    ),
    fetchAll<{ author_username: string }>(client, "excluded_authors", "author_username", [
      "author_username",
    ]).catch(() => []),
    fetchJamPostCooked(client),
  ]);

  const excluded = new Set(excludedRows.map((row) => row.author_username).filter(Boolean));
  const jamCookedByGame = new Map<string, string>();
  for (const post of [...jamCookedRows].sort((a, b) => {
    const at = a.posted_at ? new Date(a.posted_at).getTime() : Number.POSITIVE_INFINITY;
    const bt = b.posted_at ? new Date(b.posted_at).getTime() : Number.POSITIVE_INFINITY;
    if (at !== bt) return at - bt;
    return a.forum_post_id - b.forum_post_id;
  })) {
    if (post.post_cooked && !jamCookedByGame.has(post.game_id)) {
      jamCookedByGame.set(post.game_id, post.post_cooked);
    }
  }

  const postsByGame = new Map<string, ForumPostRow[]>();
  for (const post of postRows) {
    const list = postsByGame.get(post.game_id) || [];
    list.push(post);
    postsByGame.set(post.game_id, list);
  }

  const games: StaticGame[] = scoreRows
    .filter((row) => !excluded.has(row.author_username || ""))
    .map((row) => {
      const posts = postsByGame.get(row.id) || [];
      const canonical = oldestPost(posts);
      const jamIds = uniqueStrings(posts.map((post) => post.jam_id).filter((id): id is string => !!id));
      return {
        id: row.id,
        share_url: row.share_url,
        makecode_id: row.makecode_id,
        title: row.title,
        description: row.description,
        thumb_url: row.thumb_url,
        game_url: row.game_url,
        author_username: row.author_username,
        first_seen_at: row.first_seen_at,
        last_seen_at: row.last_seen_at,
        posted_at: row.posted_at,
        likes: row.likes || 0,
        clicks: row.clicks || 0,
        link_clicks: row.link_clicks || 0,
        plays: row.plays || 0,
        forum_url: row.forum_url || canonical?.forum_url || "",
        forum_topic_title: row.forum_topic_title || canonical?.forum_topic_title || null,
        replies: row.replies || 0,
        views: row.views || 0,
        post_cooked: jamIds.length > 0 ? jamCookedByGame.get(row.id) || null : null,
        forum_topic_ids: uniqueNumbers(posts.map((post) => post.forum_topic_id)),
        jam_ids: jamIds,
        forum_category_ids: uniqueNumbers(posts.map((post) => post.forum_category_id)),
        hot_score: row.hot_score || 0,
        trending_score: row.trending_score || 0,
        sort_date: row.sort_date || row.posted_at || row.first_seen_at,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: "base" }));

  const visibleGameIds = new Set(games.map((game) => game.id));
  const visiblePosts = postRows.filter((post) => visibleGameIds.has(post.game_id));

  return {
    generatedAt: new Date().toISOString(),
    jams: jamRows
      .sort((a, b) => new Date(b.announced_at || 0).getTime() - new Date(a.announced_at || 0).getTime())
      .map(({ id, title }) => ({ id, title })),
    topics: buildTopics(visiblePosts),
    games,
  };
}

async function main() {
  const outputDir = join(process.cwd(), "public", "data");
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "games.json");
  const searchOutputPath = join(outputDir, "search.json");
  const requireData = process.env.REQUIRE_STATIC_DATA === "true";

  try {
    const data = await exportData();
    const searchData = buildSearchData(data);
    writeFileSync(outputPath, JSON.stringify(data));
    writeFileSync(searchOutputPath, JSON.stringify(searchData));
    console.log(
      `[export-static-data] wrote ${data.games.length} games, ${data.jams.length} jams, ${data.topics.length} topics`,
    );
  } catch (error) {
    if (requireData) throw error;
    const empty: StaticGameData = { generatedAt: "", jams: [], topics: [], games: [] };
    writeFileSync(outputPath, JSON.stringify(empty));
    writeFileSync(searchOutputPath, JSON.stringify(buildSearchData(empty)));
    console.warn(
      `[export-static-data] ${error instanceof Error ? error.message : String(error)}; wrote an empty development snapshot`,
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
