"use client";

import { useState } from "react";
import Link from "next/link";
import { Dumbbell, Lock, Search } from "lucide-react";
import { Input, LoadingState, SectionTitle } from "@/components/ui";
import { AccessBadge } from "@/components/AccessBadge";
import { useExercises } from "@/hooks/use-api";
import { cn } from "@/lib/utils";
import type { Exercise } from "@/lib/types";

const MUSCLE_FILTERS = [
  { value: "", label: "All" },
  { value: "chest", label: "Chest" },
  { value: "back", label: "Back" },
  { value: "shoulders", label: "Shoulders" },
  { value: "biceps", label: "Biceps" },
  { value: "triceps", label: "Triceps" },
  { value: "legs", label: "Legs" },
  { value: "core", label: "Core" },
];

function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const isLocked = exercise.access_type === "premium";

  return (
    <Link
      href={`/exercises/${exercise.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 transition-all hover:-translate-y-0.5 hover:border-brand-400/40 hover:shadow-[0_12px_40px_-12px_rgba(47,106,135,0.25)]"
    >
      {/* Cover / thumbnail */}
      <div
        className="relative flex aspect-video items-center justify-center overflow-hidden"
        style={{
          background:
            "radial-gradient(120% 120% at 80% 10%, rgba(110,178,204,0.22), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
        }}
      >
        {exercise.thumbnail_url || exercise.thumbnail ? (
          <img
            src={exercise.thumbnail_url ?? exercise.thumbnail}
            alt={exercise.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Dumbbell
            className="h-14 w-14 text-white/10"
            strokeWidth={1.2}
          />
        )}
        {/* access badge */}
        <div className="absolute top-3 left-3">
          <AccessBadge accessType={exercise.access_type ?? "free"} />
        </div>
        {isLocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Lock className="h-8 w-8 text-zinc-300" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-bold text-white group-hover:text-brand-300">
          {exercise.name}
        </h3>
        {exercise.primary_muscle_group && (
          <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-brand-400">
            {exercise.primary_muscle_group.name}
          </p>
        )}
        {exercise.description && (
          <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-zinc-400">
            {exercise.description}
          </p>
        )}
        {exercise.difficulty && (
          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-[13px]">
            <span className="text-zinc-500">{exercise.difficulty.name}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [muscle, setMuscle] = useState("");

  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (muscle) params.muscle_group = muscle;

  const { data, isLoading } = useExercises(
    Object.keys(params).length ? params : undefined,
  );

  // Client-side filter for mock data
  const exercises = (data ?? []).filter((ex) => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    const matchMuscle =
      !muscle ||
      ex.primary_muscle_group?.slug === muscle ||
      ex.primary_muscle_group?.name.toLowerCase() === muscle.toLowerCase();
    return matchSearch && matchMuscle;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionTitle
        eyebrow="Exercises"
        title="Exercise library"
        sub="Browse all exercises, see technique cues, and watch demo videos."
      />

      {/* Filters row */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search exercises…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Muscle group tabs */}
        <div className="flex flex-wrap gap-2">
          {MUSCLE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setMuscle(f.value)}
              className={cn(
                "cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-colors",
                muscle === f.value
                  ? "bg-brand-400 text-zinc-950"
                  : "border border-white/10 text-zinc-400 hover:text-white",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <LoadingState label="Loading exercises…" />
      ) : exercises.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 px-6 py-16 text-center">
          <Dumbbell className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="text-sm text-zinc-400">No exercises found.</p>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="mt-3 text-sm text-brand-300 underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((ex) => (
            <ExerciseCard key={ex.id} exercise={ex} />
          ))}
        </div>
      )}
    </div>
  );
}
