"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Banknote, Loader2, QrCode, ShieldCheck, ShoppingBag } from "lucide-react";
import { Button, Card, Input, Label, LoadingState } from "@/components/ui";
import {
  useCreateShopOrder,
  usePaymentMethods,
  useShopSettings,
  useUploadShopOrderScreenshot,
} from "@/hooks/use-api";
import { useAuthStore, useHasHydrated } from "@/stores/auth-store";
import { useCartStore, useCartHydrated } from "@/stores/cart-store";
import { formatPrice } from "@/lib/utils";
import type { PaymentMethod } from "@/lib/types";
import { toast } from "sonner";

export default function CheckoutPage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const cartHydrated = useCartHydrated();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);

  const settings = useShopSettings();
  const methodsQuery = usePaymentMethods();
  const paymentMethods = methodsQuery.data ?? [];

  const createOrder = useCreateShopOrder();
  const uploadScreenshot = useUploadShopOrderScreenshot();

  const [payment, setPayment] = useState<string>("cod");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [successOrder, setSuccessOrder] = useState<number | null>(null);

  useEffect(() => {
    if (hydrated && user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRecipientName((prev) => (prev ? prev : user.name));
    }
  }, [hydrated, user]);

  const selectedMethod =
    paymentMethods.find((m) => m.slug === payment) ?? null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const fee = settings.data?.delivery_fee ?? 0;
  const threshold = settings.data?.free_delivery_threshold ?? 0;
  const delivery = subtotal >= threshold && threshold > 0 ? 0 : fee;
  const total = subtotal + delivery;

  const isQr = payment !== "cod";

  if (!hydrated || !cartHydrated) {
    return <LoadingState label="Loading checkout…" />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <ShieldCheck className="mx-auto h-8 w-8 text-amber-300" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          Log in to checkout
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          You need an account to place an order and track delivery.
        </p>
        <Button className="mt-6" onClick={() => router.push("/login")}>
          Go to login
        </Button>
      </div>
    );
  }

  if (items.length === 0 && status !== "done") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-8 w-8 text-zinc-700" />
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          Your cart is empty
        </h1>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-brand-400 px-6 text-sm font-bold text-zinc-950 hover:brightness-110"
        >
          Browse shop
        </Link>
      </div>
    );
  }

  if (status === "done" && successOrder) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-400/15">
          <ShieldCheck className="h-6 w-6 text-brand-300" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold text-white">
          Order placed
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Your order has been received. We will review your payment and
          process the delivery shortly.
        </p>
        <p className="mt-3 text-sm font-bold text-brand-300">
          Order #{successOrder}
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <Button onClick={() => router.push("/shop/orders")}>
            View my orders
          </Button>
          <Button variant="outline" onClick={() => router.push("/shop")}>
            Continue shopping
          </Button>
        </div>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !recipientPhone.trim() || !address.trim()) {
      toast.error("Please fill in all delivery details.");
      return;
    }
    if (isQr && !file) {
      toast.error("Please upload your payment slip.");
      return;
    }

    setStatus("submitting");
    try {
      const order = await createOrder.mutateAsync({
        items: items.map((i) => ({
          product_id: i.productId,
          quantity: i.quantity,
        })),
        payment_method: payment,
        recipient_name: recipientName.trim(),
        recipient_phone: recipientPhone.trim(),
        delivery_address: address.trim(),
        city: city.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      if (isQr && file) {
        await uploadScreenshot.mutateAsync({
          orderId: order.id,
          file,
        });
      }

      clearCart();
      setSuccessOrder(order.id);
      setStatus("done");
      toast.success("Order placed successfully.");
    } catch {
      setStatus("idle");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        href="/shop/cart"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-brand-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
        Checkout
      </h1>

      <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Left: delivery + payment */}
        <div className="space-y-6">
          <Card>
            <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
              Delivery details
            </p>
            <div className="mt-4 space-y-4">
              <div>
                <Label htmlFor="recipient-name">Recipient Name</Label>
                <Input
                  id="recipient-name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="recipient-phone">Phone Number</Label>
                <Input
                  id="recipient-phone"
                  inputMode="tel"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">Delivery Address</Label>
                <textarea
                  id="address"
                  className="min-h-24 w-full rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-brand-400"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="city">City / Township</Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Yangon"
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes (optional)</Label>
                <textarea
                  id="notes"
                  className="min-h-20 w-full rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-brand-400"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions…"
                />
              </div>
            </div>
          </Card>

          <Card>
            <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
              Payment method
            </p>
            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => setPayment("cod")}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-5 py-4 text-left transition-colors ${
                  payment === "cod"
                    ? "border-brand-400/60 bg-brand-400/[0.06]"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20"
                }`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5">
                  <Banknote className="h-5 w-5 text-brand-300" />
                </span>
                <span className="flex-1 font-semibold text-white">
                  Cash on Delivery
                </span>
                <span className="text-xs text-zinc-400">Pay when you receive</span>
              </button>

              {paymentMethods.map((m: PaymentMethod) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPayment(m.slug)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-5 py-4 text-left transition-colors ${
                    payment === m.slug
                      ? "border-brand-400/60 bg-brand-400/[0.06]"
                      : "border-white/10 bg-white/[0.02] hover:border-white/20"
                  }`}
                >
                  {m.logo_url ? (
                    <img
                      src={m.logo_url}
                      alt=""
                      className="h-9 w-9 shrink-0 rounded-lg object-contain"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-bold text-zinc-400">
                      {m.name.slice(0, 1)}
                    </span>
                  )}
                  <span className="flex-1 font-semibold text-white">{m.name}</span>
                  <span className="text-xs text-zinc-400">QR transfer</span>
                </button>
              ))}
            </div>

            {isQr && selectedMethod && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">
                  Scan to pay
                </p>
                {selectedMethod.qr_url ? (
                  <img
                    src={selectedMethod.qr_url}
                    alt={`${selectedMethod.name} QR code`}
                    className="mt-3 h-48 w-48 rounded-xl bg-white object-contain p-2"
                  />
                ) : (
                  <p className="mt-3 text-sm text-zinc-500">
                    QR code coming soon.
                  </p>
                )}
                {(selectedMethod.account_number || selectedMethod.account_name) && (
                  <div className="mt-3 text-sm">
                    {selectedMethod.account_number && (
                      <p className="font-bold text-brand-300">
                        {selectedMethod.account_number}
                      </p>
                    )}
                    {selectedMethod.account_name && (
                      <p className="text-xs text-zinc-400">
                        ({selectedMethod.account_name})
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  <Label>Upload payment slip</Label>
                  <label className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-6 text-center hover:border-brand-400/60">
                    <QrCode className="h-5 w-5 text-brand-300" />
                    <span className="mt-2 text-sm text-zinc-300">
                      {file ? file.name : "Click to select payslip image"}
                    </span>
                    <span className="text-xs text-zinc-500">
                      PNG / JPG, max 5MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right: summary */}
        <Card className="h-fit space-y-4">
          <h2 className="text-lg font-bold text-white">Order summary</h2>
          <div className="max-h-64 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-zinc-300">
                  {item.name}
                  <span className="text-zinc-500"> × {item.quantity}</span>
                </span>
                <span className="shrink-0 font-semibold text-white">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-white/10 pt-3 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="text-white">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Delivery</span>
              <span className="text-white">{formatPrice(delivery)}</span>
            </div>
          </div>
          <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-brand-300">{formatPrice(total)}</span>
          </div>

          <Button
            className="w-full"
            disabled={
              status === "submitting" ||
              !recipientName.trim() ||
              !recipientPhone.trim() ||
              !address.trim() ||
              (isQr && !file)
            }
          >
            {status === "submitting" ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Placing order…
              </span>
            ) : (
              "Place order"
            )}
          </Button>
          <p className="text-center text-xs text-zinc-500">
            {isQr
              ? "Your payslip will be reviewed before the order ships."
              : "Pay in cash when the order arrives."}
          </p>
        </Card>
      </form>
    </div>
  );
}
