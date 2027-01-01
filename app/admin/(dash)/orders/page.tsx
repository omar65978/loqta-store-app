import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatEGP, formatEGPWithUnit, orderStatuses, statusLabel } from "@/lib/config";
import { setOrderStatus } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = status && status !== "all" ? status : "all";

  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select("id, order_number, customer_name, phone, governorate, total, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (active !== "all") query = query.eq("status", active);

  const { data: orders } = await query;

  return (
    <>
      <div className="adminhead">
        <h1>الأوردرات</h1>
        <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
          {orders?.length ?? 0} أوردر
        </span>
      </div>

      <div className="filterbar">
        <Link
          className="chip"
          aria-pressed={active === "all"}
          href="/admin/orders"
        >
          الكل
        </Link>
        {orderStatuses.map((item) => (
          <Link
            key={item.key}
            className="chip"
            aria-pressed={active === item.key}
            href={`/admin/orders?status=${item.key}`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="tablewrap">
        <table className="data">
          <thead>
            <tr>
              <th>رقم الأوردر</th>
              <th>العميل</th>
              <th>الموبايل</th>
              <th>المحافظة</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th>تغيير الحالة</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(orders ?? []).map((order: any) => (
              <tr key={order.id}>
                <td className="mono">{order.order_number}</td>
                <td>{order.customer_name}</td>
                <td className="mono">{order.phone}</td>
                <td style={{ fontSize: 12.5 }}>{order.governorate}</td>
                <td>{formatEGPWithUnit(order.total)}</td>
                <td>
                  <span className={`badge ${order.status}`}>
                    {statusLabel(order.status)}
                  </span>
                </td>
                <td>
                  <form action={setOrderStatus} className="rowactions">
                    <input type="hidden" name="id" value={order.id} />
                    <select
                      name="status"
                      defaultValue={order.status}
                      style={{
                        border: "1px solid var(--rule-strong)",
                        borderRadius: 4,
                        padding: "5px 8px",
                        fontSize: 12.5,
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
                      حفظ
                    </button>
                  </form>
                </td>
                <td>
                  <Link className="btn btn-ghost btn-sm" href={`/admin/orders/${order.id}`}>
                    تفاصيل
                  </Link>
                </td>
              </tr>
            ))}
            {(orders ?? []).length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: 24 }}>
                  مفيش أوردرات بالحالة دي.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
