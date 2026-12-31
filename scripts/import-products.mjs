#!/usr/bin/env node
/**
 * استيراد كتالوج المنتجات الحقيقية (من صفقة) لمتجر لقطة.
 *
 * الاستخدام:
 *   node scripts/import-products.mjs --in /downloads/catalog.json \
 *        --out supabase/import_products.sql [--replace] [--dry-run]
 *
 * المدخلات: JSON (مصفوفة كائنات) أو CSV (بترويسة).
 * الأعمدة المفهومة (عربي أو إنجليزي):
 *   code / الكود        اختياري — لو مش موجود بيتولد 1..N بالترتيب
 *   name / الاسم        مطلوب
 *   category / القسم    مطلوب
 *   price / السعر       مطلوب — سعر البيع النهائي بالجنيه (زي ما جاي من الكتالوج)
 *   image_url / الصورة  رابط صورة أو مسار داخل /public
 *   condition / الحالة  اختياري (افتراضي: جديد)
 *   description / الوصف اختياري
 *   stock / المخزون     اختياري (افتراضي: 1)
 *   ships_by / مين بيشحن  اختياري: store | carrier — لو مش موجود بيتحدد من القسم
 *
 * المخرجات: ملف SQL فيه المعاملة كلها + select للتحقق. السكربت مابيكتبش في
 * الداتابيز بنفسه — الـ SQL بيتنفذ بعد المراجعة.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

const args = process.argv.slice(2);
function arg(name, fallback = "") {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
}
const has = (name) => args.includes(`--${name}`);

const inPath = arg("in");
const outPath = arg("out", "supabase/import_products.sql");
const replace = has("replace");
if (!inPath) {
  console.error("لازم --in <file>");
  process.exit(1);
}

/** الأقسام التقيلة بتتشحن عن طريق شركة شحن، والباقي المتجر بيشحنه بنفسه. */
const CARRIER_CATEGORIES = new Set([
  "أجهزة منزلية",
  "أدوات ومعدات",
  "حديقة ومسابح",
  "حديقة ومساج",
  "مطبخ وأدوات مائدة",
  "مستلزمات سيارات",
  "أثاث ومفروشات وديكور",
]);

const HEADER_MAP = {
  code: "code", "الكود": "code", "كود": "code", id: "code",
  name: "name", "الاسم": "name", "اسم المنتج": "name", title: "name",
  category: "category", "القسم": "category", "التصنيف": "category",
  price: "price", "السعر": "price", "سعر البيع": "price",
  image_url: "image_url", image: "image_url", "الصورة": "image_url", img: "image_url",
  condition: "condition", "الحالة": "condition",
  description: "description", "الوصف": "description",
  stock: "stock", "المخزون": "stock",
  ships_by: "ships_by", "مين بيشحن": "ships_by", shipping: "ships_by",
  slug: "slug",
};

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

function pick(rec, field) {
  for (const [header, mapped] of Object.entries(HEADER_MAP)) {
    if (mapped !== field) continue;
    if (rec[header] !== undefined && rec[header] !== null && String(rec[header]).trim() !== "") {
      return String(rec[header]).trim();
    }
  }
  return "";
}

const q = (v) => (v === null || v === undefined || v === "" ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const num = (v) => (v === "" || Number.isNaN(Number(v)) ? null : Number(v));

const seenCodes = new Set();
const seenSlugs = new Set();
const rows = [];
const problems = [];

records.forEach((rec, index) => {
  const name = pick(rec, "name");
  const category = pick(rec, "category");
  const price = num(pick(rec, "price"));
  if (!name) problems.push(`سطر ${index + 1}: بدون اسم`);
  if (!category) problems.push(`سطر ${index + 1}: بدون قسم`);
  if (price === null || price <= 0) problems.push(`سطر ${index + 1}: سعر غير صالح`);

  let code = num(pick(rec, "code"));
  if (!code) code = index + 1;
  while (seenCodes.has(code)) code += 1;
  seenCodes.add(code);

  let slug = pick(rec, "slug") || `p-${code}`;
  while (seenSlugs.has(slug)) slug = `${slug}-x`;
  seenSlugs.add(slug);

  const shipsRaw = pick(rec, "ships_by");
  const shipsBy =
    shipsRaw === "carrier" || shipsRaw === "store"
      ? shipsRaw
      : CARRIER_CATEGORIES.has(category)
        ? "carrier"
        : "store";

  rows.push({
    code,
    slug,
    name,
    category,
    price,
    condition: pick(rec, "condition") || "جديد",
    image_url: pick(rec, "image_url"),
    description: pick(rec, "description"),
    stock: num(pick(rec, "stock")) ?? 1,
    ships_by: shipsBy,
  });
});

if (problems.length) {
  console.error("الملف فيه مشاكل، مش هيتولد SQL:");
  for (const p of problems.slice(0, 20)) console.error(" - " + p);
  if (problems.length > 20) console.error(` ... و${problems.length - 20} كمان`);
  process.exit(2);
}

const values = rows
  .map(
    (r) =>
      `  (${r.code}, ${q(r.slug)}, ${q(r.name)}, ${q(r.description)}, ${r.price}, ${q(
        r.condition,
      )}, ${q(r.category)}, ${q(r.image_url)}, ${q(r.ships_by)}, ${r.stock})`,
  )
  .join(",\n");

const sql = `-- استيراد كتالوج المنتجات — ${new Date().toISOString().slice(0, 10)}
-- المصدر: ${inPath} (${rows.length} منتج)
begin;

${replace ? "-- شيل منتجات الديمو (الأوردرات محفوظة: order_items بيحفظ اسم وكود وسعر المنتج وقت البيع)\ndelete from public.products;\n" : ""}insert into public.products (code, slug, name, description, price, condition, category, image_url, ships_by, stock, is_active)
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

select count(*) as products, count(distinct category) as categories,
       count(*) filter (where ships_by = 'carrier') as by_carrier,
       count(*) filter (where image_url is null or image_url = '') as without_image
from public.products;
`;

writeFileSync(outPath, sql, "utf8");

const byCarrier = rows.filter((r) => r.ships_by === "carrier").length;
console.log(`اتولد ${outPath}`);
console.log(`منتجات: ${rows.length} | أقسام: ${new Set(rows.map((r) => r.category)).size} | شركة شحن: ${byCarrier} | المتجر: ${rows.length - byCarrier}`);
console.log(`بدون صورة: ${rows.filter((r) => !r.image_url).length}`);
console.log(replace ? "الوضع: استبدال منتجات الديمو" : "الوضع: إضافة/تحديث بالكود (من غير مسح)");
