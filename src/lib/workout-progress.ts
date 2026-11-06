import { useCallback, useMemo, useSyncExternalStore } from "react";

const workoutProgressEvent = "bbu-workout-progress-changed";

function completedWorkoutDayKey(
  userId: number,
  programId: number,
  dayId: number,
): string {
  return `bbu:completed-workout:${userId}:${programId}:${dayId}`;
}

export function isWorkoutDayComplete(
  userId: number,
  programId: number,
  dayId: number,
): boolean {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      completedWorkoutDayKey(userId, programId, dayId),
    ) === "1"
  );
}

export function subscribeWorkoutProgress(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(workoutProgressEvent, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(workoutProgressEvent, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function useWorkoutDayCompletion(
  userId: number | null,
  programId: number | null,
  dayId: number,
): boolean {
  const getSnapshot = useCallback(
    () =>
      !!(
        userId &&
        programId &&
        isWorkoutDayComplete(userId, programId, dayId)
      ),
    [dayId, programId, userId],
  );
  const getServerSnapshot = useCallback(() => false, []);
  return useSyncExternalStore(
    subscribeWorkoutProgress,
    getSnapshot,
    getServerSnapshot,
  );
}

export function useCompletedWorkoutDayIds(
  userId: number | null,
  programId: number | null,
  dayIds: number[],
): Set<number> {
  const getSnapshot = useCallback(
    () =>
      userId && programId
        ? dayIds
            .filter((dayId) =>
              isWorkoutDayComplete(userId, programId, dayId),
            )
            .join(",")
        : "",
    [dayIds, programId, userId],
  );
  const getServerSnapshot = useCallback(() => "", []);
  const snapshot = useSyncExternalStore(
    subscribeWorkoutProgress,
    getSnapshot,
    getServerSnapshot,
  );
  return useMemo(
    () => new Set(snapshot ? snapshot.split(",").map(Number) : []),
    [snapshot],
  );
}

export function markWorkoutDayComplete(
  userId: number,
  programId: number,
  dayId: number,
): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    completedWorkoutDayKey(userId, programId, dayId),
    "1",
  );
  window.dispatchEvent(new Event(workoutProgressEvent));
}
