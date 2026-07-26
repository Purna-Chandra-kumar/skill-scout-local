import { createFileRoute } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({
    meta: [
      { title: "Payments — SkillLink AI" },
      { name: "description", content: "Secure payments, invoices and transaction history for every completed job." },
      { property: "og:title", content: "Payments — SkillLink AI" },
      { property: "og:description", content: "Secure payments, invoices and transaction history for every completed job." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ComingSoon title="Payments" description="Secure payments, invoices and transaction history for every completed job." icon={CreditCard} phase="Coming in Phase 3" />
  ),
});
