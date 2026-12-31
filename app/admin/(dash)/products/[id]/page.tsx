import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!product) notFound();

  return (
    <>
      <div className="adminhead">
        <h1>تعديل منتج — كود {String(product.code).padStart(3, "0")}</h1>
        <Link className="btn btn-ghost btn-sm" href="/admin/products">
          رجوع
        </Link>
      </div>
      <ProductForm product={product} />
    </>
  );
}
