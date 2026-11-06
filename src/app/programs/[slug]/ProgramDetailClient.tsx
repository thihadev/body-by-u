"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronRight, Lock, Play } from "lucide-react";
import { useMemo } from "react";
import { AccessBadge } from "@/components/AccessBadge";
import { Button, Card } from "@/components/ui";
import { Cover } from "@/components/cards";
import {
  useActiveSubscription,
  useStartProgram,
  useProgram,
} from "@/hooks/use-api";
import { useAuthStore } from "@/stores/auth-store";
import { thumbOf, titleOf } from "@/lib/utils";
import { MEMBERSHIP_ENABLED } from "@/lib/config";
import { useCompletedWorkoutDayIds } from "@/lib/workout-progress";
import type { Program } from "@/lib/types";

export default function ProgramDetailClient({
  slug,
  initialProgram,
}: {
  slug: string;
  initialProgram?: Program;
}) {
  const router = useRouter();
  const { data: program, isLoading } = useProgram(slug, initialProgram);
  const { user } = useAuthStore();
  const { activeSubscription } = useActiveSubscription();
  const start = useStartProgram();
  const dayIds = useMemo(
    () => program?.days?.map((day) => day.id) ?? [],
    [program?.days],
  );
  const completedDayIds = useCompletedWorkoutDayIds(
    user?.id ?? null,
    program?.id ?? null,
    dayIds,
  );

  if (isLoading || !program) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <p className="text-sm text-zinc-500">Loading program…</p>
      </div>
    );
  }

  const title = titleOf(program);
  const unlocked = program.access_type === "free" || !!activeSubscription;

  const handleStart = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!unlocked) {
      router.push("/membership");
      return;
    }
    const targetDayId = program.days?.[0]?.id;
    if (!targetDayId) return;

    try {
      await start.mutateAsync(program.id);
    } catch {
      return;
    }

    router.push(`/programs/${program.slug}/days/${targetDayId}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link href="/programs" className="text-sm text-zinc-500 hover:text-brand-300">
        ← All programs
      </Link>

      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
        <Cover
          id={program.id}
          image={thumbOf(program)}
          title={title}
          badge={<AccessBadge accessType={program.access_type} locked={!unlocked} />}
          foot={
            program.duration_weeks ? (
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 backdrop-blur">
                {program.duration_weeks}-week plan
              </span>
            ) : undefined
          }
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {program.trainer && (
          <span className="text-sm text-zinc-400">
            by {program.trainer.name}
          </span>
        )}
      </div>
      <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 text-zinc-400">{program.description}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {unlocked ? (
          <Button onClick={handleStart} disabled={start.isPending || !program.days?.length}>
            <Play className="h-4 w-4" />
            {start.isPending ? "Starting…" : "Start program"}
          </Button>
        ) : MEMBERSHIP_ENABLED ? (
          <Button onClick={handleStart}>
            <Lock className="h-4 w-4" /> Unlock with membership
          </Button>
        ) : null}
        {unlocked
          ? null
          : MEMBERSHIP_ENABLED && (
              <span className="text-xs text-zinc-500">
                Included with a premium membership — KB Pay / Wave Pay,
                screenshot upload.
              </span>
            )}
        {!unlocked && !MEMBERSHIP_ENABLED && (
          <span className="rounded-full bg-brand-400/10 px-4 py-1.5 text-xs font-semibold text-brand-300">
            Premium program — membership coming soon
          </span>
        )}
      </div>

      <h2 className="mt-10 mb-4 text-xl font-bold text-white">Training days</h2>
      <div className="space-y-3">
        {(program.days ?? []).map((day, index) => {
          const dayNo = day.day_number ?? index + 1;
          const count = day.exercises_count ?? day.exercises?.length ?? 0;
          const completed = completedDayIds.has(day.id);
          return (
            <Card
              key={day.id}
              className={`flex items-center gap-4 ${completed ? "border-brand-400/50 bg-brand-400/5" : ""}`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                  completed
                    ? "bg-brand-400 text-zinc-950"
                    : day.is_rest_day
                    ? "bg-sky-400/15 text-sky-300"
                    : "bg-brand-400/15 text-brand-300"
                }`}
              >
                {completed ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  String(dayNo).padStart(2, "0")
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-bold text-white">
                  {day.title || `Day ${dayNo}`}
                  {completed && (
                    <span className="shrink-0 rounded-full bg-brand-400/15 px-2 py-0.5 text-[10px] font-bold text-brand-300">
                      Completed
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-zinc-500">
                  {day.is_rest_day
                    ? "Recovery day"
                    : count > 0
                      ? `${count} exercise${count === 1 ? "" : "s"}`
                      : (day.description ?? "Workout day")}
                </p>
              </div>
              {unlocked ? (
                <Link href={`/programs/${program.slug}/days/${day.id}`}>
                  <Button size="sm" variant="outline">
                    {day.is_rest_day ? "View" : "Open"}{" "}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Lock className="h-5 w-5 shrink-0 text-zinc-600" />
              )}
            </Card>
          );
        })}
        {(!program.days || program.days.length === 0) && (
          <p className="text-sm text-zinc-500">
            Day breakdown will appear here once published.
          </p>
        )}
      </div>
    </div>
  );
}
