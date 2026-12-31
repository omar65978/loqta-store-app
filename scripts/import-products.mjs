#!/usr/bin/env node
/**
 * استيراد منتجات على دفعات (batches) لمتجر لقطة — ملف SQL لكل دفعة.
 *
 *   node scripts/import-products.mjs --in /downloads/verified_batch1.json \
 *        --out supabase/import_batch1.sql --batch 1 --size 50
 *
 * المدخلات: JSON (مصفوفة) أو CSV. كل صف لازم يكون فيه: الاسم، القسم، سعر البيع
 * النهائي المؤكد، والصورة (رابط أو مسار محلي /products/xxx.jpg).
 *
 * السعر: بيقرأ أول حقل موجود من دول بالترتيب:
 *   sell_price_verified, verified_sell_price, verified_price, sell_price
 * (أو الحقل اللي تحدده بـ --price-field). أي صف من غير سعر موجب بيتستبعد.
 *
 * الكود: ثابت لكل منتج = ترتيبه في الملف (1..N). عشان كده الدفعات المختلفة
 * بتحافظ على نفس الأكواد ومابتتصادمش.
 *
 * الدفعة: --batch 1 --size 50 معناها أول 50 صف. الدفعة 2 = الصفوف 51..100.
 * السكربت مابيمسحش أي منتج تاني: بيعمل upsert بالكود بس.
 *
 * الوصف: لو مفيش وصف، بيتولّد سطر قصير من الاسم والقسم (أو --no-desc).
 *
 * --clear-demo: في أول دفعة بس — بيمسح الـ26 منتج ديمو (كود 1..26) قبل الإدخال.
 * الأوردرات الديمو مش بتتأثر (order_items بيحفظ اسم وكود وسعر المنتج وقت البيع).
 *
 * أعمدة الملف: بيقبل أسماء متعددة لكل حقل (name/product_name/الاسم، category/القسم،
 * image/image_url/الصورة، والسعر بأي اسم من أسماء السعر). لو عمود أساسي مش موجود
 * في الملف، بيوقف ويقول اسمه الناقص بدل ما يستورد صفوف ناقصة.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

const args = process.argv.slice(2);
const arg = (n, d = "") => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
const has = (n) => args.includes(`--${n}`);

const inPath = arg("in");
const outPath = arg("out", "supabase/import_batch.sql");
const batch = Number(arg("batch", "1"));
const size = Number(arg("size", "50"));
const priceField = arg("price-field", "");
const wantDesc = !has("no-desc");
const defaultStock = Number(arg("stock", "1"));
const clearDemo = has("clear-demo");

if (!inPath) {
  console.error("لازم --in <file>");
  process.exit(1);
}

const CARRIER_CATEGORIES = new Set([
  "أجهزة منزلية",
  "أدوات ومعدات",
  "حديقة ومسابح",
  "حديقة ومساج",
  "مطبخ وأدوات مائدة",
  "مستلزمات سيارات",
  "أثاث ومفروشات وديكور",
]);

const CONDITION_MAP = {
  new: "جديد",
  used: "مستعمل",
  "open box": "علبة مفتوحة",
  "open-box": "علبة مفتوحة",
  refurbished: "مجدد",
};

const PRICE_FIELDS = priceField
  ? [priceField]
  : ["sell_price_verified", "verified_sell_price", "verified_price", "sell_price"];

const HEADER_MAP = {
  code: "code", "الكود": "code", "كود": "code", sku: "code", id: "code",
  name: "name", product_name: "name", title: "name", "الاسم": "name", "اسم المنتج": "name",
  category: "category", cat: "category", "القسم": "category", "التصنيف": "category",
  image_url: "image_url", image: "image_url", img: "image_url", photo: "image_url",
  "الصورة": "image_url", "رابط الصورة": "image_url",
  condition: "condition", "الحالة": "condition",
  description: "description", desc: "description", "الوصف": "description",
  stock: "stock", qty: "stock", "المخزون": "stock",
  ships_by: "ships_by", "مين بيشحن": "ships_by", shipping: "ships_by",
  slug: "slug",
};

const REQUIRED = { name: ["name", "product_name", "title", "الاسم", "اسم المنتج"],
  category: ["category", "cat", "القسم", "التصنيف"],
  image_url: ["image_url", "image", "img", "photo", "الصورة", "رابط الصورة"] };

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  const header = rows.shift().map((h) => h.trim());
  return rows
    .filter((r) => r.some((c) => c.trim() !== ""))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}

const raw = readFileSync(inPath, "utf8");
const records = extname(inPath).toLowerCase() === ".csv" ? parseCsv(raw) : JSON.parse(raw);
if (!Array.isArray(records)) {
  console.error("الملف لازم يكون مصفوفة منتجات");
  process.exit(1);
}

// فحص وجود الأعمدة المطلوبة في الملف (مش في كل صف) — قبل أي استيراد
function checkColumns() {
  const sample = records[0] || {};
  const headers = Object.keys(sample);
  const missing = [];
  for (const [field, aliases] of Object.entries(REQUIRED)) {
    const present = headers.some((h) => aliases.includes(h.trim()));
    if (!present) missing.push(`${field} (${aliases.join(" / ")})`);
  }
  const pricePresent = PRICE_FIELDS.some((f) => headers.includes(f));
  if (!pricePresent) missing.push(`السعر (${PRICE_FIELDS.join(" / ")})`);
  return missing;
}

const missingColumns = checkColumns();
if (missingColumns.length) {
  console.error("الملف ناقصه أعمدة، مش هستورد أي صف:");
  for (const m of missingColumns) console.error(" - " + m);
  console.error("الأعمدة اللي في الملف: " + Object.keys(records[0] || {}).join(", "));
  process.exit(3);
}

const pickMapped = (rec, field) => {
  for (const [header, mapped] of Object.entries(HEADER_MAP)) {
    if (mapped !== field) continue;
    const v = rec[header];
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
  }
  return "";
};

const pickPrice = (rec) => {
  for (const f of PRICE_FIELDS) {
    const v = rec[f];
    if (v === undefined || v === null || String(v).trim() === "") continue;
    const n = Number(String(v).replace(/[^\d.]/g, ""));
    if (Number.isFinite(n) && n > 0) return { value: n, field: f };
  }
  return null;
};

const q = (v) => (v === null || v === undefined || v === "" ? "null" : `'${String(v).replace(/'/g, "''")}'`);

/** وصف قصير مبني على الاسم والقسم — مفيش أي مواصفة مخترعة. */
function makeDescription(name, category, code) {
  const templates = [
    `${name} — من قسم ${category} في متجر لقطة. السعر معلن بالكامل ومفيش رسوم مخفية، والدفع عند الاستلام مع توصيل لكل محافظات مصر.`,
    `${name}، واحد من اختيارات قسم ${category}. بنعرضه بسعره النهائي، وتقدر تستلمه في بيتك والدفع عند الاستلام.`,
    `${name} ضمن ${category} — منتج بكود وسعر معلن، والشحن لكل المحافظات مع إمكانية الاستلام من بنها أو كفر شكر.`,
    `${name} من ${category}. لو محتاج تفاصيل أكتر قبل ما تطلب، كلّمنا على واتساب وهنرد عليك.`,
  ];
  return templates[code % templates.length];
}

const start = (batch - 1) * size;
const slice = records.slice(start, start + size);

const rows = [];
const skipped = { noPrice: [], noName: [], noCategory: [] };

slice.forEach((rec, i) => {
  const index = start + i;
  const code = Number(rec.code) || index + 1;
  const name = pickMapped(rec, "name") || String(rec.name || "").trim();
  const category = pickMapped(rec, "category") || String(rec.category || "").trim();
  const price = pickPrice(rec);
  if (!name) return skipped.noName.push(code);
  if (!category) return skipped.noCategory.push(code);
  if (!price) return skipped.noPrice.push({ code, name });

  const image = pickMapped(rec, "image_url") || String(rec.image || "").trim();
  const shipsRaw = pickMapped(rec, "ships_by");
  const shipsBy =
    shipsRaw === "carrier" || shipsRaw === "store"
      ? shipsRaw
      : CARRIER_CATEGORIES.has(category) ? "carrier" : "store";
  const description = pickMapped(rec, "description") || (wantDesc ? makeDescription(name, category, code) : "");

  rows.push({
    code,
    slug: pickMapped(rec, "slug") || `p-${code}`,
    name,
    description,
    price: price.value,
    condition:
      CONDITION_MAP[(pickMapped(rec, "condition") || "").toLowerCase()] ||
      pickMapped(rec, "condition") ||
      "جديد",
    category,
    image_url: image,
    ships_by: shipsBy,
    stock: Number(pickMapped(rec, "stock") || defaultStock),
    priceField: price.field,
  });
});

const totalBatches = Math.ceil(records.length / size);
const values = rows
  .map(
    (r) =>
      `  (${r.code}, ${q(r.slug)}, ${q(r.name)}, ${q(r.description)}, ${r.price}, ${q(r.condition)}, ${q(
        r.category,
      )}, ${q(r.image_url)}, ${q(r.ships_by)}, ${r.stock}, true)`,
  )
  .join(",\n");

const sql = rows.length
  ? `-- دفعة ${batch} من ${totalBatches} — ${rows.length} منتج (الصفوف ${start + 1}..${start + slice.length})
-- المصدر: ${inPath}
begin;

${clearDemo ? "-- استبدال منتجات الديمو (26 منتج بكود 1..26) — الأوردرات محفوظة في order_items\ndelete from public.products where code between 1 and 26;\n" : ""}insert into public.products (code, slug, name, description, price, condition, category, image_url, ships_by, stock, is_active)
values
${values}
on conflict (code) do update set
  slug = excluded.slug,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  condition = excluded.condition,
  category = excluded.category,
  image_url = excluded.image_url,
  ships_by = excluded.ships_by,
  stock = excluded.stock,
  is_active = true,
  updated_at = now();

commit;

select count(*) as products, min(code) as min_code, max(code) as max_code from public.products;
`
  : "-- مفيش صفوف صالحة في الدفعة دي\n";

writeFileSync(outPath, sql, "utf8");
writeFileSync(
  outPath.replace(/\.sql$/, "") + ".manifest.json",
  JSON.stringify(
    { batch, size, source: inPath, codes: rows.map((r) => r.code), skipped, totalRecords: records.length, totalBatches },
    null,
    2,
  ),
  "utf8",
);

const byCarrier = rows.filter((r) => r.ships_by === "carrier").length;
console.log(`دفعة ${batch}/${totalBatches} — صفوف ${start + 1}..${start + slice.length} من ${records.length}`);
console.log(`هيتستورد: ${rows.length} | شركة شحن: ${byCarrier} | المتجر: ${rows.length - byCarrier}`);
console.log(`اتخطى: بدون سعر ${skipped.noPrice.length} | بدون اسم ${skipped.noName.length} | بدون قسم ${skipped.noCategory.length}`);
console.log(`بدون صورة: ${rows.filter((r) => !r.image_url).length}`);
console.log(`SQL: ${outPath}`);
console.log(`المانيفست: ${outPath.replace(/\.sql$/, "")}.manifest.json`);
if (skipped.noPrice.length) {
  console.log("أول 5 بدون سعر:", skipped.noPrice.slice(0, 5).map((r) => `${r.code} ${r.name.slice(0, 30)}`).join(" | "));
}
