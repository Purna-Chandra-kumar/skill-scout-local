import { createFileRoute } from "@tanstack/react-router";
import { Loader2, MapPin, Search } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { WorkerCard } from "@/components/customer/worker-card";
import { CustomerLocationControl } from "@/components/location/customer-location-control";
import { EmptyState, SectionHeader } from "@/components/dashboard/stat-card";
import { RequireRole } from "@/components/layout/require-role";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useCustomerBookings } from "@/lib/customer-data";
import {
  RADIUS_OPTIONS_KM,
  SERVICE_CATEGORIES,
  useCustomerLocation,
  useNearbyWorkers,
  type SearchRadiusKm,
} from "@/lib/hyperlocal";
import { rankWorkers } from "@/lib/ml";
import { useSession } from "@/lib/session";
import { filterWorkers, useWorkers } from "@/lib/workers";
import { cn } from "@/lib/utils";

import { readPendingSearch, savePendingSearch } from "@/lib/pending-search";

export const Route = createFileRoute("/_authenticated/find-workers")({
  head: () => ({
    meta: [
      { title: "Find Workers — SkillLink AI" },
      {
        name: "description",
        content:
          "Browse verified electricians, plumbers, carpenters and more near you, then book instantly.",
      },
      { property: "og:title", content: "Find Workers — SkillLink AI" },
      {
        property: "og:description",
        content: "Browse verified local professionals and book them in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <FindWorkersPage />
    </RequireRole>
  ),
});

const SORTS = ["distance", "ai", "rating", "price", "experience"] as const;

const SORT_LABELS: Record<(typeof SORTS)[number], string> = {
  distance: "Nearest",
  ai: "AI best match",
  rating: "Top rated",
  price: "Lowest price",
  experience: "Most experienced",
};

function FindWorkersPage() {
  const { data: session } = useSession();
  const {
    location,
    isReady: isLocationReady,
    isLocating,
    error: locationError,
    refreshLocation,
    setManualLocation,
  } = useCustomerLocation();
  const [q, setQ] = useState(() => readPendingSearch()?.q ?? "");
  const [loc, setLoc] = useState(() => readPendingSearch()?.loc ?? "");
  // The carried-over search applies once.
  useEffect(() => savePendingSearch({}), []);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("distance");
  const [category, setCategory] = useState("");
  const [radius, setRadius] = useState<SearchRadiusKm>(5);
  const directoryQuery = useWorkers(isLocationReady && !location);
  const {
    data: nearbyWorkers = [],
    isLoading: nearbyLoading,
    isError: nearbyError,
    error: nearbyErrorValue,
  } = useNearbyWorkers(location, category, radius, Boolean(location));
  const workers = directoryQuery.data ?? [];
  const isLoading = location ? nearbyLoading : !isLocationReady || directoryQuery.isLoading;
  const isError = location ? nearbyError : directoryQuery.isError;
  const pageError = location ? nearbyErrorValue : directoryQuery.error;
  const { data: bookings = [] } = useCustomerBookings(session?.userId);

  const results = useMemo(() => {
    let base = location ? filterWorkers(nearbyWorkers, q, "") : filterWorkers(workers, q, loc);
    if (!location && availableOnly) base = base.filter((w) => w.is_available);
    const prices = bookings.map((b) => Number(b.price) || 0).filter((p) => p > 0);
    const ranked = rankWorkers(base, {
      query: q,
      location: location ? session?.profile?.location : loc || session?.profile?.location,
      history: bookings.map((b) => b.service ?? "").filter(Boolean),
      budget: prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : undefined,
    });
    if (sort === "distance" && location) {
      return [...ranked].sort(
        (a, b) =>
          (a.distance_meters ?? Number.POSITIVE_INFINITY) -
          (b.distance_meters ?? Number.POSITIVE_INFINITY),
      );
    }
    if (sort === "ai" || sort === "distance") return ranked;
    return [...ranked].sort((a, b) =>
      sort === "price"
        ? a.hourly_rate - b.hourly_rate
        : sort === "experience"
          ? b.experience_years - a.experience_years
          : b.rating - a.rating,
    );
  }, [
    workers,
    nearbyWorkers,
    location,
    q,
    loc,
    availableOnly,
    sort,
    bookings,
    session?.profile?.location,
  ]);

  const nextRadius = RADIUS_OPTIONS_KM.find((option) => option > radius);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <SectionHeader
        title="Find workers"
        description={
          location
            ? "Nearby professionals who are online and available — compare distance, skills and ratings."
            : "Browse professionals or select a location to find workers nearby."
        }
      />

      <div className="mb-4">
        <CustomerLocationControl
          location={location}
          isReady={isLocationReady}
          isLocating={isLocating}
          error={locationError}
          onRefresh={refreshLocation}
          onSetManual={setManualLocation}
        />
      </div>

      <div className="bg-card shadow-soft flex flex-col gap-2 rounded-3xl border p-2 sm:flex-row sm:items-center sm:rounded-full">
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
        {!location && (
          <>
            <span className="bg-border hidden h-8 w-px sm:block" />
            <div className="flex flex-1 items-center gap-3 px-4 py-3 sm:max-w-56">
              <MapPin className="text-muted-foreground size-4.5 shrink-0" />
              <input
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
                aria-label="Location area filter"
                placeholder="Area"
                className="text-foreground placeholder:text-muted-foreground w-full bg-transparent text-sm outline-none"
              />
            </div>
          </>
        )}
      </div>

      {location && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2" aria-label="Service category">
            <Button
              size="sm"
              variant={category === "" ? "default" : "outline"}
              className="rounded-full"
              aria-pressed={category === ""}
              onClick={() => setCategory("")}
            >
              All services
            </Button>
            {SERVICE_CATEGORIES.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={category === item ? "default" : "outline"}
                className="rounded-full"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" aria-label="Search radius">
            <span className="text-muted-foreground mr-1 text-xs">Distance</span>
            {RADIUS_OPTIONS_KM.map((option) => (
              <Button
                key={option}
                size="sm"
                variant={radius === option ? "secondary" : "outline"}
                aria-pressed={radius === option}
                onClick={() => setRadius(option)}
              >
                {option} km
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {location ? (
          <span className="text-muted-foreground text-sm">Online and available only</span>
        ) : (
          <>
            <Switch id="avail" checked={availableOnly} onCheckedChange={setAvailableOnly} />
            <Label htmlFor="avail" className="text-muted-foreground text-sm">
              Available now only
            </Label>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                sort === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {SORT_LABELS[s]}
            </button>
          ))}
        </div>
        <span className="text-muted-foreground ml-auto text-sm">
          {isLoading
            ? "Loading…"
            : `${results.length} professional${results.length === 1 ? "" : "s"}`}
        </span>
      </div>

      {isError ? (
        <p className="text-destructive mt-6 rounded-xl border px-4 py-5 text-sm" role="alert">
          Could not load workers:{" "}
          {pageError instanceof Error ? pageError.message : "Please try again."}
        </p>
      ) : isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="text-muted-foreground size-5 animate-spin" />
        </div>
      ) : results.length === 0 ? (
        <div className="mt-8">
          {location ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-5">
              <p className="text-muted-foreground text-sm">
                No online, available workers match within {radius} km.{" "}
                {nextRadius ? `Try ${nextRadius} km.` : "This is the widest radius."}
              </p>
              {nextRadius && (
                <Button size="sm" variant="outline" onClick={() => setRadius(nextRadius)}>
                  Expand to {nextRadius} km
                </Button>
              )}
            </div>
          ) : (
            <EmptyState
              title="No professionals match your search yet"
              description="Try a different skill or clear the location filter."
            />
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((w, i) => (
            <WorkerCard
              key={w.id}
              worker={w}
              session={session}
              index={i}
              distanceMeters={location ? w.distance_meters : undefined}
              matchScore={w.matchScore}
              reasons={w.reasons}
              tier={w.aiScore.tier}
            />
          ))}
        </div>
      )}
    </div>
  );
}
