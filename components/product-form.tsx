import { saveProduct } from "@/app/admin/actions";
import { storeConfig } from "@/lib/config";
import type { Product } from "@/lib/types";

const categories = [
  "إلكترونيات وموبايلات",
  "كمبيوتر وإكسسوارات",
  "أجهزة منزلية",
  "مطبخ وأدوات مائدة",
  "مستلزمات أطفال",
  "ألعاب أطفال",
  "أدوات ومعدات",
  "رياضة ولياقة",
  "أزياء وشنط وأحذية",
  "مستلزمات سيارات",
  "صوتيات",
  "حديقة ومسابح",
  "عطور وعناية شخصية",
  "ساعات",
  "أثاث ومفروشات وديكور",
];

export function ProductForm({ product }: { product?: Product }) {
  return (
    <form action={saveProduct} className="panel" style={{ maxWidth: 720 }}>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid2">
        <div className="field">
          <label htmlFor="code">كود المنتج</label>
          <input
            id="code"
            name="code"
            type="number"
            defaultValue={product?.code ?? ""}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="price">السعر (جنيه)</label>
          <input
            id="price"
            name="price"
            type="number"
            step="1"
            defaultValue={product?.price ?? ""}
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="name">اسم المنتج</label>
        <input id="name" name="name" defaultValue={product?.name ?? ""} required />
      </div>

      <div className="grid2">
        <div className="field">
          <label htmlFor="category">القسم</label>
          <select
            id="category"
            name="category"
            defaultValue={product?.category ?? storeConfig.name}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="condition">الحالة</label>
          <input
            id="condition"
            name="condition"
            defaultValue={product?.condition ?? "جديد"}
          />
        </div>
      </div>

      <div className="grid2">
        <div className="field">
          <label htmlFor="stock">المخزون</label>
          <input
            id="stock"
            name="stock"
            type="number"
            defaultValue={product?.stock ?? 1}
          />
        </div>
        <div className="field">
          <label htmlFor="ships_by">مين بيشحن المنتج</label>
          <select
            id="ships_by"
            name="ships_by"
            defaultValue={
              product?.ships_by ?? storeConfig.fulfillment.defaultShipsBy
            }
          >
            <option value="store">{storeConfig.fulfillment.labels.store}</option>
            <option value="carrier">
              {storeConfig.fulfillment.carrierName
                ? `${storeConfig.fulfillment.labels.carrier} — ${storeConfig.fulfillment.carrierName}`
                : storeConfig.fulfillment.labels.carrier}
            </option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="image_url">رابط الصورة</label>
          <input
            id="image_url"
            name="image_url"
            defaultValue={product?.image_url ?? ""}
            placeholder="/products/001.jpg أو رابط كامل"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="description">الوصف (اختياري)</label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
        />
      </div>

      <label className="radio" style={{ marginBottom: 14 }}>
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={product?.is_active ?? true}
        />
        ظاهر في المتجر
      </label>

      <button className="btn" type="submit">
        {product ? "حفظ التعديلات" : "إضافة المنتج"}
      </button>
    </form>
  );
}
