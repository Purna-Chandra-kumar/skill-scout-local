import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — SkillLink AI" },
      { name: "description", content: "Manage your profile, location, notifications and account preferences." },
      { property: "og:title", content: "Settings — SkillLink AI" },
      { property: "og:description", content: "Manage your profile, location, notifications and account preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Settings" description="Manage your profile, location, notifications and account preferences." icon={Settings} phase="Coming in Phase 2" />
  ),
});
