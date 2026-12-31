"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { formatEGP, storeConfig } from "@/lib/config";
import type { Product, ShippingZone } from "@/lib/types";

const bands = [
  { key: "all", label: "كل الأسعار", min: 0, max: Infinity },
  { key: "b1", label: "أقل من 2,000", min: 0, max: 1999 },
  { key: "b2", label: "2,000 – 5,000", min: 2000, max: 4999 },
  { key: "b3", label: "5,000 – 10,000", min: 5000, max: 9999 },
  { key: "b4", label: "10,000 – 20,000", min: 10000, max: 19999 },
  { key: "b5", label: "أكثر من 20,000", min: 20000, max: Infinity },
];

const sortOptions = [
  { key: "code-asc", label: "الأقدم (كود 001 →)" },
  { key: "code-desc", label: "الأحدث" },
  { key: "price-asc", label: "الأرخص أولاً" },
  { key: "price-desc", label: "الأغلى أولاً" },
];

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" width="18" height="18">
      <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
    </svg>
  );
}

export function Storefront({
  products,
  zones,
}: {
  products: Product[];
  zones: ShippingZone[];
}) {
  const { add } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState("code-asc");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((product) => product.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "ar"));
  }, [products]);

  const visible = useMemo(() => {
    const selectedBand = bands.find((item) => item.key === band) ?? bands[0];
    const term = query.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        String(product.code).includes(term) ||
        product.category.toLowerCase().includes(term);
      const matchesCategory = category === "all" || product.category === category;
      const matchesBand =
        product.price >= selectedBand.min && product.price <= selectedBand.max;
      return matchesQuery && matchesCategory && matchesBand;
    });

    const sorted = [...filtered];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "code-desc") sorted.sort((a, b) => b.code - a.code);
    else sorted.sort((a, b) => a.code - b.code);
    return sorted;
  }, [products, query, category, band, sort]);

  const activeCount =
    (category !== "all" ? 1 : 0) +
    (band !== "all" ? 1 : 0) +
    (query.trim() ? 1 : 0) +
    (sort !== "code-asc" ? 1 : 0);

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setBand("all");
    setSort("code-asc");
  }

  const cheapest = products.reduce(
    (min, product) => (product.price < min ? product.price : min),
    products[0]?.price ?? 0,
  );
  const nearZone = zones.find((zone) => zone.id === "near");
  const farZone = zones.find((zone) => zone.id === "other");

  return (
    <>
      <div className="filterbar">
        <div className="shell filterbar-inner">
          <button
            className="filterbtn"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="filters-sheet"
          >
            <FilterIcon />
            <span>فلترة</span>
            {activeCount > 0 ? (
              <span className="filterbadge">{activeCount}</span>
            ) : null}
          </button>
          <span className="count">{visible.length} منتج</span>
          {activeCount > 0 ? (
            <button className="filterclear" onClick={resetFilters}>
              امسح الفلاتر
            </button>
          ) : null}
        </div>
      </div>

      <button
        className="filterfab"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="filters-sheet"
      >
        <FilterIcon />
        <span>فلترة</span>
        {activeCount > 0 ? <span className="filterbadge">{activeCount}</span> : null}
      </button>

      {open ? (
        <div className="sheet-overlay" onClick={() => setOpen(false)}>
          <aside
            id="filters-sheet"
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="فلترة النتائج"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="sheet-head">
              <h2>فلترة النتائج</h2>
              <button
                className="sheet-close"
                onClick={() => setOpen(false)}
                aria-label="إغلاق"
              >
                ✕
              </button>
            </header>

            <div className="sheet-body">
              <div className="field">
                <label htmlFor="filter-q">بحث</label>
                <input
                  id="filter-q"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="دوّر بالاسم أو بكود المنتج…"
                />
              </div>

              <div className="field">
                <label htmlFor="filter-sort">الترتيب</label>
                <select
                  id="filter-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  {sortOptions.map((option) => (
                    <option key={option.key} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>الأقسام</label>
                <div className="chips">
                  <button
                    className="chip"
                    aria-pressed={category === "all"}
                    onClick={() => setCategory("all")}
                  >
                    كل الأقسام
                  </button>
                  {categories.map((item) => (
                    <button
                      key={item}
                      className="chip"
                      aria-pressed={category === item}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label>السعر</label>
                <div className="chips">
                  {bands.map((item) => (
                    <button
                      key={item.key}
                      className="chip"
                      aria-pressed={band === item.key}
                      onClick={() => setBand(item.key)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <footer className="sheet-foot">
              <button className="btn btn-ghost" onClick={resetFilters}>
                امسح
              </button>
              <button className="btn" onClick={() => setOpen(false)}>
                عرض {visible.length} منتج
              </button>
            </footer>
          </aside>
        </div>
      ) : null}

      <div className="shell gridwrap">
        <div className="factsline">
          <span>
            <b>{products.length}</b> منتج معلن
          </span>
          <span>
            أرخص حاجة <b>{formatEGP(cheapest)}</b> جنيه
          </span>
          <span>
            شحن {nearZone ? formatEGP(nearZone.cost) : "200"} جنيه للقاهرة والجيزة
            والقليوبية والدلتا
          </span>
          <span>شحن {farZone ? formatEGP(farZone.cost) : "400"} جنيه لباقي المحافظات</span>
          <span>الدفع عند الاستلام</span>
        </div>

        {visible.length === 0 ? (
          <div className="empty">
            مفيش منتج مطابق. جرّب كلمة تانية أو شيل الفلاتر.
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-ghost" onClick={resetFilters}>
                شيل الفلاتر
              </button>
            </div>
          </div>
        ) : (
          <div className="grid">
            {visible.map((product) => (
              <article className="card" key={product.id}>
                <Link href={`/p/${product.code}`} className="thumb">
                  {product.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.image_url} alt={product.name} loading="lazy" />
                  ) : (
                    <span style={{ color: "var(--ink-soft)", fontSize: 13 }}>
                      بدون صورة
                    </span>
                  )}
                </Link>
                <div className="cardbody">
                  <span className="code">كود {String(product.code).padStart(3, "0")}</span>
                  <Link href={`/p/${product.code}`} className="pname">
                    {product.name}
                  </Link>
                  <span className="pcat">{product.category}</span>
                  <div className="prow">
                    <span className="price">
                      {formatEGP(product.price)}
                      <small>جنيه</small>
                    </span>
                    {product.condition ? (
                      <span className="cond">{product.condition}</span>
                    ) : null}
                  </div>
                  <button
                    className="btn btn-sm btn-block"
                    onClick={() =>
                      add({
                        code: product.code,
                        name: product.name,
                        price: product.price,
                        image: product.image_url,
                      })
                    }
                  >
                    ضيف للسلة
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="note storenote">
          <span>
            الأسعار بتتأكد على واتساب قبل الشحن. الاستلام من بنها أو كفر شكر
            مجاناً، والتوصيل لكل المحافظات.
          </span>
          <a
            className="btn btn-tag"
            href={`https://wa.me/${storeConfig.whatsapp.number}`}
            target="_blank"
            rel="noopener"
          >
            <span className="num">{storeConfig.whatsapp.display}</span>
          </a>
        </div>
      </div>
    </>
  );
}
