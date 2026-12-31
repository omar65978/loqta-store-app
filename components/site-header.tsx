"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";
import { storeConfig, whatsappLink } from "@/lib/config";

export function SiteHeader() {
  const { count } = useCart();

  return (
    <header className="board">
      <div className="shell">
        <div className="boardgrid">
          <Link href="/" className="brandblock">
            <span className="logo" aria-hidden="true">
              <svg viewBox="0 0 64 64" role="img">
                <path
                  d="M50 33.5 33.5 50a4.6 4.6 0 0 1-6.5 0L13.4 36.4A4.6 4.6 0 0 1 12 33.2V17.6A4.6 4.6 0 0 1 16.6 13h15.6c1.2 0 2.4.5 3.2 1.4L50 29a3.2 3.2 0 0 1 0 4.5z"
                  fill="#0e3a2e"
                />
                <circle cx="23" cy="24" r="4.2" fill="#f2b705" />
              </svg>
            </span>
            <span className="brandtext">
              <span className="brandname">{storeConfig.name}</span>
              <span className="brandtag">{storeConfig.tagline}</span>
            </span>
          </Link>

          <div className="boardside">
            <p className="lede">{storeConfig.description}</p>
            <div className="boardline">
              <span className="item">الدفع عند الاستلام</span>
              <span className="item">توصيل لكل المحافظات</span>
              <span className="item">
                واتساب <b className="num">{storeConfig.whatsapp.display}</b>
              </span>
              <a
                className="topwa"
                href={whatsappLink("مرحبا، عندي استفسار عن منتج في متجر لقطة")}
                target="_blank"
                rel="noopener"
              >
                كلّمنا على واتساب
              </a>
              <Link className="cartbtn" href="/cart">
                <span>السلة</span>
                <span className="cartcount">{count}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
