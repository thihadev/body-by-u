import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Crown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui";
import { FeaturedPrograms } from "@/components/FeaturedPrograms";
import { FeaturedProducts } from "@/components/FeaturedProducts";
import { GuestOnly } from "@/components/GuestOnly";

export const metadata = {
  title: "Train Anywhere. Get Stronger Every Week",
  description:
    "Build strength with guided workout programs, exercise form guides and coaching videos for home or gym training in Myanmar.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Train Anywhere. Get Stronger Every Week",
    description:
      "Build strength with guided workout programs, exercise form guides and coaching videos for home or gym training in Myanmar.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Train Anywhere. Get Stronger Every Week",
    description:
      "Build strength with guided workout programs, exercise form guides and coaching videos for home or gym training in Myanmar.",
  },
};

const freeFeatures = [
  "Beginner foundation programs",
  "Exercise library with form guides",
  "Progress tracking dashboard",
];

const premiumFeatures = [
  "Full video breakdowns",
  "Advanced 6–8 week programs",
  "KB Pay / Wave Pay checkout",
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-white/5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(110,178,204,0.16), transparent 75%)",
          }}
        />

        <div className="mx-auto max-w-6xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pb-20 sm:pt-18 lg:pb-18">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-brand-300">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            Your fitness journey starts here
          </p>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Train anywhere.
            <span className="block text-brand-400">Get stronger every week.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-zinc-400 sm:text-base">
            Build strength with structured workout programs, practical exercise
            guides and coaching videos — whether you train at home or in the gym.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/programs">
              <Button size="lg" className="w-full sm:w-auto">
                Explore programs
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Button>
            </Link>
            <GuestOnly>
              <Link href="/register">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Create free account
                </Button>
              </Link>
            </GuestOnly>
          </div>

          <p className="mt-5 text-xs text-zinc-500">
            Start for free. Build your routine at your own pace.
          </p>
        </div>
      </section>

      {/* Featured programs — loaded from API */}
      <section aria-label="Featured workout programs" className="py-4 sm:py-6">
        <FeaturedPrograms />
      </section>

      {/* Recommended products — loaded from API */}
      <section aria-label="Recommended fitness products" className="border-y border-white/5 bg-white/[0.015] py-8 sm:py-12">
        <FeaturedProducts />
      </section>

      {/* Membership */}
      <section
        id="membership"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-brand-400">
            Membership
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Find the plan that fits your goals
          </h2>
          <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
            Get started with free training resources. Premium programs and
            expanded features are coming soon.
          </p>
        </div>

        <div className="grid items-stretch gap-5 md:grid-cols-2">
          {/* Free plan */}
          <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-white">Free</h3>
                <span className="rounded-full border border-brand-400/20 bg-brand-400/10 px-3 py-1 text-xs font-semibold text-brand-300">
                  Free forever
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                  $0
                </span>
                <span className="text-sm text-zinc-500">/ forever</span>
              </div>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                The essentials to help you build a consistent fitness routine.
              </p>

              <ul className="mt-7 space-y-4 text-sm text-zinc-300">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <BadgeCheck
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-5 shrink-0 text-brand-400"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto pt-8">
              <GuestOnly>
                <Link href="/register" className="block">
                  <Button variant="outline" size="lg" className="w-full">
                    Get started for free
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Button>
                </Link>
              </GuestOnly>
            </div>
          </article>

          {/* Premium plan */}
          <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-400/[0.09] via-white/[0.02] to-transparent p-6 sm:p-8">
            <span className="absolute right-0 top-0 rounded-bl-xl border-b border-l border-amber-400/20 bg-amber-400/10 px-4 py-2 text-[10px] font-bold tracking-[0.14em] text-amber-300">
              COMING SOON
            </span>

            <div>
              <div className="flex items-center gap-2">
                <Crown aria-hidden="true" className="h-5 w-5 text-amber-300" />
                <h3 className="text-xl font-bold text-white">Premium</h3>
              </div>

              <p className="mt-6 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Train beyond the basics.
              </p>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                More in-depth coaching and structured programs for your next
                stage of progress.
              </p>

              <ul className="mt-7 space-y-4 text-sm text-zinc-300">
                {premiumFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <BadgeCheck
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto pt-8">
              <Button size="lg" disabled className="w-full">
                Premium coming soon
              </Button>
            </div>
          </article>
        </div>

        <p className="mt-8 text-center text-xs text-zinc-500">
          No payment required to create a free account.
        </p>
      </section>
    </main>
  );
}
