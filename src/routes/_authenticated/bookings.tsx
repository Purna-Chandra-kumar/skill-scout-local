import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { EmptyState, SectionHeader, StatusBadge } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useMyWorkerProfile, useSession } from "@/lib/session";
import { useWorkerBookings, type BookingStatus, type WorkerBooking } from "@/lib/worker-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/bookings")({
  head: () => ({
    meta: [
      { title: "Bookings — SkillLink AI" },
      {
        name: "description",
        content: "Track requests, schedules and job status across every service you book.",
      },
      { property: "og:title", content: "Bookings — SkillLink AI" },
      {
        property: "og:description",
        content: "Track requests, schedules and job status across every service you book.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingsPage,
});

const RANGES = ["all", "today", "week", "month"] as const;
type Range = (typeof RANGES)[number];
const STATUSES: (BookingStatus | "all")[] = [
  "all",
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
];

function inRange(iso: string | null, range: Range) {
  if (range === "all") return true;
  if (!iso) return false;
  const d = new Date(iso).getTime();
  const now = Date.now();
  const days = range === "today" ? 1 : range === "week" ? 7 : 30;
  return d >= now - days * 86_400_000 && d <= now + days * 86_400_000;
}

/** Customer-side bookings joined with the worker's public profile. */
function useCustomerBookings(customerId?: string) {
  return useQuery({
    queryKey: ["customer-bookings", customerId],
    enabled: Boolean(customerId),
    staleTime: 20_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("customer_id", customerId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!data?.length) return [];
      const workerIds = [...new Set(data.map((b) => b.worker_id))];
      const { data: workers } = await supabase
        .from("worker_profiles")
        .select("id, user_id, profession")
        .in("id", workerIds);
      const userIds = (workers ?? []).map((w) => w.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, phone")
        .in("id", userIds.length ? userIds : ["00000000-0000-0000-0000-000000000000"]);
      const profileByUser = new Map((profiles ?? []).map((p) => [p.id, p]));
      const workerById = new Map((workers ?? []).map((w) => [w.id, w]));
      return data.map((b) => {
        const w = workerById.get(b.worker_id);
        const p = w ? profileByUser.get(w.user_id) : undefined;
        return {
          id: b.id,
          title: p?.full_name?.trim() || "Professional",
          subtitle: w?.profession || "Service",
          phone: p?.phone ?? null,
          scheduled_at: b.scheduled_at,
          created_at: b.created_at,
          status: b.status as BookingStatus,
          price: Number(b.price ?? 0),
          address: b.address,
          notes: b.notes,
        };
      });
    },
  });
}

function BookingsPage() {
  const { data: session } = useSession();
  const isWorker = session?.role === "worker";
  const { data: wp } = useMyWorkerProfile(isWorker ? session?.userId : undefined);
  const workerQuery = useWorkerBookings(isWorker ? wp?.id : undefined);
  const customerQuery = useCustomerBookings(!isWorker ? session?.userId : undefined);
  const queryClient = useQueryClient();

  const [range, setRange] = useState<Range>("all");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("all");

  const rows = useMemo(() => {
    const base = isWorker
      ? (workerQuery.data ?? []).map((b: WorkerBooking) => ({
          id: b.id,
          title: b.customer_name,
          subtitle: b.service,
          phone: b.customer_phone,
          scheduled_at: b.scheduled_at,
          created_at: b.created_at,
          status: b.status,
          price: b.price,
          address: b.address,
          notes: b.notes,
        }))
      : (customerQuery.data ?? []);
    return base.filter(
      (b) =>
        (status === "all" || b.status === status) &&
        inRange(b.scheduled_at ?? b.created_at, range),
    );
  }, [isWorker, workerQuery.data, customerQuery.data, status, range]);

  const loading = isWorker ? workerQuery.isLoading : customerQuery.isLoading;

  async function updateStatus(id: string, next: BookingStatus) {
    await supabase.from("bookings").update({ status: next }).eq("id", id);
    await queryClient.invalidateQueries({ queryKey: ["worker-bookings"] });
    await queryClient.invalidateQueries({ queryKey: ["customer-bookings"] });
  }

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeader
        title="Bookings"
        description={
          isWorker
            ? "Every job request assigned to you, with schedule and status controls."
            : "Track requests, schedules and job status across every service you book."
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition",
              range === r
                ? "bg-primary text-primary-foreground border-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {r}
          </button>
        ))}
        <span className="bg-border mx-1 w-px" />
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition",
              status === s
                ? "bg-primary text-primary-foreground border-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-muted h-28 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description={
            isWorker
              ? "New job requests from customers will appear here."
              : "Find a professional and book your first service."
          }
        />
      ) : (
        <div className="space-y-3">
          {rows.map((b) => (
            <div key={b.id} className="bg-card card-lift rounded-3xl border p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-muted-foreground text-sm">{b.subtitle}</p>
                  <p className="text-muted-foreground mt-2 text-xs">
                    {b.scheduled_at
                      ? new Date(b.scheduled_at).toLocaleString()
                      : `Requested ${new Date(b.created_at).toLocaleDateString()}`}
                    {b.address ? ` · ${b.address}` : ""}
                  </p>
                  {b.notes && <p className="text-muted-foreground mt-1 text-xs">{b.notes}</p>}
                </div>
                <div className="text-right">
                  <p className="font-bold">₹{b.price.toLocaleString()}</p>
                  <div className="mt-2">
                    <StatusBadge status={b.status} />
                  </div>
                </div>
              </div>
              {isWorker && (b.status === "pending" || b.status === "accepted") && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {b.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => updateStatus(b.id, "accepted")}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(b.id, "rejected")}
                      >
                        Decline
                      </Button>
                    </>
                  )}
                  {b.status === "accepted" && (
                    <>
                      <Button size="sm" onClick={() => updateStatus(b.id, "in_progress")}>
                        Start job
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(b.id, "completed")}
                      >
                        Mark completed
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
