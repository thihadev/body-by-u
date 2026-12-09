"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCartCount, useCartHydrated } from "@/stores/cart-store";

export function CartButton() {
  const hydrated = useCartHydrated();
  const count = useCartCount();

  return (
    <Link
      href="/shop/cart"
      className="relative rounded-full p-2 text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
      aria-label="Cart"
    >
      <ShoppingCart className="h-5 w-5" />
      {hydrated && count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-400 px-1 text-[10px] font-bold text-zinc-950">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
