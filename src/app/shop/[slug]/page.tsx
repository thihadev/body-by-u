"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { Button, Card, LoadingState } from "@/components/ui";
import { useShopProduct, useShopSettings } from "@/hooks/use-api";
import { useCartStore } from "@/stores/cart-store";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: product, isLoading, isError } = useShopProduct(slug);
  const settings = useShopSettings();
  const add = useCartStore((s) => s.add);
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (isLoading) {
    return <LoadingState label="Loading product…" className="py-32" />;
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-zinc-700" />
        <h1 className="text-xl font-bold text-white">Product not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This product may have been removed or is unavailable.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 text-sm text-brand-300 hover:text-brand-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>
      </div>
    );
  }

  const maxQty = Math.max(1, product.stock_quantity);
  const safeQty = Math.min(qty, maxQty);

  const images =
    product.images && product.images.length > 0
      ? product.images
      : product.image_url
        ? [product.image_url]
        : [];
  const mainImage = images[activeImage] ?? images[0];

  const addToCart = () => {
    add(product, safeQty);
    toast.success(`${product.name} added to cart`);
  };

  const buyNow = () => {
    add(product, safeQty);
    router.push("/shop/checkout");
  };

  const fee = settings.data?.delivery_fee ?? 0;
  const threshold = settings.data?.free_delivery_threshold ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Shop
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div>
          <div
            className="relative aspect-square overflow-hidden rounded-2xl border border-white/10"
            style={{
              background:
                "radial-gradient(120% 120% at 80% 10%, rgba(94,220,229,0.22), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
            }}
          >
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <ShoppingBag className="absolute -right-6 -bottom-8 h-48 w-48 text-white/[0.06]" />
            )}
            {!product.in_stock && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <span className="rounded-full bg-zinc-900/80 px-4 py-1.5 text-sm font-bold text-zinc-300">
                  Out of stock
                </span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border transition-colors ${
                    i === activeImage
                      ? "border-brand-400"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          {product.category && (
            <p className="mb-1 text-xs font-bold tracking-[0.2em] text-brand-400 uppercase">
              {product.category.name}
            </p>
          )}
          <h1 className="text-3xl font-extrabold text-white">
            {product.name}
          </h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-300">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price != null &&
              product.compare_at_price > product.price && (
                <span className="text-base text-zinc-500 line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
          </div>

          {product.description && (
            <p className="mt-4 leading-relaxed text-zinc-300">
              {product.description}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400">
            <Truck className="h-4 w-4 text-brand-300" />
            <span>
              Delivery {formatPrice(fee)}
              {threshold > 0 && (
                <span className="text-zinc-500">
                  {" "}
                  (free over {formatPrice(threshold)})
                </span>
              )}
            </span>
          </div>

          <p className="mt-2 text-sm text-zinc-400">
            {product.in_stock
              ? `${product.stock_quantity} in stock`
              : "Currently out of stock"}
          </p>

          {/* Quantity */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Qty
            </span>
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-zinc-900 px-2 py-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="rounded-full p-1 text-zinc-300 hover:bg-white/5"
                aria-label="Decrease"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center font-bold text-white">
                {safeQty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                className="rounded-full p-1 text-zinc-300 hover:bg-white/5"
                aria-label="Increase"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              className="flex-1"
              disabled={!product.in_stock}
              onClick={addToCart}
            >
              Add to cart
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              disabled={!product.in_stock}
              onClick={buyNow}
            >
              Buy now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
