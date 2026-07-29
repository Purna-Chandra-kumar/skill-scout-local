import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { CreditCard, IndianRupee, TrendingUp, Wallet } from "lucide-react";

import { EmptyState, SectionHeader, StatCard, StatusBadge } from "@/components/dashboard/stat-card";
import { useMyWorkerProfile, useSession } from "@/lib/session";
import { useWorkerBookings, useWorkerPayments } from "@/lib/worker-data";

export const Route = createFileRoute("/_authenticated/payments")({
  head: () => ({
    meta: [
      { title: "Payments — SkillLink AI" },
      {
        name: "description",
        content: "Secure payments, invoices and transaction history for every completed job.",
      },
      { property: "og:title", content: "Payments — SkillLink AI" },
      {
        property: "og:description",
        content: "Secure payments, invoices and transaction history for every completed job.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PaymentsPage,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function PaymentsPage() {
  const { data: session } = useSession();
  const isWorker = session?.role === "worker";
  const { data: wp } = useMyWorkerProfile(isWorker ? session?.userId : undefined);
  const { data: bookings } = useWorkerBookings(isWorker ? wp?.id : undefined);
  const { data: payments, isLoading } = useWorkerPayments(bookings, Boolean(bookings?.length));

  const rows = payments ?? [];
  const paid = rows.filter((p) => p.status === "paid");
  const total = paid.reduce((s, p) => s + p.amount, 0);
  const pending = rows.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);
  const now = new Date();
  const thisMonth = paid
    .filter((p) => {
      const d = new Date(p.created_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, p) => s + p.amount, 0);

  const chart = useMemo(() => {
    const buckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { label: MONTHS[d.getMonth()], key: `${d.getFullYear()}-${d.getMonth()}`, value: 0 };
    });
    for (const p of paid) {
      const d = new Date(p.created_at);
      const b = buckets.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (b) b.value += p.amount;
    }
    return buckets;
  }, [paid, now]);

  const max = Math.max(1, ...chart.map((c) => c.value));

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeader
        title="Payments"
        description={
          isWorker
            ? "Earnings, payouts and transaction history for every job."
            : "Invoices and transaction history for every service you booked."
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total earned" value={`₹${total.toLocaleString()}`} icon={IndianRupee} />
        <StatCard label="This month" value={`₹${thisMonth.toLocaleString()}`} icon={TrendingUp} index={1} tone="accent" />
        <StatCard label="Pending" value={`₹${pending.toLocaleString()}`} icon={Wallet} index={2} tone="warning" />
        <StatCard label="Transactions" value={rows.length} icon={CreditCard} index={3} tone="muted" />
      </div>

      <div className="bg-card mb-6 rounded-3xl border p-6">
        <p className="text-sm font-semibold">Earnings, last 6 months</p>
        <div className="mt-6 flex h-44 items-end gap-3">
          {chart.map((c) => (
            <div key={c.key} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-muted-foreground text-[10px] font-medium">
                {c.value ? `₹${c.value.toLocaleString()}` : ""}
              </span>
              <div
                className="bg-primary/85 w-full rounded-t-xl transition-all"
                style={{ height: `${Math.max(4, (c.value / max) * 120)}px` }}
              />
              <span className="text-muted-foreground text-xs">{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="bg-muted h-40 animate-pulse rounded-3xl" />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No transactions yet"
          description="Payments appear here once a booking is paid."
        />
      ) : (
        <div className="bg-card overflow-hidden rounded-3xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
              <tr>
                <th className="px-5 py-3 font-semibold">Booking</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-5 py-3 font-medium">{p.short_booking_id}</td>
                  <td className="px-5 py-3">{p.customer_name}</td>
                  <td className="px-5 py-3 capitalize">{p.method}</td>
                  <td className="text-muted-foreground px-5 py-3">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-semibold">
                    ₹{p.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
