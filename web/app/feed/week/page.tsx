import { Suspense } from "react";
import { getFeedStoriesStatic } from "@/lib/static-data";
import { WeekClient } from "./WeekClient";

export default function WeekPage() {
  const marketStories = getFeedStoriesStatic("market");
  const cars24Stories = getFeedStoriesStatic("cars24");

  return (
    <Suspense fallback={null}>
      <WeekClient marketStories={marketStories} cars24Stories={cars24Stories} />
    </Suspense>
  );
}
