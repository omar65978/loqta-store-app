import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AddToCart } from "@/components/add-to-cart";
import { formatEGP, shipsByLabel, storeConfig, whatsappLink } from "@/lib/config";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("code", Number(code))
    .maybeSingle();

  if (!data) notFound();
  const product = data as Product;

  return (
    <div className="shell">
      <div style={{ paddingTop: 14, fontSize: 13, color: "var(--ink-soft)" }}>
        <Link href="/">الرئيسية</Link> / {product.category} / كود{" "}
        {String(product.code).padStart(3, "0")}
      </div>

      <div className="pdp">
        <div className="pdp-media">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="empty">بدون صورة</div>
          )}
        </div>

        <div>
          <span className="code">كود {String(product.code).padStart(3, "0")}</span>
          <h1>{product.name}</h1>
          <div className="pdp-price">
            {formatEGP(product.price)} <small style={{ fontSize: 14 }}>جنيه</small>
          </div>
          <div className="pdp-meta">
            <span className="cond">{product.category}</span>
            {product.condition ? <span className="cond">{product.condition}</span> : null}
            <span className="cond">
              {product.stock > 0 ? "متوفر" : "اطلب للتأكيد"}
            </span>
            <span className="cond ships">بيتشحن: {shipsByLabel(product.ships_by)}</span>
          </div>

          {product.description ? (
            <p style={{ fontSize: 14.5, lineHeight: 1.9, color: "var(--ink-soft)" }}>
              {product.description}
            </p>
          ) : null}

          <div className="pdp-actions">
            <AddToCart
              line={{
                code: product.code,
                name: product.name,
                price: product.price,
                image: product.image_url,
              }}
            />
            <a
              className="btn btn-ghost"
              href={whatsappLink(
                `مرحبا، عايز أستفسر عن كود ${String(product.code).padStart(3, "0")} — ${product.name}`,
              )}
              target="_blank"
              rel="noopener"
            >
              اسأل على واتساب
            </a>
          </div>

          <div className="note">
            <b>{storeConfig.payment.label}</b> — {storeConfig.payment.note}
            <br />
            الشحن: {formatEGP(storeConfig.shipping.zones[0].cost)} جنيه للقاهرة
            والجيزة والقليوبية والدلتا، و
            {formatEGP(storeConfig.shipping.zones[1].cost)} جنيه لباقي المحافظات.
            الاستلام من بنها أو كفر شكر مجاناً.
            <br />
            <span style={{ color: "var(--ink)" }}>
              الشحن على حسب السلعة — المنتج ده بيتشحن عن طريق:{" "}
              <b>{shipsByLabel(product.ships_by)}</b>.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
