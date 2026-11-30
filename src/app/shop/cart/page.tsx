"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button, Card, LoadingState } from "@/components/ui";
import { useCartStore, useCartHydrated } from "@/stores/cart-store";
import { useShopSettings } from "@/hooks/use-api";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const hydrated = useCartHydrated();
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const settings = useShopSettings();

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const fee = settings.data?.delivery_fee ?? 0;
  const threshold = settings.data?.free_delivery_threshold ?? 0;
  const delivery = subtotal >= threshold && threshold > 0 ? 0 : fee;
  const total = subtotal + delivery;

  if (!hydrated) {
    return <LoadingState label="Loading cart…" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-zinc-700" />
        <h1 className="text-2xl font-extrabold text-white">Your cart is empty</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Add some equipment to get started.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-brand-400 px-6 text-sm font-bold text-zinc-950 hover:brightness-110"
        >
          Browse shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Continue shopping
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-white">Your cart</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.productId} className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div
                className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-900 sm:h-20 sm:w-20"
                style={{
                  background:
                    "radial-gradient(120% 120% at 80% 10%, rgba(94,220,229,0.18), transparent 60%), linear-gradient(135deg, #16213a 0%, #0a0f1e 70%)",
                }}
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1 basis-[140px]">
                <Link
                  href={`/shop/${item.slug}`}
                  className="font-bold text-white hover:text-brand-300"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-sm text-brand-300">
                  {formatPrice(item.price)}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full border border-white/10 bg-zinc-900 px-2 py-1">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(item.productId, item.quantity - 1)
                  }
                  className="rounded-full p-1 text-zinc-300 hover:bg-white/5"
                  aria-label="Decrease"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-6 text-center text-sm font-bold text-white">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(item.productId, item.quantity + 1)
                  }
                  className="rounded-full p-1 text-zinc-300 hover:bg-white/5"
                  aria-label="Increase"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="w-20 text-right font-bold text-white sm:w-24">
                {formatPrice(item.price * item.quantity)}
              </p>
              <button
                type="button"
                onClick={() => remove(item.productId)}
                className="rounded-full p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-300"
                aria-label="Remove"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
          <button
            type="button"
            onClick={clear}
            className="text-sm text-zinc-500 hover:text-red-300"
          >
            Clear cart
          </button>
        </div>

        <Card className="h-fit space-y-4">
          <h2 className="text-lg font-bold text-white">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="text-white">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Delivery</span>
              <span className="text-white">{formatPrice(delivery)}</span>
            </div>
            {threshold > 0 && subtotal < threshold && (
              <p className="text-xs text-zinc-500">
                Add {formatPrice(threshold - subtotal)} more for free
                delivery.
              </p>
            )}
          </div>
          <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-brand-300">{formatPrice(total)}</span>
          </div>
          <Link
            href="/shop/checkout"
            className="block w-full rounded-full bg-brand-400 px-6 py-3 text-center text-sm font-bold text-zinc-950 hover:brightness-110"
          >
            Checkout
          </Link>
        </Card>
      </div>
    </div>
  );
}
