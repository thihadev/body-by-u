"use client";

import { cn } from "@/lib/utils";
import type { ShopOrderStatus, ShopPaymentStatus } from "@/lib/types";

const statusStyles: Record<ShopOrderStatus, string> = {
  pending: "bg-amber-400/15 text-amber-300",
  confirmed: "bg-sky-400/15 text-sky-300",
  shipped: "bg-brand-400/15 text-brand-300",
  delivered: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-red-400/15 text-red-300",
};

const paymentStyles: Record<ShopPaymentStatus, string> = {
  unpaid: "bg-red-400/15 text-red-300",
  submitted: "bg-amber-400/15 text-amber-300",
  paid: "bg-emerald-400/15 text-emerald-300",
  refunded: "bg-sky-400/15 text-sky-300",
};

const statusLabels: Record<ShopOrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const paymentLabels: Record<ShopPaymentStatus, string> = {
  unpaid: "Unpaid",
  submitted: "Submitted",
  paid: "Paid",
  refunded: "Refunded",
};

export function OrderStatusBadge({ status }: { status: ShopOrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase",
        statusStyles[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
}: {
  status: ShopPaymentStatus;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase",
        paymentStyles[status],
      )}
    >
      {paymentLabels[status]}
    </span>
  );
}
