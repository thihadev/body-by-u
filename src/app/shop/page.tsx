"use client";

import { useState } from "react";
import { Check, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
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
        <div className="relative flex h-40 items-center justify-between px-6 sm:h-48 sm:px-10">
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

      {/* Search bar + category filter */}
      <div className="relative flex items-strat gap-4">
        <div className="relative order-2 min-w-0 flex-1 sm:flex-[0.85]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            placeholder="Search"
            aria-label="Search products"
            className="h-12 w-full rounded-2xl border-white/10 bg-zinc-900/70 pl-10 pr-11 transition-colors focus:border-brand-400/70 focus:ring-2 focus:ring-brand-400/15"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => handleSearch("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {/* Mobile filter button */}
        <button
          type="button"
          onClick={() => setFilterOpen((v) => !v)}
          className={cn(
            "relative order-1 flex h-12 shrink-0 items-start gap-2 rounded-2xl border px-3 text-sm font-medium transition-colors sm:hidden",
            category
              ? "border-brand-400/40 bg-brand-400/10 text-brand-300"
              : "border-white/10 bg-zinc-900/70 text-zinc-300 hover:text-white hover:underline hover:decoration-brand-300 hover:underline-offset-4",
          )}
          aria-label="Filter by category"
          aria-expanded={filterOpen}
          aria-controls="mobile-category-filter"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filter</span>
          {category && <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />}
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
            <div
              id="mobile-category-filter"
              className="absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 p-2 shadow-2xl shadow-black/40 sm:hidden"
            >
              <div className="max-h-72 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    handleCategory("");
                    setFilterOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:underline hover:decoration-brand-300 hover:underline-offset-4",
                    category === ""
                      ? "font-semibold text-brand-300"
                      : "text-zinc-300",
                  )}
                >
                  All products
                  {category === "" && <Check className="h-4 w-4" />}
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
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:underline hover:decoration-brand-300 hover:underline-offset-4",
                      category === c.slug
                        ? "font-semibold text-brand-300"
                        : "text-zinc-300",
                    )}
                  >
                    {c.name}
                    {category === c.slug && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        {/* Category filter tabs — desktop */}
        <div className="order-1 hidden h-12 min-w-0 max-w-[62%] flex-[1.15] items-stretch justify-start gap-5 overflow-x-auto sm:flex">
          <button
            type="button"
            aria-pressed={category === ""}
            onClick={() => handleCategory("")}
            className={cn(
              "flex shrink-0 items-center border-b-2 px-1 text-sm font-medium transition-colors hover:border-zinc-500 hover:text-white",
              category === ""
                ? "border-brand-400 text-white"
                : "border-transparent text-zinc-400",
            )}
          >
            All products
          </button>
          {(categories ?? []).map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.slug}
              onClick={() => handleCategory(c.slug)}
              className={cn(
                "flex shrink-0 items-center border-b-2 px-1 text-sm font-medium transition-colors hover:border-zinc-500 hover:text-white",
                category === c.slug
                  ? "border-brand-400 text-white"
                  : "border-transparent text-zinc-400",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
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
