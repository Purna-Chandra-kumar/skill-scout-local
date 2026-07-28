import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { EmptyState, SectionHeader, StatCard, StatusBadge } from "@/components/dashboard/stat-card";
import { WorkerProfileForm } from "@/components/worker/worker-profile-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  isWorkerProfileComplete,
  useMyWorkerProfile,
  useSession,
  type SessionData,
} from "@/lib/session";
import { cn } from "@/lib/utils";
import { filterWorkers, useWorkers, type PublicWorker } from "@/lib/workers";
import { useMyMessages, useWorkerBookings, useWorkerReviews } from "@/lib/worker-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — SkillLink AI" },
      {
        name: "description",
        content:
          "Browse verified local professionals or track your jobs, earnings and ratings as a SkillLink AI professional.",
      },
      { property: "og:title", content: "Dashboard — SkillLink AI" },
      { property: "og:description", content: "Your SkillLink AI dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: session, isLoading } = useSession();

  if (isLoading || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </div>
    );
  }

  return session.role === "worker" ? (
    <WorkerHome session={session} />
  ) : (
    <CustomerDashboard name={session.profile?.full_name ?? ""} />
  );
}

/* ------------------------- worker ------------------------- */

function WorkerHome({ session }: { session: SessionData }) {
  const { data: wp, isLoading } = useMyWorkerProfile(session.userId);
  const complete = isWorkerProfileComplete(wp, session.profile);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </div>
    );
  }

  // First-time setup only — once a profile exists we go straight to the dashboard.
  if (!complete) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <SectionHeader
          title="Set up your professional profile"
          description="Complete this once — customers can then find and book you. You can edit it any time in Settings."
        />
        <WorkerProfileForm
          userId={session.userId}
          profile={session.profile}
          workerProfile={wp ?? null}
          submitLabel="Finish setup"
        />
      </div>
    );
  }

  return <WorkerAnalytics session={session} workerProfileId={wp!.id} wp={wp!} />;
}

function WorkerAnalytics({
  session,
  workerProfileId,
  wp,
}: {
  session: SessionData;
  workerProfileId: string;
  wp: NonNullable<ReturnType<typeof useMyWorkerProfile>["data"]>;
}) {
  const { data: bookings = [], isLoading } = useWorkerBookings(workerProfileId);
  const { data: reviews = [] } = useWorkerReviews(workerProfileId);
  const { data: messages = [] } = useMyMessages(session.userId);

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const isToday = (b: (typeof bookings)[number]) =>
      new Date(b.scheduled_at ?? b.created_at).toDateString() === today;

    const completed = bookings.filter((b) => b.status === "completed");
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyEarnings = completed
      .filter((b) => new Date(b.created_at) >= monthStart)
      .reduce((sum, b) => sum + b.price, 0);

    const avgRating = reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : Number(wp.rating ?? 0);

    return {
      total: bookings.length,
      today: bookings.filter(isToday).length,
      completed: completed.length,
      pending: bookings.filter((b) => b.status === "pending" || b.status === "accepted").length,
      monthlyEarnings,
      avgRating,
      unread: messages.filter((m) => m.receiver_id === session.userId && !m.is_read).length,
    };
  }, [bookings, reviews, messages, session.userId, wp.rating]);

  const chartData = useMemo(() => {
    const months: { month: string; earnings: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i, 1);
      const key = d.toLocaleString("en-IN", { month: "short" });
      const earnings = bookings
        .filter((b) => {
          const bd = new Date(b.created_at);
          return (
            b.status === "completed" &&
            bd.getMonth() === d.getMonth() &&
            bd.getFullYear() === d.getFullYear()
          );
        })
        .reduce((s, b) => s + b.price, 0);
      months.push({ month: key, earnings });
    }
    return months;
  }, [bookings]);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <SectionHeader
          title={`Welcome back, ${(session.profile?.full_name || "Pro").split(" ")[0]}`}
          description={`${wp.profession} · ${wp.service_area ?? session.profile?.location ?? "Service area not set"}`}
        />
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/settings">Edit profile</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total bookings" value={stats.total} icon={CalendarCheck} index={0} />
        <StatCard label="Today's bookings" value={stats.today} icon={CalendarDays} index={1} />
        <StatCard
          label="Completed jobs"
          value={stats.completed}
          icon={CheckCircle2}
          tone="accent"
          index={2}
        />
        <StatCard label="Pending jobs" value={stats.pending} icon={Clock} tone="warning" index={3} />
        <StatCard
          label="Monthly earnings"
          value={`₹${stats.monthlyEarnings.toLocaleString("en-IN")}`}
          hint="Completed jobs this month"
          icon={IndianRupee}
          index={4}
        />
        <StatCard
          label="Average rating"
          value={stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
          hint={`${reviews.length} review${reviews.length === 1 ? "" : "s"}`}
          icon={Star}
          tone="warning"
          index={5}
        />
        <StatCard
          label="Unread messages"
          value={stats.unread}
          icon={MessageSquare}
          tone="muted"
          index={6}
        />
        <StatCard
          label="Availability"
          value={wp.is_available ? "Available" : "Paused"}
          hint={wp.working_hours ?? "Hours not set"}
          icon={BadgeCheck}
          tone={wp.is_available ? "accent" : "muted"}
          index={7}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <div className="bg-card rounded-3xl border p-5 lg:col-span-3">
          <h2 className="text-sm font-semibold">Earnings (last 6 months)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -18, right: 6, top: 6 }}>
                <defs>
                  <linearGradient id="earn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <ReTooltip
                  formatter={(v: number) => [`₹${v.toLocaleString("en-IN")}`, "Earnings"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="var(--color-primary)"
                  strokeWidth={2}
                  fill="url(#earn)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card rounded-3xl border p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Recent bookings</h2>
            <Link to="/bookings" className="text-primary text-xs font-semibold hover:underline">
              View all
            </Link>
          </div>
          {isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="text-muted-foreground size-5 animate-spin" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-muted-foreground py-10 text-center text-sm">
              No bookings yet — keep your availability on to get discovered.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {bookings.slice(0, 6).map((b) => (
                <li key={b.id} className="flex items-center gap-3 border-b pb-3 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.customer_name}</p>
                    <p className="text-muted-foreground truncate text-xs">
                      {b.service} ·{" "}
                      {new Date(b.scheduled_at ?? b.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------- customer ------------------------- */

function CustomerDashboard({ name }: { name: string }) {
  const { data: workers = [], isLoading } = useWorkers();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const results = useMemo(() => {
    const base = filterWorkers(workers, q, loc);
    return availableOnly ? base.filter((w) => w.is_available) : base;
  }, [workers, q, loc, availableOnly]);

  return (
    <div className="mx-auto w-full max-w-6xl px-1 py-2">
      <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
        {name ? `Hi ${name.split(" ")[0]},` : "Hi,"} find a professional
      </h1>
      <p className="text-muted-foreground mt-1.5 text-sm">
        Search verified workers by skill, profession or location.
      </p>

      <div className="bg-card shadow-soft mt-6 flex flex-col gap-2 rounded-3xl border p-2 sm:flex-row sm:items-center sm:rounded-full">
        <div className="flex flex-1 items-center gap-3 px-4 py-3">
          <Search className="text-muted-foreground size-4.5 shrink-0" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search professionals"
            placeholder="Electrician, plumber, name or skill"
            className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
          />
        </div>
        <span className="bg-border hidden h-8 w-px sm:block" />
        <div className="flex flex-1 items-center gap-3 px-4 py-3 sm:max-w-56">
          <MapPin className="text-muted-foreground size-4.5 shrink-0" />
          <input
            value={loc}
            onChange={(e) => setLoc(e.target.value)}
            aria-label="Location"
            placeholder="Location"
            className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Switch id="avail" checked={availableOnly} onCheckedChange={setAvailableOnly} />
        <Label htmlFor="avail" className="text-muted-foreground text-sm">
          Available now only
        </Label>
        <span className="text-muted-foreground ml-auto text-sm">
          {isLoading
            ? "Loading…"
            : `${results.length} professional${results.length === 1 ? "" : "s"}`}
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="text-muted-foreground size-5 animate-spin" />
        </div>
      ) : results.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No professionals match your search yet"
            description="Try a different skill or clear the location filter."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((w, i) => (
            <WorkerCard key={w.id} worker={w} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function WorkerCard({ worker, index }: { worker: PublicWorker; index: number }) {
  const initials = worker.full_name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.03 }}
      className="card-lift bg-card flex flex-col rounded-3xl border p-5"
    >
      <div className="flex items-start gap-3.5">
        <div className="bg-primary-soft text-primary flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-sm font-semibold">
          {worker.avatar_url ? (
            <img src={worker.avatar_url} alt={worker.full_name} className="size-full object-cover" />
          ) : (
            initials || "SL"
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-foreground truncate text-sm font-semibold">{worker.full_name}</h3>
            {worker.is_verified && <BadgeCheck className="text-accent size-4 shrink-0" />}
          </div>
          <p className="text-muted-foreground truncate text-xs">{worker.profession}</p>
          <div className="mt-1.5 flex items-center gap-1 text-xs">
            <Star className="fill-warning text-warning size-3.5" />
            <span className="text-foreground font-medium">{worker.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({worker.reviews_count})</span>
          </div>
        </div>
      </div>

      {worker.skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {worker.skills.slice(0, 4).map((s) => (
            <Badge key={s} variant="secondary" className="rounded-full font-normal">
              {s}
            </Badge>
          ))}
        </div>
      )}

      <dl className="text-muted-foreground mt-4 space-y-1.5 text-xs">
        <div className="flex items-center gap-2">
          <Briefcase className="size-3.5 shrink-0" />
          <span>
            {worker.experience_years} yr{worker.experience_years === 1 ? "" : "s"} experience
            {worker.hourly_rate > 0 && ` · ₹${worker.hourly_rate}/hr`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{worker.location ?? "Location not set"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="size-3.5 shrink-0" />
          <span className="truncate">{worker.working_hours ?? "Hours not set"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="size-3.5 shrink-0" />
          <span>{worker.phone ?? "Phone not shared"}</span>
        </div>
      </dl>

      <div className="mt-4 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
            worker.is_available ? "bg-primary-soft text-primary" : "bg-muted text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              worker.is_available ? "bg-primary" : "bg-muted-foreground",
            )}
          />
          {worker.is_available ? "Available now" : "Unavailable"}
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          size="sm"
          className="flex-1 rounded-full"
          disabled={!worker.phone}
          onClick={() => {
            if (worker.phone) window.location.href = `tel:${worker.phone}`;
          }}
        >
          <Phone className="size-3.5" />
          Contact
        </Button>
        <Button size="sm" variant="outline" className="flex-1 rounded-full" asChild>
          <Link to="/messages" search={{ to: worker.user_id }}>
            <MessageSquare className="size-3.5" />
            Chat
          </Link>
        </Button>
      </div>
    </motion.article>
  );
}

export { toast };
