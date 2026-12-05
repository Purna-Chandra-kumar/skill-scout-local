import { Loader2, MapPin, Wifi, WifiOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWorkerPresence } from "@/lib/hyperlocal";

export function WorkerLocationControl({
  workerProfileId,
  isAvailable,
}: {
  workerProfileId: string;
  isAvailable: boolean;
}) {
  const { isOnline, isStarting, isStale, error, goOnline, goOffline } =
    useWorkerPresence(workerProfileId);

  return (
    <section className="bg-card mt-6 rounded-2xl border p-4" aria-label="Worker location status">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="bg-primary-soft text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <MapPin className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">Location & availability</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Customers see your distance, not your exact GPS coordinates.
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium" aria-live="polite">
              {isOnline ? (
                <>
                  <Wifi className="text-primary size-3.5" />
                  {isAvailable ? "Online · Available" : "Online · Unavailable"}
                </>
              ) : (
                <>
                  <WifiOff className="text-muted-foreground size-3.5" />
                  {isStale ? "Offline · Last location expired" : "Offline"}
                </>
              )}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant={isOnline ? "outline" : "default"}
          onClick={() => (isOnline ? void goOffline() : goOnline())}
          disabled={isStarting}
        >
          {isStarting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isOnline ? (
            <WifiOff className="size-4" />
          ) : (
            <LocateFixedIcon />
          )}
          {isStarting ? "Getting location…" : isOnline ? "Go offline" : "Enable location · Go online"}
        </Button>
      </div>
      {error && (
        <p className="text-destructive mt-3 text-sm" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

function LocateFixedIcon() {
  return <MapPin className="size-4" />;
}