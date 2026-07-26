import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MapPin,
  Sparkles,
  Star,
  Wallet,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile, useUser } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — SkillLink AI" },
      {
        name: "description",
        content:
          "See AI-recommended professionals near you, track active bookings and manage your SkillLink AI activity in one place.",
      },
      { property: "og:title", content: "SkillLink AI Dashboard" },
      {
        property: "og:description",
        content: "AI recommendations, nearby pros and live booking status at a glance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function useNearbyWorkers() {
  return useQuery({
    queryKey: ["nearby-workers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("worker_profiles")
        .select(
          "id, user_id, headline, hourly_rate, experience_years, rating, reviews_count, service_area, is_verified, worker_skills(skills(name))",
        )
        .eq("is_available", true)
        .order("rating", { ascending: false })
        .limit(6);
      if (error) throw error;

      const ids = data.map((w) => w.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url, location")
        .in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);

      const byId = new Map((profiles ?? []).map((p) => [p.id, p]));
      return data.map<WorkerRow>((w) => ({
        id: w.id,
        hourly_rate: w.hourly_rate,
        experience_years: w.experience_years,
        rating: w.rating,
        reviews_count: w.reviews_count,
        is_verified: w.is_verified,
        skill: w.worker_skills?.[0]?.skills?.name ?? w.headline,
        full_name: byId.get(w.user_id)?.full_name ?? "Professional",
        avatar_url: byId.get(w.user_id)?.avatar_url ?? null,
        location: byId.get(w.user_id)?.location ?? w.service_area ?? null,
      }));
    },
  });
}

function useMyBookings(userId?: string) {
  return useQuery({
    queryKey: ["my-bookings", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, status, scheduled_at, notes, price")
        .eq("customer_id", userId!)
        .order("created_at", { ascending: false })
        .limit(5);
      if (error) throw error;
      return data;
    },
  });
}

function Dashboard() {
  const { user } = useUser();
  const { data: profileData } = useProfile(user?.id);
  const workers = useNearbyWorkers();
  const bookings = useMyBookings(user?.id);

  const firstName = (profileData?.profile?.full_name || user?.email || "there").split(" ")[0];
  const active = (bookings.data ?? []).filter((b) =>
    ["pending", "accepted", "in_progress"].includes(b.status),
  );
  const completed = (bookings.data ?? []).filter((b) => b.status === "completed");
  const spent = completed.reduce((sum, b) => sum + Number(b.price ?? 0), 0);


  return (
    <div className="space-y-8">
      <section
        className="text-primary-foreground relative overflow-hidden rounded-3xl p-6 sm:p-8"
        style={{ backgroundImage: "var(--gradient-brand)" }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <Sparkles className="size-3.5" /> AI recommendations ready
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {firstName}
        </h1>
        <p className="mt-2 max-w-lg text-sm opacity-90">
          Tell SkillLink AI what you need in plain language — we'll rank the best verified pros
          nearby by distance, price, rating and availability.
        </p>
        <Button variant="secondary" className="mt-6" asChild>
          <Link to="/search">
            Find a professional <ArrowRight className="size-4" />
          </Link>
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active bookings" value={String(active.length)} icon={CalendarCheck} />
        <StatCard label="Completed jobs" value={String(completed.length)} icon={Wrench} />
        <StatCard label="Total spent" value={`₹${spent.toLocaleString("en-IN")}`} icon={Wallet} />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Recommended near you</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/search">View all</Link>
          </Button>
        </div>
        {workers.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        ) : workers.data?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workers.data.map((w) => (
              <WorkerCard key={w.id} worker={w} />
            ))}
          </div>
        ) : (
          <EmptyState text="No available professionals yet. Check back shortly." />
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">Recent bookings</h2>
        {bookings.isLoading ? (
          <Skeleton className="h-32 rounded-2xl" />
        ) : bookings.data?.length ? (
          <Card>
            <CardContent className="divide-y p-0">
              {bookings.data.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.description ?? "Service booking"}</p>
                    <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
                      <Clock className="size-3.5" />
                      {b.scheduled_at
                        ? new Date(b.scheduled_at).toLocaleString()
                        : "Awaiting schedule"}
                    </p>
                  </div>
                  <span className="bg-muted rounded-full px-2.5 py-1 text-xs font-semibold capitalize">
                    {String(b.status).replace("_", " ")}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : (
          <EmptyState text="You haven't booked a service yet." />
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">{label}</CardTitle>
        <Icon className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

type WorkerRow = {
  id: string;
  hourly_rate: number | null;
  experience_years: number | null;
  rating: number | null;
  total_reviews: number | null;
  is_verified: boolean | null;
  profiles: { full_name: string | null; avatar_url: string | null; location: string | null } | null;
  skills: { name: string } | null;
};

function WorkerCard({ worker }: { worker: WorkerRow }) {
  return (
    <Card className="transition-shadow hover:shadow-lg">
      <CardContent className="p-5">
        <div className="flex items-center gap-3">
          <div className="bg-primary-soft text-primary flex size-11 items-center justify-center overflow-hidden rounded-full text-sm font-semibold">
            {worker.profiles?.avatar_url ? (
              <img src={worker.profiles.avatar_url} alt="" className="size-full object-cover" />
            ) : (
              (worker.profiles?.full_name ?? "P").slice(0, 2).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{worker.profiles?.full_name ?? "Professional"}</p>
            <p className="text-muted-foreground truncate text-xs">
              {worker.skills?.name ?? "Service pro"}
            </p>
          </div>
        </div>
        <div className="text-muted-foreground mt-4 grid grid-cols-2 gap-y-2 text-sm">
          <span className="flex items-center gap-1.5">
            <Star className="fill-warning text-warning size-3.5" />
            {Number(worker.rating ?? 0).toFixed(1)} ({worker.total_reviews ?? 0})
          </span>
          <span>₹{worker.hourly_rate ?? "—"}/hr</span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5" />
            {worker.profiles?.location ?? "Nearby"}
          </span>
          <span>{worker.experience_years ?? 0} yrs exp</span>
        </div>
        <Button className="mt-4 w-full" size="sm" asChild>
          <Link to="/search">View profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm">
      {text}
    </div>
  );
}
