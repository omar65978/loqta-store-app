import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/admin/actions";
import { storeConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin") {
    return (
      <div className="loginwrap">
        <div className="logincard">
          <h1>مش مسموح</h1>
          <p>
            الحساب ده مش أدمن. الأوردرات والمنتجات مش هتظهر غير لحساب عليه دور
            admin في جدول profiles.
          </p>
          <p style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>
            الحساب الحالي: {user.email}
          </p>
          <form action={signOut}>
            <button className="btn btn-block" type="submit">
              خروج
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="adminshell">
      <aside className="adminside">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <path
                d="M50 33.5 33.5 50a4.6 4.6 0 0 1-6.5 0L13.4 36.4A4.6 4.6 0 0 1 12 33.2V17.6A4.6 4.6 0 0 1 16.6 13h15.6c1.2 0 2.4.5 3.2 1.4L50 29a3.2 3.2 0 0 1 0 4.5z"
                fill="#0e3a2e"
              />
              <circle cx="23" cy="24" r="4.2" fill="#f2b705" />
            </svg>
          </span>
          <span>{storeConfig.name}</span>
        </div>
        <nav className="adminnav">
          <Link href="/admin">نظرة عامة</Link>
          <Link href="/admin/orders">الأوردرات</Link>
          <Link href="/admin/products">المنتجات</Link>
          <Link href="/" target="_blank">
            المتجر ↗
          </Link>
        </nav>
        <div style={{ marginTop: "auto", fontSize: 12, color: "#a9c2b6" }}>
          <div style={{ marginBottom: 8 }}>{user.email}</div>
          <form action={signOut}>
            <button
              className="btn btn-sm btn-tag"
              type="submit"
              style={{ width: "100%" }}
            >
              خروج
            </button>
          </form>
        </div>
      </aside>
      <div className="adminmain">{children}</div>
    </div>
  );
}
