import snapshotJson from "@/data/static-snapshot.json";
import type { CompetitorSummary, DailyBrief, Story } from "@/lib/supabase";

export const COMPETITORS = [
  "Cars24",
  "Spinny",
  "CarDekho",
  "Droom",
  "OLX Autos",
];

type SummaryByScope = {
  week?: CompetitorSummary | null;
  quarter?: CompetitorSummary | null;
};

interface StaticSnapshot {
  snapshotGeneratedAt: string | null;
  latestBrief: DailyBrief | null;
  yesterdayBrief: DailyBrief | null;
  feed: {
    marketStories: Story[];
    cars24Stories: Story[];
  };
  competitors: {
    counts: Record<string, number>;
    stories: Record<string, Story[]>;
    summaries: Record<string, SummaryByScope>;
  };
}

const snapshot = snapshotJson as StaticSnapshot;

export function getLatestBriefStatic(): DailyBrief | null {
  return snapshot.latestBrief;
}

export function getYesterdayBriefStatic(): DailyBrief | null {
  return snapshot.yesterdayBrief;
}

export function getFeedStoriesStatic(tab: "market" | "cars24"): Story[] {
  return tab === "cars24"
    ? snapshot.feed.cars24Stories
    : snapshot.feed.marketStories;
}

export function getCompetitorCountsStatic(): Record<string, number> {
  return snapshot.competitors.counts;
}

export function getStoriesByCompetitorStatic(competitor: string): Story[] {
  return snapshot.competitors.stories[competitor] ?? [];
}

export function getCompetitorSummaryStatic(
  competitor: string,
  scope: "week" | "quarter",
): CompetitorSummary | null {
  return snapshot.competitors.summaries[competitor]?.[scope] ?? null;
}
