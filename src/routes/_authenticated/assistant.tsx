import { createFileRoute } from "@tanstack/react-router";
import { Bot } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — SkillLink AI" },
      { name: "description", content: "Ask anything about services, pricing or your bookings and get instant answers." },
      { property: "og:title", content: "AI Assistant — SkillLink AI" },
      { property: "og:description", content: "Ask anything about services, pricing or your bookings and get instant answers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="AI Assistant" description="Ask anything about services, pricing or your bookings and get instant answers." icon={Bot} phase="Coming in Phase 3" />
  ),
});
