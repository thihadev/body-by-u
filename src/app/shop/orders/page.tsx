"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Package } from "lucide-react";
import { Button, Card, LoadingState } from "@/components/ui";
import {
  useCancelShopOrder,
  useMyShopOrders,
  usePaymentMethods,
} from "@/hooks/use-api";
import { useAuthStore, useHasHydrated } from "@/stores/auth-store";
import { formatPrice } from "@/lib/utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/shop/OrderStatusBadge";
import type { ShopOrder } from "@/lib/types";

function paymentLabel(method: string, methods: { slug: string; name: string }[]) {
  if (method === "cod") return "Cash on Delivery";
  return methods.find((m) => m.slug === method)?.name ?? method.toUpperCase();
}

export default function OrdersPage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useMyShopOrders();
  const cancel = useCancelShopOrder();
  const { data: methods } = usePaymentMethods();
  const paymentMethods = methods ?? [];
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  if (!hydrated) {
    return <LoadingState label="Checking your account…" />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Package className="mx-auto h-8 w-8 text-amber-300" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          Log in to view orders
        </h1>
        <Button className="mt-6" onClick={() => router.push("/login")}>
          Go to login
        </Button>
      </div>
    );
  }

  const orders = data ?? [];

  const handleCancel = async (order: ShopOrder) => {
    if (!confirm("Cancel this order? Stock will be restored.")) return;
    setCancellingId(order.id);
    try {
      await cancel.mutateAsync(order.id);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Shop
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-white">My orders</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Track delivery status and payment review of your purchases.
      </p>

      {isLoading ? (
        <LoadingState label="Loading orders…" />
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-zinc-900/60 px-6 py-16 text-center">
          <Package className="mx-auto mb-3 h-10 w-10 text-zinc-700" />
          <p className="text-sm text-zinc-400">You have not placed any orders yet.</p>
          <Link
            href="/shop"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-brand-400 px-6 text-sm font-bold text-zinc-950 hover:brightness-110"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-white">
                    Order #{order.order_number}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.payment_status} />
                </div>
              </div>

              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="min-w-0 flex-1 truncate text-zinc-300">
                      {item.product_name}
                      <span className="text-zinc-500"> × {item.quantity}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-white">
                      {formatPrice(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="space-y-1 text-sm text-zinc-400">
                  <p>
                    Payment:{" "}
                    <span className="text-zinc-200">
                      {paymentLabel(order.payment_method, paymentMethods)}
                    </span>
                  </p>
                  <p>
                    Delivery: {order.recipient_name}, {order.recipient_phone}
                  </p>
                  <p className="line-clamp-1">{order.delivery_address}</p>
                  {order.screenshot_url && (
                    <a
                      href={order.screenshot_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-300 hover:text-brand-200"
                    >
                      View payment slip
                    </a>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-brand-300">
                    {formatPrice(order.total, order.currency)}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {formatPrice(order.subtotal)} + {formatPrice(order.delivery_fee)} delivery
                  </p>
                </div>
              </div>

              {order.can_cancel && (
                <div className="flex justify-end">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={cancellingId === order.id}
                    onClick={() => handleCancel(order)}
                  >
                    {cancellingId === order.id ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Cancelling…
                      </span>
                    ) : (
                      "Cancel order"
                    )}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
