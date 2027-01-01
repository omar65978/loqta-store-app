"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { formatEGP, formatEGPWithUnit, storeConfig } from "@/lib/config";

export function CartView() {
  const { items, subtotal, setQuantity, remove, ready } = useCart();

  if (!ready) return <div className="empty">بيتحمّل…</div>;

  if (items.length === 0) {
    return (
      <div className="empty">
        <p style={{ marginBottom: 14 }}>السلة فاضية.</p>
        <Link className="btn" href="/">
          ارجع للمنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="cols">
      <div className="panel">
        {items.map((item) => (
          <div className="line" key={item.code}>
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt={item.name} />
            ) : null}
            <div className="line-main">
              <Link href={`/p/${item.code}`} className="line-name">
                {item.name}
              </Link>
              <div className="line-sub">
                كود {String(item.code).padStart(3, "0")} —{" "}
                {formatEGPWithUnit(item.price)} للقطعة
              </div>
            </div>
            <div className="qty">
              <button onClick={() => setQuantity(item.code, item.quantity - 1)}>
                −
              </button>
              <span>{item.quantity}</span>
              <button onClick={() => setQuantity(item.code, item.quantity + 1)}>
                +
              </button>
            </div>
            <div style={{ minWidth: 90, textAlign: "start" }}>
              <div className="price" style={{ fontSize: 16 }}>
                {formatEGPWithUnit(item.price * item.quantity)}
              </div>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 6 }}
                onClick={() => remove(item.code)}
              >
                شيل
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h2>ملخص الأوردر</h2>
        <div className="totals">
          <div className="row">
            <span>الإجمالي قبل الشحن</span>
            <span>{formatEGPWithUnit(subtotal)}</span>
          </div>
          <div className="row">
            <span>الشحن</span>
            <span>بيتحسب في الخطوة الجاية</span>
          </div>
          <div className="row grand">
            <span>الإجمالي</span>
            <span>{formatEGPWithUnit(subtotal)}</span>
          </div>
        </div>
        <Link
          className="btn btn-block"
          href="/checkout"
          style={{ marginTop: 16 }}
        >
          إتمام الأوردر
        </Link>
        <p style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 10 }}>
          {storeConfig.payment.label} — {storeConfig.payment.note}
        </p>
      </div>
    </div>
  );
}
