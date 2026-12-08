import { createContext, useContext, type ReactNode } from "react";

import { useWorkerPresence } from "@/lib/hyperlocal";

type WorkerPresence = ReturnType<typeof useWorkerPresence>;

const WorkerPresenceContext = createContext<WorkerPresence | null>(null);

export function WorkerPresenceProvider({
  workerProfileId,
  children,
}: {
  workerProfileId?: string;
  children: ReactNode;
}) {
  const presence = useWorkerPresence(workerProfileId);
  return <WorkerPresenceContext.Provider value={presence}>{children}</WorkerPresenceContext.Provider>;
}

export function useWorkerPresenceContext() {
  const presence = useContext(WorkerPresenceContext);
  if (!presence) throw new Error("Worker presence must be used inside WorkerPresenceProvider.");
  return presence;
}