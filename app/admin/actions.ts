"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function setOrderStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !status) return;

  const supabase = await createClient();
  await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function saveProduct(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  const code = Number(formData.get("code") ?? 0);
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const price = Number(formData.get("price") ?? 0);
  const condition = String(formData.get("condition") ?? "").trim();
  const stock = Number(formData.get("stock") ?? 0);
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const isActive = formData.get("is_active") === "on";
  const shipsByRaw = String(formData.get("ships_by") ?? "").trim();
  const shipsBy = shipsByRaw === "carrier" ? "carrier" : "store";

  if (!name || !category || !code || Number.isNaN(price)) {
    redirect(id ? `/admin/products/${id}?error=missing` : "/admin/products/new?error=missing");
  }

  const supabase = await createClient();
  const payload = {
    code,
    name,
    category,
    price,
    condition: condition || null,
    stock,
    image_url: imageUrl || null,
    ships_by: shipsBy,
    description: description || null,
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };

  if (id) {
    await supabase.from("products").update(payload).eq("id", id);
  } else {
    await supabase.from("products").insert({ ...payload, slug: `p-${code}` });
  }

  revalidatePath("/admin/products");
  revalidatePath("/");
  redirect("/admin/products");
}
