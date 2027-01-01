import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatEGP, formatEGPWithUnit, statusLabel } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const supabase = await createClient();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [ordersCount, newCount, todayOrders, productsCount, recent] =
    await Promise.all([
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("orders")
        .select("total")
        .gte("created_at", startOfDay.toISOString()),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase
        .from("orders")
        .select("id, order_number, customer_name, phone, total, status, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

  const todayRows = todayOrders.data ?? [];
  const todayTotal = todayRows.reduce(
    (sum, row: any) => sum + Number(row.total ?? 0),
    0,
  );

  return (
    <>
      <div className="adminhead">
        <h1>نظرة عامة</h1>
        <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
          آخر تحديث {new Date().toLocaleString("ar-EG")}
        </span>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="label">إجمالي الأوردرات</div>
          <div className="value">{ordersCount.count ?? 0}</div>
          <div className="sub">كل الأوردرات المسجلة</div>
        </div>
        <div className="stat">
          <div className="label">أوردرات جديدة</div>
          <div className="value">{newCount.count ?? 0}</div>
          <div className="sub">مستنية تأكيد</div>
        </div>
        <div className="stat">
          <div className="label">مبيعات النهاردة</div>
          <div className="value">{formatEGP(todayTotal)}</div>
          <div className="sub">{todayRows.length} أوردر النهاردة</div>
        </div>
        <div className="stat">
          <div className="label">المنتجات</div>
          <div className="value">{productsCount.count ?? 0}</div>
          <div className="sub">كل المنتجات في الكتالوج</div>
        </div>
      </div>

      <div className="adminhead">
        <h1 style={{ fontSize: 18 }}>آخر الأوردرات</h1>
        <Link className="btn btn-sm" href="/admin/orders">
          كل الأوردرات
        </Link>
      </div>

      <div className="tablewrap">
        <table className="data">
          <thead>
            <tr>
              <th>رقم الأوردر</th>
              <th>العميل</th>
              <th>الموبايل</th>
              <th>الإجمالي</th>
              <th>الحالة</th>
              <th>التاريخ</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(recent.data ?? []).map((order: any) => (
              <tr key={order.id}>
                <td className="mono">{order.order_number}</td>
                <td>{order.customer_name}</td>
                <td className="mono">{order.phone}</td>
                <td>{formatEGPWithUnit(order.total)}</td>
                <td>
                  <span className={`badge ${order.status}`}>
                    {statusLabel(order.status)}
                  </span>
                </td>
                <td style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>
                  {new Date(order.created_at).toLocaleString("ar-EG")}
                </td>
                <td>
                  <Link className="btn btn-ghost btn-sm" href={`/admin/orders/${order.id}`}>
                    تفاصيل
                  </Link>
                </td>
              </tr>
            ))}
            {(recent.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: 24 }}>
                  مفيش أوردرات لسه.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
