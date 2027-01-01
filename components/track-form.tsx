"use client";

import { useState, useTransition } from "react";
import { trackOrder } from "@/app/actions/order";
import { formatEGP, formatEGPWithUnit, orderStatuses, statusLabel } from "@/lib/config";

export function TrackForm() {
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await trackOrder(number, phone);
      if (!result.ok) {
        setError(result.error);
        setOrder(null);
        return;
      }
      setOrder(result.order);
    });
  }

  return (
    <div className="cols">
      <div className="panel">
        <h2>بيانات الأوردر</h2>
        <div className="field">
          <label htmlFor="num">رقم الأوردر</label>
          <input
            id="num"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            placeholder="LQ-2612-1001"
          />
        </div>
        <div className="field">
          <label htmlFor="ph">رقم الموبايل اللي طلبت بيه</label>
          <input
            id="ph"
            inputMode="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="01xxxxxxxxx"
          />
        </div>
        {error ? <div className="alert err">{error}</div> : null}
        <button className="btn btn-block" onClick={submit} disabled={pending}>
          {pending ? "بيدوّر…" : "اعرض حالة الأوردر"}
        </button>
      </div>

      <div className="panel">
        <h2>حالة الأوردر</h2>
        {!order ? (
          <p style={{ fontSize: 13.5, color: "var(--ink-soft)" }}>
            اكتب رقم الأوردر والموبايل اللي طلبت بيه وهتشوف الحالة والتفاصيل.
          </p>
        ) : (
          <>
            <p style={{ fontSize: 14, marginBottom: 10 }}>
              أوردر <b className="mono">{order.order_number}</b> —{" "}
              <span className={`badge ${order.status}`}>
                {statusLabel(order.status)}
              </span>
            </p>
            <p style={{ fontSize: 13, color: "var(--ink-soft)", marginBottom: 12 }}>
              {orderStatuses.find((s) => s.key === order.status)?.hint}
            </p>
            {(order.items ?? []).map((item: any, index: number) => (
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
            <div className="totals" style={{ marginTop: 12 }}>
              <div className="row">
                <span>الشحن</span>
                <span>{formatEGPWithUnit(order.shipping)}</span>
              </div>
              <div className="row grand">
                <span>الإجمالي</span>
                <span>{formatEGPWithUnit(order.total)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
