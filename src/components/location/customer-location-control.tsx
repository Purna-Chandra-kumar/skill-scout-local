import { useState, type FormEvent } from "react";
import { Loader2, LocateFixed, MapPin, PencilLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CustomerLocation } from "@/lib/hyperlocal";
import { isValidCoordinates } from "@/lib/hyperlocal-utils";

export function CustomerLocationControl({
  location,
  isReady,
  isLocating,
  error,
  onRefresh,
  onSetManual,
}: {
  location: CustomerLocation | null;
  isReady: boolean;
  isLocating: boolean;
  error: string | null;
  onRefresh: () => void;
  onSetManual: (latitude: number, longitude: number) => void;
}) {
  const [manualOpen, setManualOpen] = useState(false);
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  function openManualEntry() {
    setLatitude(location ? String(location.latitude) : "");
    setLongitude(location ? String(location.longitude) : "");
    setManualError(null);
    setManualOpen((open) => !open);
  }

  function saveManualLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = { latitude: Number(latitude), longitude: Number(longitude) };
    if (!latitude.trim() || !longitude.trim() || !isValidCoordinates(next)) {
      setManualError("Enter a valid latitude and longitude.");
      return;
    }
    onSetManual(next.latitude, next.longitude);
    setManualError(null);
    setManualOpen(false);
  }

  return (
    <section className="bg-card rounded-2xl border p-4" aria-label="Customer location">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="bg-primary-soft text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
            <MapPin className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Your search location</p>
            <p className="text-muted-foreground truncate text-xs" aria-live="polite">
              {!isReady ? "Loading saved location…" : location?.label ?? "Location not selected"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={openManualEntry}>
            <PencilLine className="size-4" />
            Enter coordinates
          </Button>
          <Button type="button" size="sm" onClick={onRefresh} disabled={isLocating}>
            {isLocating ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
            {location ? "Refresh location" : "Use current location"}
          </Button>
        </div>
      </div>

      {(error || manualError) && (
        <p className="text-destructive mt-3 text-sm" role="alert">
          {manualError ?? error}
        </p>
      )}

      {manualOpen && (
        <form className="mt-4 border-t pt-4" onSubmit={saveManualLocation}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="customer-latitude">Latitude</Label>
              <Input
                id="customer-latitude"
                type="number"
                step="any"
                value={latitude}
                onChange={(event) => setLatitude(event.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="customer-longitude">Longitude</Label>
              <Input
                id="customer-longitude"
                type="number"
                step="any"
                value={longitude}
                onChange={(event) => setLongitude(event.target.value)}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => setManualOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Set location
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}