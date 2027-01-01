"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { placeOrder } from "@/app/actions/order";
import { formatEGP, formatEGPWithUnit, orderStatuses, storeConfig, whatsappLink } from "@/lib/config";
import type { ShippingZone } from "@/lib/types";

type OrderSummary = {
  order_number: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  items: { product_name: string; quantity: number; line_total: number }[];
};

export function CheckoutForm({ zones }: { zones: ShippingZone[] }) {
  const { items, subtotal, clear, ready } = useCart();
  const [pending, startTransition] = useTransition();
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [governorate, setGovernorate] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<OrderSummary | null>(null);

  const nearZone = zones.find((zone) => zone.id === "near");
  const farZone = zones.find((zone) => zone.id === "other");
  const zoneFor = (gov: string) =>
    zones.find((zone) => zone.governorates?.includes(gov));
  const shipping =
    method === "pickup" ? 0 : governorate ? (zoneFor(governorate)?.cost ?? farZone?.cost ?? 400) : (nearZone?.cost ?? 200);

  if (!ready) return <div className="empty">بيتحمّل…</div>;

  if (done) {
    return (
      <div className="cols">
        <div className="panel">
          <div className="alert ok">
            تم تسجيل الأوردر. هنتواصل معاك على {form.phone} لتأكيده.
          </div>
          <h2>أوردر رقم <span className="num">{done.order_number}</span></h2>
          <p style={{ fontSize: 13.5, color: "var(--ink-soft)", marginBottom: 14 }}>
            الحالة:{" "}
            <span className={`badge ${done.status}`}>
              {orderStatuses.find((s) => s.key === done.status)?.label ?? done.status}
            </span>{" "}
            — {storeConfig.payment.label}
          </p>
          {done.items.map((item, index) => (
            <div className="line" key={index}>
              <div className="line-main">
                <div className="line-name">{item.product_name}</div>
                <div className="line-sub">الكمية {item.quantity}</div>
              </div>
              <div className="price" style={{ fontSize: 15 }}>
                {formatEGPWithUnit(item.line_total)}
              </div>
            </div>
          ))}
          <div className="totals" style={{ marginTop: 14 }}>
            <div className="row">
              <span>المنتجات</span>
              <span>{formatEGPWithUnit(done.subtotal)}</span>
            </div>
            <div className="row">
              <span>الشحن</span>
              <span>{formatEGPWithUnit(done.shipping)}</span>
            </div>
            <div className="row grand">
              <span>الإجمالي</span>
              <span>{formatEGPWithUnit(done.total)}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <a
              className="btn btn-tag"
              href={whatsappLink(`مرحبا، عايز أتابع أوردر رقم ${done.order_number}`)}
              target="_blank"
              rel="noopener"
            >
              تابع على واتساب
            </a>
            <Link className="btn btn-ghost" href="/">
              كمّل تسوق
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty">
        <p style={{ marginBottom: 14 }}>السلة فاضية، ضيف منتجات الأول.</p>
        <Link className="btn" href="/">
          ارجع للمنتجات
        </Link>
      </div>
    );
  }

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await placeOrder({
        ...form,
        governorate,
        method,
        items: items.map((item) => ({ code: item.code, quantity: item.quantity })),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(result.order as OrderSummary);
      clear();
    });
  }

  return (
    <div className="cols">
      <div className="panel">
        <h2>بيانات الاستلام</h2>
        <div className="grid2">
          <div className="field">
            <label htmlFor="name">الاسم بالكامل</label>
            <input
              id="name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="مثال: عمر علي"
            />
          </div>
          <div className="field">
            <label htmlFor="phone">رقم الموبايل (واتساب)</label>
            <input
              id="phone"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="01xxxxxxxxx"
            />
          </div>
        </div>

        <div className="field">
          <label>طريقة الاستلام</label>
          <div className="radio-row">
            <label className={`radio ${method === "delivery" ? "on" : ""}`}>
              <input
                type="radio"
                name="method"
                checked={method === "delivery"}
                onChange={() => setMethod("delivery")}
              />
              توصيل للعنوان
            </label>
            <label className={`radio ${method === "pickup" ? "on" : ""}`}>
              <input
                type="radio"
                name="method"
                checked={method === "pickup"}
                onChange={() => setMethod("pickup")}
              />
              {storeConfig.pickup.label} — مجاناً
            </label>
          </div>
        </div>

        {method === "delivery" ? (
          <>
            <div className="field">
              <label htmlFor="gov">المحافظة</label>
              <select
                id="gov"
                value={governorate}
                onChange={(event) => setGovernorate(event.target.value)}
              >
                <option value="">اختار المحافظة</option>
                {storeConfig.governorates.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov} — {formatEGPWithUnit(zoneFor(gov)?.cost ?? farZone?.cost ?? 400)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="address">العنوان بالتفصيل</label>
              <textarea
                id="address"
                rows={3}
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="المدينة، الشارع، رقم العمارة، الدور، علامة مميزة"
              />
            </div>
          </>
        ) : null}

        <div className="field">
          <label htmlFor="notes">ملاحظات (اختياري)</label>
          <textarea
            id="notes"
            rows={2}
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
            placeholder="وقت مناسب للتوصيل، تفاصيل إضافية…"
          />
        </div>

        <div className="note">
          <b>{storeConfig.payment.label}</b> — {storeConfig.payment.note}
        </div>

        {error ? (
          <div className="alert err" style={{ marginTop: 14 }}>
            {error}
          </div>
        ) : null}
      </div>

      <div className="panel">
        <h2>ملخص الأوردر</h2>
        {items.map((item) => (
          <div className="line" key={item.code}>
            <div className="line-main">
              <div className="line-name">{item.name}</div>
              <div className="line-sub">
                كود {String(item.code).padStart(3, "0")} × {item.quantity}
              </div>
            </div>
            <div className="price" style={{ fontSize: 15 }}>
              {formatEGPWithUnit(item.price * item.quantity)}
            </div>
          </div>
        ))}
        <div className="totals" style={{ marginTop: 14 }}>
          <div className="row">
            <span>المنتجات</span>
            <span>{formatEGPWithUnit(subtotal)}</span>
          </div>
          <div className="row">
            <span>الشحن</span>
            <span>
              {method === "pickup"
                ? "استلام — مجاناً"
                : governorate
                  ? `${formatEGPWithUnit(shipping)}`
                  : "بيتحدد بالمحافظة"}
            </span>
          </div>
          <div className="row grand">
            <span>الإجمالي</span>
            <span>{formatEGPWithUnit(subtotal + shipping)}</span>
          </div>
        </div>
        <button
          className="btn btn-block"
          style={{ marginTop: 16 }}
          onClick={submit}
          disabled={pending}
        >
          {pending ? "بيسجّل الأوردر…" : "أكّد الأوردر (دفع عند الاستلام)"}
        </button>
        <p style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 10 }}>
          بتأكيد الأوردر بتوافق على{" "}
          <Link href="/policy" style={{ textDecoration: "underline" }}>
            سياسة الشحن والإرجاع
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
