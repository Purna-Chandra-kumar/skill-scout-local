import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/search")({
  head: () => ({
    meta: [
      { title: "Search Workers — SkillLink AI" },
      { name: "description", content: "AI-powered natural language worker search with distance, price and availability ranking arrives in the next phase." },
      { property: "og:title", content: "Search Workers — SkillLink AI" },
      { property: "og:description", content: "AI-powered natural language worker search with distance, price and availability ranking arrives in the next phase." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Search Workers" description="AI-powered natural language worker search with distance, price and availability ranking arrives in the next phase." icon={Search} phase="Coming in Phase 2" />
  ),
});
