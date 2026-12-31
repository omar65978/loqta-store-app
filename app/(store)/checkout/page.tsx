import { createClient } from "@/lib/supabase/server";
import { CheckoutForm } from "@/components/checkout-form";
import type { ShippingZone } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "إتمام الأوردر — متجر لقطة" };

export default async function CheckoutPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("shipping_zones").select("*").order("sort_order");
  const zones = (data ?? []) as ShippingZone[];

  return (
    <div className="shell page">
      <div className="pagehead">
        <h1>إتمام الأوردر</h1>
        <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
          الدفع عند الاستلام — مفيش دفع أونلاين
        </span>
      </div>
      <CheckoutForm zones={zones} />
    </div>
  );
}
