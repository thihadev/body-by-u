"use client";

import Link from "next/link";
import { Package } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const image = product.image_url ?? product.images?.[0] ?? undefined;
  const hasDiscount =
    product.compare_at_price != null &&
    product.compare_at_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compare_at_price! - product.price) /
          product.compare_at_price!) *
          100,
      )
    : 0;

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-900 transition-all hover:-translate-y-0.5 hover:border-brand-400/40"
    >
      <div
        className="relative aspect-square overflow-hidden"
        style={{
          background:
            "radial-gradient(120% 120% at 80% 10%, rgba(94,220,229,0.18), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
        }}
      >
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Package className="absolute -right-3 -bottom-4 h-20 w-20 text-white/[0.07]" />
        )}
        {hasDiscount && (
          <span className="absolute top-2 right-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
            -{discountPct}%
          </span>
        )}
        {!product.in_stock && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-full bg-zinc-900/80 px-2.5 py-1 text-[10px] font-bold text-zinc-300">
              Out of stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-brand-300">
          {product.name}
        </h3>
        <div className="mt-2 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
          <span className="text-sm font-extrabold text-brand-300">
            {formatPrice(product.price)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] text-zinc-500 line-through">
              {formatPrice(product.compare_at_price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
