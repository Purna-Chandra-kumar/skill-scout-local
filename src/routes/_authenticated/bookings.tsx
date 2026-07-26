import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/bookings")({
  head: () => ({
    meta: [
      { title: "Bookings — SkillLink AI" },
      { name: "description", content: "Track requests, schedules and job status across every service you book." },
      { property: "og:title", content: "Bookings — SkillLink AI" },
      { property: "og:description", content: "Track requests, schedules and job status across every service you book." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Bookings" description="Track requests, schedules and job status across every service you book." icon={CalendarCheck} phase="Coming in Phase 2" />
  ),
});
