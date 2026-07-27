import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Briefcase,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "@/components/ui/floating-input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { filterWorkers, useWorkers, type PublicWorker } from "@/lib/workers";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — SkillLink AI" },
      {
        name: "description",
        content:
          "Browse verified local professionals or manage your worker profile, skills and availability on SkillLink AI.",
      },
      { property: "og:title", content: "Dashboard — SkillLink AI" },
      { property: "og:description", content: "Your SkillLink AI dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function useSession() {
  return useQuery({
    queryKey: ["session-user"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return null;
      const [{ data: role }, { data: profile }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      ]);
      return {
        user,
        role: (role?.role ?? "customer") as "customer" | "worker",
        profile,
      };
    },
  });
}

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
    <WorkerDashboard userId={session.user.id} profile={session.profile} />
  ) : (
    <CustomerDashboard name={session.profile?.full_name ?? ""} />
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
          {isLoading ? "Loading…" : `${results.length} professional${results.length === 1 ? "" : "s"}`}
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="text-muted-foreground size-5 animate-spin" />
        </div>
      ) : results.length === 0 ? (
        <div className="text-muted-foreground bg-card mt-8 rounded-3xl border p-12 text-center text-sm">
          No professionals match your search yet.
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
            worker.is_available
              ? "bg-primary-soft text-primary"
              : "bg-muted text-muted-foreground",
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
        <Button
          size="sm"
          variant="outline"
          className="flex-1 rounded-full"
          onClick={() => toast.info("Chat is coming soon — use Contact for now.")}
        >
          <MessageSquare className="size-3.5" />
          Chat
        </Button>
      </div>
    </motion.article>
  );
}

/* ------------------------- worker ------------------------- */

type ProfileRow = {
  full_name?: string | null;
  phone?: string | null;
  location?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
} | null;

function WorkerDashboard({ userId, profile }: { userId: string; profile: ProfileRow }) {
  const qc = useQueryClient();

  const { data: wp, isLoading } = useQuery({
    queryKey: ["my-worker-profile", userId],
    queryFn: async () => {
      const { data } = await supabase
        .from("worker_profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();
      return data;
    },
  });

  const [form, setForm] = useState<null | {
    full_name: string;
    phone: string;
    location: string;
    avatar_url: string;
    profession: string;
    skills: string;
    experience_years: string;
    hourly_rate: string;
    working_hours: string;
    bio: string;
    is_available: boolean;
  }>(null);

  const state =
    form ??
    ({
      full_name: profile?.full_name ?? "",
      phone: profile?.phone ?? "",
      location: profile?.location ?? "",
      avatar_url: profile?.avatar_url ?? "",
      profession: (wp?.profession || wp?.headline || "") as string,
      skills: ((wp?.skills as string[] | null) ?? []).join(", "),
      experience_years: String(wp?.experience_years ?? ""),
      hourly_rate: String(wp?.hourly_rate ?? ""),
      working_hours: wp?.working_hours ?? "",
      bio: profile?.bio ?? "",
      is_available: wp?.is_available ?? true,
    } as const);

  const set = (patch: Partial<typeof state>) => setForm({ ...state, ...patch });

  const save = useMutation({
    mutationFn: async () => {
      const skills = state.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      const { error: pErr } = await supabase
        .from("profiles")
        .update({
          full_name: state.full_name.trim(),
          phone: state.phone.trim() || null,
          location: state.location.trim() || null,
          avatar_url: state.avatar_url || null,
          bio: state.bio.trim() || null,
        })
        .eq("id", userId);
      if (pErr) throw pErr;

      const payload = {
        user_id: userId,
        profession: state.profession.trim(),
        headline: state.profession.trim(),
        skills,
        experience_years: Number(state.experience_years) || 0,
        hourly_rate: Number(state.hourly_rate) || 0,
        working_hours: state.working_hours.trim() || null,
        service_area: state.location.trim() || null,
        is_available: state.is_available,
      };

      const { error: wErr } = wp
        ? await supabase.from("worker_profiles").update(payload).eq("id", wp.id)
        : await supabase.from("worker_profiles").insert(payload);
      if (wErr) throw wErr;
    },
    onSuccess: () => {
      toast.success("Profile saved — customers can see it now.");
      qc.invalidateQueries({ queryKey: ["my-worker-profile", userId] });
      qc.invalidateQueries({ queryKey: ["workers"] });
      qc.invalidateQueries({ queryKey: ["session-user"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filled = [
    state.full_name,
    state.phone,
    state.location,
    state.avatar_url,
    state.profession,
    state.skills,
    state.working_hours,
  ].filter((v) => String(v).trim().length > 0).length;
  const completion = Math.round((filled / 7) * 100);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-1 py-2">
      <h1 className="text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
        Your professional profile
      </h1>
      <p className="text-muted-foreground mt-1.5 text-sm">
        Everything you save here is what customers see when they search.
      </p>

      <div className="bg-card mt-6 rounded-3xl border p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Profile completion</span>
          <span className="text-muted-foreground">{completion}%</span>
        </div>
        <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
          <motion.div
            className="bg-primary h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${completion}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <div className="bg-card flex items-center gap-4 rounded-3xl border p-5">
          <div className="bg-primary-soft text-primary flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-xs">
            {state.avatar_url ? (
              <img src={state.avatar_url} alt="" className="size-full object-cover" />
            ) : (
              "Photo"
            )}
          </div>
          <div className="min-w-0 flex-1">
            <Label htmlFor="avatar" className="text-sm">
              Profile photo
            </Label>
            <input
              id="avatar"
              type="file"
              accept="image/*"
              className="text-muted-foreground mt-1.5 block w-full text-xs"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 400 * 1024) {
                  toast.error("Image must be smaller than 400KB");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => set({ avatar_url: String(reader.result) });
                reader.readAsDataURL(file);
              }}
            />
          </div>
        </div>

        <FloatingInput
          label="Full name"
          value={state.full_name}
          onChange={(e) => set({ full_name: e.target.value })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FloatingInput
            label="Phone"
            value={state.phone}
            onChange={(e) => set({ phone: e.target.value })}
          />
          <FloatingInput
            label="Location / service area"
            value={state.location}
            onChange={(e) => set({ location: e.target.value })}
          />
        </div>
        <FloatingInput
          label="Profession (e.g. Electrician)"
          value={state.profession}
          onChange={(e) => set({ profession: e.target.value })}
        />
        <FloatingInput
          label="Skills (comma separated)"
          value={state.skills}
          onChange={(e) => set({ skills: e.target.value })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FloatingInput
            label="Years of experience"
            type="number"
            min={0}
            max={70}
            value={state.experience_years}
            onChange={(e) => set({ experience_years: e.target.value })}
          />
          <FloatingInput
            label="Hourly rate (₹)"
            type="number"
            min={0}
            value={state.hourly_rate}
            onChange={(e) => set({ hourly_rate: e.target.value })}
          />
        </div>
        <FloatingInput
          label="Working hours (e.g. Mon–Sat, 9am–7pm)"
          value={state.working_hours}
          onChange={(e) => set({ working_hours: e.target.value })}
        />

        <div className="space-y-1.5">
          <Label htmlFor="bio">About your work</Label>
          <Textarea
            id="bio"
            rows={4}
            className="rounded-2xl"
            value={state.bio}
            onChange={(e) => set({ bio: e.target.value })}
          />
        </div>

        <div className="bg-card flex items-center justify-between rounded-3xl border p-5">
          <div>
            <p className="text-sm font-medium">Available for new jobs</p>
            <p className="text-muted-foreground text-xs">
              Turn off when you are fully booked — customers see this instantly.
            </p>
          </div>
          <Switch
            checked={state.is_available}
            onCheckedChange={(v) => set({ is_available: v })}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full rounded-2xl"
          disabled={save.isPending}
        >
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          Save profile
        </Button>
      </form>
    </div>
  );
}
