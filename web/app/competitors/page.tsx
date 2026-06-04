import {
  COMPETITORS,
  getCompetitorCountsStatic,
  getCompetitorSummaryStatic,
  getStoriesByCompetitorStatic,
} from "@/lib/static-data";
import { Nav } from "@/components/Nav";
import { CompetitorsClient } from "./CompetitorsClient";

export default function CompetitorsPage() {
  const counts = getCompetitorCountsStatic();

  // Cars24 is always pinned at the bottom of the rail — it's "us, not them."
  // Competitors above are sorted by 90-day story volume (most active first),
  // which is what the reader wants to scan.
  const competitorsOnly = COMPETITORS.filter((c) => c !== "Cars24").sort((a, b) => {
    const diff = (counts[b] ?? 0) - (counts[a] ?? 0);
    if (diff !== 0) return diff;
    return a.localeCompare(b);
  });
  const ranked = [...competitorsOnly, "Cars24"];

  const selected = competitorsOnly[0] ?? "Spinny";

  const dataMap: Record<string, any> = {};

  for (const c of ranked) {
    const stories = getStoriesByCompetitorStatic(c);
    const weekly = getCompetitorSummaryStatic(c, "week");
    const quarterly = getCompetitorSummaryStatic(c, "quarter");

    const cutoff7d = Date.now() - 7 * 24 * 60 * 60 * 1000;
    // Build a story_id → source URL map so the quarterly event ledger can
    // link each event back to its primary source article.
    const storyLinks: Record<string, { url: string | null; source: string | null; title: string }> = {};
    for (const s of stories) {
      storyLinks[s.id] = {
        url: s.primary_source_url ?? null,
        source: s.primary_source_name ?? null,
        title: s.title,
      };
    }
    dataMap[c] = {
      thisWeek: stories.filter((s) => new Date(s.published_at).getTime() >= cutoff7d),
      archive: stories.filter((s) => new Date(s.published_at).getTime() < cutoff7d),
      weekly,
      quarterly,
      totalCount: stories.length,
      storyLinks,
    };
  }

  return (
    <main className="mx-auto max-w-6xl px-5 sm:px-6 py-12">
      <Nav active="competitors" />

      <header className="mb-10 animate-fade-in-up">
        <h1 className="font-display text-4xl font-bold text-apple-800 tracking-tight">Competitors</h1>
        <p className="mt-2 text-[16px] text-apple-500 font-sans">
          Per-competitor strategic view. Pick one on the left.
        </p>
      </header>

      <CompetitorsClient 
        ranked={ranked} 
        counts={counts} 
        initialSelected={selected} 
        dataMap={dataMap} 
      />
    </main>
  );
}
