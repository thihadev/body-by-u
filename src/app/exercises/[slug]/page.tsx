"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Dumbbell,
  Lock,
  Play,
} from "lucide-react";
import { Card, LoadingState } from "@/components/ui";
import { AccessBadge } from "@/components/AccessBadge";
import { useExercise } from "@/hooks/use-api";

export default function ExerciseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: exercise, isLoading, isError } = useExercise(slug);

  if (isLoading) {
    return <LoadingState label="Loading exercise…" className="py-32" />;
  }

  if (isError || !exercise) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Dumbbell className="mx-auto mb-4 h-10 w-10 text-zinc-700" />
        <h1 className="text-xl font-bold text-white">Exercise not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This exercise may have been removed or is unavailable.
        </p>
        <button
          onClick={() => router.push("/exercises")}
          className="mt-6 inline-flex items-center gap-2 text-sm text-brand-300 hover:text-brand-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to exercise library
        </button>
      </div>
    );
  }

  const isLocked = exercise.access_type === "premium";
  const muscleGroups = exercise.muscle_groups ?? (
    exercise.primary_muscle_group ? [exercise.primary_muscle_group] : []
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* Breadcrumb */}
      <Link
        href="/exercises"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Exercise library
      </Link>

      {/* Hero */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
        <div
          className="relative flex aspect-video items-center justify-center"
          style={{
            background:
              "radial-gradient(120% 120% at 80% 10%, rgba(110,178,204,0.22), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
          }}
        >
          {exercise.thumbnail_url || exercise.thumbnail ? (
            <img
              src={exercise.thumbnail_url ?? exercise.thumbnail}
              alt={exercise.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <Dumbbell
              className="h-20 w-20 text-white/8"
              strokeWidth={1.2}
            />
          )}
          {isLocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50">
              <Lock className="h-10 w-10 text-zinc-300" />
              <p className="text-sm font-semibold text-zinc-300">
                Premium content — upgrade to unlock
              </p>
            </div>
          )}
          <div className="absolute top-4 left-4">
            <AccessBadge accessType={exercise.access_type ?? "free"} />
          </div>
        </div>
      </div>

      {/* Title + meta */}
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          {exercise.primary_muscle_group && (
            <p className="mb-1 text-xs font-bold tracking-[0.2em] text-brand-400 uppercase">
              {exercise.primary_muscle_group.name}
            </p>
          )}
          <h1 className="text-3xl font-extrabold text-white">
            {exercise.name}
          </h1>
          {exercise.difficulty && (
            <span className="mt-2 inline-block rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
              {exercise.difficulty.name}
            </span>
          )}
        </div>
      </div>

      {/* Muscle groups */}
      {muscleGroups.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {muscleGroups.map((mg) => (
            <span
              key={mg.id}
              className="rounded-full bg-brand-400/10 px-3 py-1 text-xs font-semibold text-brand-300"
            >
              {mg.name}
            </span>
          ))}
        </div>
      )}

      {/* Description */}
      {exercise.description && (
        <Card className="mt-6">
          <p className="mb-1 text-xs font-bold tracking-widest text-zinc-500 uppercase">
            About
          </p>
          <p className="leading-relaxed text-zinc-300">{exercise.description}</p>
        </Card>
      )}

      {/* Instructions */}
      {exercise.instructions && !isLocked && (
        <Card className="mt-4">
          <p className="mb-3 text-xs font-bold tracking-widest text-zinc-500 uppercase">
            Instructions
          </p>
          <ol className="space-y-2 text-sm text-zinc-300">
            {exercise.instructions
              .split("\n")
              .filter(Boolean)
              .map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-400/15 text-[10px] font-bold text-brand-300">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed">{step.replace(/^\d+\.\s*/, "")}</span>
                </li>
              ))}
          </ol>
        </Card>
      )}

      {/* Variants */}
      {exercise.variants && exercise.variants.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold text-white">Variants</h2>
          <div className="space-y-3">
            {exercise.variants.map((v) => (
              <Card key={v.id} className="flex items-center gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-400/10">
                  <Dumbbell className="h-4 w-4 text-brand-400" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white">{v.name}</p>
                  {v.description && (
                    <p className="mt-0.5 text-sm text-zinc-400">{v.description}</p>
                  )}
                </div>
                {v.video_id && !isLocked && (
                  <Link
                    href={`/watch/${v.video_id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-300 hover:text-brand-200"
                  >
                    <Play className="h-3.5 w-3.5" /> Watch
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {exercise.videos && exercise.videos.length > 0 && !isLocked && (
        <div className="mt-6">
          <h2 className="mb-3 text-lg font-bold text-white">Demo Videos</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {exercise.videos.map((v) => (
              <Link
                key={v.id}
                href={`/watch/${v.id}`}
                className="group flex items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 p-3 transition-all hover:border-brand-400/40"
              >
                {v.thumbnail_url ? (
                  <img
                    src={v.thumbnail_url}
                    alt={v.title}
                    className="h-14 w-24 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-24 items-center justify-center rounded-lg bg-black/40">
                    <Play className="h-6 w-6 text-zinc-500" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold text-white group-hover:text-brand-300">
                    {v.title}
                  </p>
                  {v.duration_seconds && (
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {Math.floor(v.duration_seconds / 60)}m{" "}
                      {v.duration_seconds % 60}s
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Locked CTA */}
      {isLocked && (
        <Card className="mt-6 text-center">
          <Lock className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
          <p className="font-bold text-white">Premium exercise</p>
          <p className="mt-1 text-sm text-zinc-400">
            Upgrade your membership to unlock full instructions and videos.
          </p>
          <Link
            href="/membership"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-brand-400 px-6 text-sm font-bold text-zinc-950 hover:brightness-110"
          >
            View membership plans
          </Link>
        </Card>
      )}
    </div>
  );
}
