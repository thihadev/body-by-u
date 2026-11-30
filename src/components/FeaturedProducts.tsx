"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { SectionTitle } from "@/components/ui";
import { ProductCard } from "@/components/shop/ProductCard";
import { useShopProducts } from "@/hooks/use-api";

function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300 hover:text-brand-200"
    >
      {children} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export function FeaturedProducts() {
  const { data: result, isLoading } = useShopProducts({ featured: "true" });
  const featured = (result?.data ?? []).slice(0, 5);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <SectionTitle eyebrow="Shop with us" title="Shop with us" />
        <span className="hidden shrink-0 pb-1 sm:block">
          <MoreLink href="/shop">View all products</MoreLink>
        </span>
      </div>
      {isLoading ? (
        <div className="flex gap-3 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 w-40 shrink-0 animate-pulse rounded-xl bg-white/5"
            />
          ))}
        </div>
      ) : featured.length === 0 ? (
        <p className="text-sm text-zinc-500">No products yet — check back soon.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      <div className="mt-5 sm:hidden">
        <MoreLink href="/shop">View all products</MoreLink>
      </div>
    </section>
  );
}
