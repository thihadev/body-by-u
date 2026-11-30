"use client";

import { useState } from "react";
import { Search, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { Input, LoadingState } from "@/components/ui";
import { ProductCard } from "@/components/shop/ProductCard";
import { useShopProducts, useShopCategories } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

export default function ShopPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  const params: Record<string, string> = { page: String(page) };
  if (search) params.search = search;
  if (category) params.category = category;

  const { data: result, isLoading } = useShopProducts(params);
  const { data: categories } = useShopCategories();

  const products = result?.data ?? [];
  const meta = result?.meta;

  // Reset to first page when filters change.
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const handleCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const filtered = products.filter((p) => {
    const matchSearch =
      !search || p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !category || p.category?.slug === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Test banner */}
      <div
        className="relative mb-6 overflow-hidden rounded-2xl"
        style={{
          background:
            "linear-gradient(135deg, #1e3a5f 0%, #2f6a87 50%, #5edce5 100%)",
        }}
      >
        <div className="relative flex h-32 items-center justify-between px-6 sm:h-40 sm:px-10">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-white/80 uppercase">
              New arrivals
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              Gear up for your next workout
            </h2>
            <p className="mt-1 text-sm text-white/80">
              Quality fitness equipment, delivered to your door.
            </p>
          </div>
          <span className="hidden text-6xl sm:block">🏋️</span>
        </div>
      </div>

      {/* Search bar + filter icon (mobile) */}
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search equipment…"
            className="w-full pl-9"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        {/* Mobile filter button */}
        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 text-zinc-300 transition-colors hover:bg-white/5 hover:text-white sm:hidden"
          aria-label="Filter by category"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {category && (
            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-brand-400" />
          )}
        </button>
        {/* Mobile filter dropdown */}
        {filterOpen && (
          <>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setFilterOpen(false)}
              className="fixed inset-0 z-40 sm:hidden"
            />
            <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/40 sm:hidden">
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    handleCategory("");
                    setFilterOpen(false);
                  }}
                  className={cn(
                    "block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/5",
                    category === ""
                      ? "font-bold text-brand-300"
                      : "text-zinc-300",
                  )}
                >
                  All Product
                </button>
                {(categories ?? []).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      handleCategory(c.slug);
                      setFilterOpen(false);
                    }}
                    className={cn(
                      "block w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/5",
                      category === c.slug
                        ? "font-bold text-brand-300"
                        : "text-zinc-300",
                    )}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Category filter tabs — underline style on desktop */}
      <div className="mt-5 hidden justify-center gap-6 border-b border-white/10 sm:flex">
        <button
          onClick={() => handleCategory("")}
          className={cn(
            "border-b-2 pb-2 text-sm font-medium transition-colors",
            category === ""
              ? "border-brand-400 text-white"
              : "border-transparent text-zinc-400 hover:text-white",
          )}
        >
          All Product
        </button>
        {(categories ?? []).map((c) => (
          <button
            key={c.id}
            onClick={() => handleCategory(c.slug)}
            className={cn(
              "border-b-2 pb-2 text-sm font-medium transition-colors",
              category === c.slug
                ? "border-brand-400 text-white"
                : "border-transparent text-zinc-400 hover:text-white",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Product grid */}
      {isLoading ? (
        <LoadingState label="Loading products…" />
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-zinc-900/60 px-6 py-16 text-center">
          <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="text-sm text-zinc-400">No products found.</p>
          {search && (
            <button
              onClick={() => handleSearch("")}
              className="mt-3 text-sm text-brand-300 underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 disabled:opacity-40 disabled:pointer-events-none"
              >
                Prev
              </button>
              {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(
                (n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={cn(
                      "h-9 w-9 rounded-full text-sm font-medium transition-colors",
                      n === meta.current_page
                        ? "bg-brand-400 text-zinc-950"
                        : "border border-white/10 text-zinc-400 hover:text-white",
                    )}
                  >
                    {n}
                  </button>
                ),
              )}
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() =>
                  setPage((p) => Math.min(meta.last_page, p + 1))
                }
                className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/5 disabled:opacity-40 disabled:pointer-events-none"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
