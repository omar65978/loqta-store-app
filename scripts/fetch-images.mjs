#!/usr/bin/env node
/**
 * تنزيل صور المنتجات محليًا وتحديث الكتالوج بمسارات محلية.
 *
 *   node scripts/fetch-images.mjs --in /downloads/catalog.json \
 *        --out /tmp/catalog-local.json --dir public/products
 *
 * - بيحاول ينزل كل صورة، ويحفظها بالكود: <dir>/<code>.<ext>
 * - اللي بينجح بيتكتب في الكتالوج كـ /products/<code>.<ext>
 * - اللي بيفشل بياخد image_url فاضي، والمنتج بيظهر بحرف الاسم الأول في المتجر
 * - بيطبع العدد بس (نجح/فشل)، وملف تقرير جانب /tmp/images-report.json
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const args = process.argv.slice(2);
const arg = (n, d = "") => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};

const inPath = arg("in");
const outPath = arg("out", "/tmp/catalog-local.json");
const dir = arg("dir", "public/products");
if (!inPath) {
  console.error("لازم --in <catalog.json>");
  process.exit(1);
}

const catalog = JSON.parse(readFileSync(inPath, "utf8"));
mkdirSync(dir, { recursive: true });

const report = { ok: 0, failed: [], skipped: 0 };

function extFrom(url, contentType) {
  const fromUrl = extname(new URL(url, "https://x").pathname).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"].includes(fromUrl)) return fromUrl;
  if (contentType?.includes("png")) return ".png";
  if (contentType?.includes("webp")) return ".webp";
  if (contentType?.includes("avif")) return ".avif";
  if (contentType?.includes("gif")) return ".gif";
  return ".jpg";
}

let index = 0;
for (const item of catalog) {
  index += 1;
  const code = Number(item.code) || index;
  const url = String(item.image_url || item.image || "").trim();
  if (!url) {
    item.image_url = "";
    report.skipped += 1;
    continue;
  }
  if (url.startsWith("/products/")) {
    // محلي بالفعل
    item.image_url = url;
    report.skipped += 1;
    continue;
  }
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; LoqtaCatalog/1.0)" },
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1024) throw new Error(`صورة صغيرة (${buf.length} بايت)`);
    const ext = extFrom(url, res.headers.get("content-type"));
    const name = `${String(code).padStart(3, "0")}${ext}`;
    const target = join(dir, name);
    if (existsSync(target)) {
      item.image_url = `/products/${name}`;
      report.ok += 1;
      continue;
    }
    writeFileSync(target, buf);
    item.image_url = `/products/${name}`;
    report.ok += 1;
  } catch (error) {
    item.image_url = "";
    report.failed.push({ code, url, error: String(error.message || error) });
  }
  await new Promise((r) => setTimeout(r, 250));
}

writeFileSync(outPath, JSON.stringify(catalog, null, 2), "utf8");
writeFileSync("/tmp/images-report.json", JSON.stringify(report, null, 2), "utf8");

console.log(`صور اتنزلت: ${report.ok}`);
console.log(`فشلت: ${report.failed.length}`);
console.log(`بدون رابط من الأصل: ${report.skipped}`);
console.log(`الكتالوج المحدّث: ${outPath}`);
