import { createClient } from "@supabase/supabase-js";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] ??= value;
  }
}

loadEnvFile(path.join(webRoot, ".env.local"));
loadEnvFile(path.join(webRoot, ".env"));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
}

const supabase = createClient(url, publishableKey, {
  auth: { persistSession: false },
});

const COMPETITORS = ["Cars24", "Spinny", "CarDekho", "Droom", "OLX Autos"];

async function maybeSingle(query, label) {
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(`${label}: ${error.message}`);
  return data ?? null;
}

async function list(query, label) {
  const { data, error } = await query;
  if (error) throw new Error(`${label}: ${error.message}`);
  return data ?? [];
}

function cutoff(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

async function getLatestBrief() {
  return maybeSingle(
    supabase
      .from("daily_briefs")
      .select("*")
      .order("brief_date", { ascending: false })
      .limit(1),
    "latest brief",
  );
}

async function getYesterdayBrief(skipDate) {
  let query = supabase
    .from("daily_briefs")
    .select("*")
    .order("brief_date", { ascending: false })
    .limit(1);
  if (skipDate) query = query.lt("brief_date", skipDate);
  return maybeSingle(query, "previous brief");
}

async function getFeedStories({ days, buckets }) {
  return list(
    supabase
      .from("stories")
      .select("*")
      .gte("published_at", cutoff(days))
      .in("bucket", buckets)
      .in("importance", ["HIGH", "MED", "LOW"])
      .order("published_at", { ascending: false })
      .limit(200),
    `feed ${buckets.join(",")}`,
  );
}

async function getStoriesByCompetitor(competitor) {
  const stories = await list(
    supabase
      .from("stories")
      .select("*")
      .eq("primary_competitor", competitor)
      .gte("published_at", cutoff(90))
      .order("published_at", { ascending: false })
      .limit(200),
    `stories ${competitor}`,
  );

  const rank = { HIGH: 3, MED: 2, LOW: 1 };
  return stories.sort((a, b) => {
    const importance = (rank[b.importance] ?? 0) - (rank[a.importance] ?? 0);
    if (importance !== 0) return importance;
    return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
  });
}

async function getCompetitorSummary(competitor, scope) {
  return maybeSingle(
    supabase
      .from("competitor_summaries")
      .select("*")
      .eq("competitor", competitor)
      .eq("scope", scope)
      .order("period_end", { ascending: false })
      .limit(1),
    `summary ${competitor} ${scope}`,
  );
}

const latestBrief = await getLatestBrief();
const yesterdayBrief = latestBrief
  ? await getYesterdayBrief(latestBrief.brief_date)
  : null;

const [marketStories, cars24Stories] = await Promise.all([
  getFeedStories({ days: 7, buckets: ["MARKET", "COMPETITOR"] }),
  getFeedStories({ days: 90, buckets: ["CARS24_PRESS", "CARS24_PR"] }),
]);

const stories = {};
const summaries = {};
for (const competitor of COMPETITORS) {
  const [competitorStories, weekly, quarterly] = await Promise.all([
    getStoriesByCompetitor(competitor),
    getCompetitorSummary(competitor, "week"),
    getCompetitorSummary(competitor, "quarter"),
  ]);
  stories[competitor] = competitorStories;
  summaries[competitor] = { week: weekly, quarter: quarterly };
}

const counts = Object.fromEntries(
  COMPETITORS.map((competitor) => [competitor, stories[competitor]?.length ?? 0]),
);

const snapshot = {
  snapshotGeneratedAt: new Date().toISOString(),
  latestBrief,
  yesterdayBrief,
  feed: {
    marketStories,
    cars24Stories,
  },
  competitors: {
    counts,
    stories,
    summaries,
  },
};

const dataDir = path.join(webRoot, "data");
mkdirSync(dataDir, { recursive: true });
writeFileSync(
  path.join(dataDir, "static-snapshot.json"),
  `${JSON.stringify(snapshot, null, 2)}\n`,
);

console.log(
  `Frozen snapshot: ${marketStories.length} market feed stories, ${cars24Stories.length} Cars24 stories.`,
);
