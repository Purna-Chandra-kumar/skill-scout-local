import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/messages")({
  head: () => ({
    meta: [
      { title: "Messages — SkillLink AI" },
      { name: "description", content: "Real-time chat with your professionals, including photos and job updates." },
      { property: "og:title", content: "Messages — SkillLink AI" },
      { property: "og:description", content: "Real-time chat with your professionals, including photos and job updates." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Messages" description="Real-time chat with your professionals, including photos and job updates." icon={MessageSquare} phase="Coming in Phase 3" />
  ),
});
