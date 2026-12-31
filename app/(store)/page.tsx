import { createClient } from "@/lib/supabase/server";
import { Storefront } from "@/components/storefront";
import type { Product, ShippingZone } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();

  const [productsResult, zonesResult] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("code", { ascending: true }),
    supabase.from("shipping_zones").select("*").order("sort_order"),
  ]);

  const products = (productsResult.data ?? []) as Product[];
  const zones = (zonesResult.data ?? []) as ShippingZone[];

  return (
    <>
      {productsResult.error ? (
        <div className="shell" style={{ paddingTop: 20 }}>
          <div className="alert err">
            تعذّر تحميل المنتجات من قاعدة البيانات: {productsResult.error.message}
          </div>
        </div>
      ) : null}
      <Storefront products={products} zones={zones} />
    </>
  );
}
