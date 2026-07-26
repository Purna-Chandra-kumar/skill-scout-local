import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — SkillLink AI" },
      { name: "description", content: "Rate the pros you hire and read verified reviews from your neighbourhood." },
      { property: "og:title", content: "Reviews — SkillLink AI" },
      { property: "og:description", content: "Rate the pros you hire and read verified reviews from your neighbourhood." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Reviews" description="Rate the pros you hire and read verified reviews from your neighbourhood." icon={Star} phase="Coming in Phase 3" />
  ),
});
