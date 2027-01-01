import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatEGP, formatEGPWithUnit, orderStatuses, statusLabel, whatsappLink } from "@/lib/config";
import { setOrderStatus } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function OrderDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();

  return (
    <>
      <div className="adminhead">
        <h1>أوردر <span className="num">{order.order_number}</span></h1>
        <Link className="btn btn-ghost btn-sm" href="/admin/orders">
          رجوع للقايمة
        </Link>
      </div>

      <div className="cols">
        <div className="panel">
          <h2>بنود الأوردر</h2>
          {(order.order_items ?? []).map((item: any) => (
            <div className="line" key={item.id}>
              <div className="line-main">
                <div className="line-name">{item.product_name}</div>
                <div className="line-sub">
                  كود {String(item.product_code).padStart(3, "0")} —{" "}
                  {formatEGPWithUnit(item.unit_price)} × {item.quantity}
                </div>
              </div>
              <div className="price" style={{ fontSize: 15 }}>
                {formatEGP(item.line_total)}
              </div>
            </div>
          ))}
          <div className="totals" style={{ marginTop: 14 }}>
            <div className="row">
              <span>المنتجات</span>
              <span>{formatEGPWithUnit(order.subtotal)}</span>
            </div>
            <div className="row">
              <span>الشحن</span>
              <span>{formatEGPWithUnit(order.shipping)}</span>
            </div>
            <div className="row grand">
              <span>الإجمالي</span>
              <span>{formatEGPWithUnit(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <h2>بيانات العميل</h2>
          <div style={{ fontSize: 14, lineHeight: 2 }}>
            <div>
              <b>{order.customer_name}</b>
            </div>
            <div>
              <a href={`tel:${order.phone}`} className="mono">
                {order.phone}
              </a>
            </div>
            <div>{order.governorate}</div>
            <div style={{ color: "var(--ink-soft)" }}>{order.address}</div>
            {order.notes ? (
              <div style={{ marginTop: 8, fontSize: 13, color: "var(--ink-soft)" }}>
                ملاحظات: {order.notes}
              </div>
            ) : null}
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="label" style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>
              الحالة الحالية
            </div>
            <div style={{ marginBlock: 8 }}>
              <span className={`badge ${order.status}`}>
                {statusLabel(order.status)}
              </span>
            </div>
            <form action={setOrderStatus} className="rowactions">
              <input type="hidden" name="id" value={order.id} />
              <select
                name="status"
                defaultValue={order.status}
                style={{
                  border: "1px solid var(--rule-strong)",
                  borderRadius: 4,
                  padding: "8px 10px",
                  fontSize: 13.5,
                  background: "#fff",
                }}
              >
                {orderStatuses.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
              <button className="btn btn-sm" type="submit">
                تحديث الحالة
              </button>
            </form>
            <a
              className="btn btn-tag btn-block"
              style={{ marginTop: 12 }}
              href={whatsappLink(
                `أهلاً ${order.customer_name}، بخصوص أوردر ${order.order_number} من متجر لقطة`,
              )}
              target="_blank"
              rel="noopener"
            >
              كلّم العميل على واتساب
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
