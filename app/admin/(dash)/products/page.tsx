import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatEGP, formatEGPWithUnit, shipsByLabel } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, code, name, category, price, stock, is_active, ships_by")
    .order("code", { ascending: true });

  return (
    <>
      <div className="adminhead">
        <h1>المنتجات</h1>
        <Link className="btn btn-sm" href="/admin/products/new">
          + منتج جديد
        </Link>
      </div>

      <div className="tablewrap">
        <table className="data">
          <thead>
            <tr>
              <th>الكود</th>
              <th>الاسم</th>
              <th>القسم</th>
              <th>السعر</th>
              <th>المخزون</th>
              <th>مين بيشحن</th>
              <th>ظاهر</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((product: any) => (
              <tr key={product.id}>
                <td className="mono">{String(product.code).padStart(3, "0")}</td>
                <td style={{ maxWidth: 380 }}>{product.name}</td>
                <td style={{ fontSize: 12.5 }}>{product.category}</td>
                <td>{formatEGPWithUnit(product.price)}</td>
                <td>{product.stock}</td>
                <td style={{ fontSize: 12.5 }}>{shipsByLabel(product.ships_by)}</td>
                <td>{product.is_active ? "أيوة" : "لأ"}</td>
                <td>
                  <Link
                    className="btn btn-ghost btn-sm"
                    href={`/admin/products/${product.id}`}
                  >
                    تعديل
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
