import Link from "next/link";
import { ProductForm } from "@/components/product-form";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <>
      <div className="adminhead">
        <h1>منتج جديد</h1>
        <Link className="btn btn-ghost btn-sm" href="/admin/products">
          رجوع
        </Link>
      </div>
      <ProductForm />
    </>
  );
}
