import Link from "next/link";
import { storeConfig, whatsappLink } from "@/lib/config";

export default function SiteFooter() {
  return (
    <footer className="sitefooter">
      <div className="shell">
        <p>
          © {new Date().getFullYear()} {storeConfig.name} — {storeConfig.tagline}.
          كل الأسعار بالجنيه المصري، والدفع عند الاستلام.
        </p>
        <p className="footlinks">
          <Link href="/policy">الشحن والإرجاع</Link>
          <span className="sep" aria-hidden="true" />
          <Link href="/track">تتبّع أوردر</Link>
          <span className="sep" aria-hidden="true" />
          <a href={whatsappLink()} target="_blank" rel="noopener" className="num">
            {storeConfig.whatsapp.display}
          </a>
          <span className="sep" aria-hidden="true" />
          <Link href="/admin">لوحة التحكم</Link>
        </p>
      </div>
    </footer>
  );
}
