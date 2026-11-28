"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Dumbbell,
  Lock,
  Play,
  VideoOff,
} from "lucide-react";
import ReactPlayer from "react-player";
import { Card, LoadingState } from "@/components/ui";
import { AccessBadge } from "@/components/AccessBadge";
import { useExercise, useVideoPlayback } from "@/hooks/use-api";
import { api } from "@/lib/api";
import { formatDuration, resolvePlaybackUrl, thumbOf } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function ExerciseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data: exercise, isLoading, isError } = useExercise(slug);
  const playback = useVideoPlayback(exercise?.id ?? null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [heroThumbFailed, setHeroThumbFailed] = useState(false);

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

  const isLocked =
    exercise.access_type === "premium" && !playback.data?.has_access;
  const muscleGroups = exercise.muscle_groups ?? (
    exercise.primary_muscle_group ? [exercise.primary_muscle_group] : []
  );

  const heroThumb = thumbOf(exercise);

  // Prefer signed/authorized playback_url when logged in; fall back to public
  // video_url on free exercises (e.g. YouTube URLs or direct Bunny/Vimeo URLs).
  const rawPlayerUrl = isLocked
    ? null
    : (resolvePlaybackUrl(playback.data ?? undefined) ??
      resolvePlaybackUrl({
        provider: exercise.video_provider,
        provider_video_id: exercise.video_url,
      }));

  // Treat seeded placeholder IDs (e.g. "demo-push-up") as unavailable so we
  // don't hit Bunny CDN with an invalid libraryId and get a 400 error.
  const isPlaceholderVideo =
    !!rawPlayerUrl &&
    /iframe\.mediadelivery\.net\/embed\/demo-/i.test(rawPlayerUrl);

  const playerUrl = isPlaceholderVideo ? null : rawPlayerUrl;
  const videoError = !!playerUrl && failedUrl === playerUrl;
  const isIframeEmbed =
    !!playerUrl &&
    /iframe\.mediadelivery\.net\/embed\//.test(playerUrl) &&
    !playerUrl.endsWith(".m3u8");

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* Breadcrumb */}
      <Link
        href="/exercises"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Exercise library
      </Link>

      {/* Hero / Video Player */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black">
        {!isLocked && user && playback.isLoading && !playerUrl && !isPlaceholderVideo ? (
          <div className="flex aspect-video items-center justify-center text-sm text-zinc-500">
            Loading video…
          </div>
        ) : playerUrl && !videoError ? (
          <div className="aspect-video">
            {isIframeEmbed ? (
              <iframe
                src={playerUrl}
                title={exercise.name}
                className="h-full w-full border-0"
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                onError={() => setFailedUrl(playerUrl)}
              />
            ) : (
              <ReactPlayer
                key={playerUrl}
                src={playerUrl}
                controls
                width="100%"
                height="100%"
                onStart={() => {
                  if (user && exercise.id) {
                    api.post(`/videos/${exercise.id}/view`).catch(() => {});
                  }
                }}
                onError={() => setFailedUrl(playerUrl)}
              />
            )}
          </div>
        ) : (
          <div
            className="relative flex aspect-video items-center justify-center"
            style={{
              background:
                "radial-gradient(120% 120% at 80% 10%, rgba(110,178,204,0.22), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
            }}
          >
            {heroThumb && !heroThumbFailed ? (
              <img
                src={heroThumb}
                alt={exercise.name}
                onError={() => setHeroThumbFailed(true)}
                className="absolute inset-0 h-full w-full object-cover opacity-40"
              />
            ) : (
              <Dumbbell
                className="pointer-events-none absolute -right-6 -bottom-8 h-48 w-48 text-white/[0.05]"
                strokeWidth={1.2}
              />
            )}
            {isLocked ? (
              <div className="relative z-10 flex flex-col items-center justify-center gap-2 px-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/50">
                  <Lock className="h-6 w-6 text-zinc-300" />
                </span>
                <p className="text-sm font-semibold text-zinc-200">
                  Premium content — upgrade to unlock
                </p>
              </div>
            ) : (
              <div className="relative z-10 flex flex-col items-center justify-center gap-2 px-6 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10">
                  {videoError ? (
                    <AlertCircle className="h-6 w-6 text-amber-300" />
                  ) : (
                    <VideoOff className="h-6 w-6 text-amber-300" />
                  )}
                </span>
                <p className="text-sm font-semibold text-zinc-200">
                  {videoError
                    ? "Video couldn’t be loaded"
                    : "No demo video available yet"}
                </p>
                <p className="max-w-sm text-xs text-zinc-400">
                  {videoError
                    ? "The video source may be invalid or still processing. Please check back later."
                    : "Follow the instructions below or check back soon for the video demo."}
                </p>
              </div>
            )}
            <div className="absolute top-4 left-4 z-10">
              <AccessBadge accessType={exercise.access_type ?? "free"} />
            </div>
          </div>
        )}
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
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <AccessBadge accessType={exercise.access_type ?? "free"} />
            {exercise.difficulty && (
              <span className="inline-block rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                {exercise.difficulty.name}
              </span>
            )}
            {!!exercise.video_duration_seconds && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-zinc-300">
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                {formatDuration(exercise.video_duration_seconds)}
              </span>
            )}
          </div>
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
                {thumbOf(v) ? (
                  <img
                    src={thumbOf(v)}
                    alt={v.title}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    className="h-14 w-24 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-24 items-center justify-center rounded-lg bg-gradient-to-br from-[#16213a] to-[#0a0f1e]">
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
