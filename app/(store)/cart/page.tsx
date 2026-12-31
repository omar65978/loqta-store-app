import { CartView } from "@/components/cart-view";

export const metadata = { title: "السلة — متجر لقطة" };

export default function CartPage() {
  return (
    <div className="shell page">
      <div className="pagehead">
        <h1>سلة المشتريات</h1>
      </div>
      <CartView />
    </div>
  );
}
