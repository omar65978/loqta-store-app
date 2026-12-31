"use server";

import { createClient } from "@/lib/supabase/server";
import { storeConfig } from "@/lib/config";

export type PlaceOrderInput = {
  name: string;
  phone: string;
  governorate: string;
  address: string;
  notes?: string;
  method: "delivery" | "pickup";
  items: { code: number; quantity: number }[];
};

export type PlaceOrderResult =
  | { ok: true; order: any }
  | { ok: false; error: string };

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const name = (input.name ?? "").trim();
  const phone = (input.phone ?? "").trim();
  const address = (input.address ?? "").trim();
  const governorate = (input.governorate ?? "").trim();

  if (name.length < 3) return { ok: false, error: "اكتب اسمك بالكامل." };
  if (!/^0?1[0-9]{9}$/.test(phone.replace(/\s|-/g, "")))
    return { ok: false, error: "رقم الموبايل مش صح. اكتبه 11 رقم زي 01125321208." };
  if (input.method === "delivery" && !storeConfig.governorates.includes(governorate as any))
    return { ok: false, error: "اختار المحافظة." };
  if (input.method === "delivery" && address.length < 10)
    return { ok: false, error: "اكتب العنوان بالتفصيل (شارع، مبنى، علامة مميزة)." };
  if (!input.items?.length) return { ok: false, error: "السلة فاضية." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_order", {
    p_customer: {
      name,
      phone: phone.replace(/\s|-/g, ""),
      governorate: input.method === "pickup" ? storeConfig.pickup.label : governorate,
      address: input.method === "pickup" ? storeConfig.pickup.label : address,
      notes: input.notes ?? "",
      method: input.method,
    },
    p_items: input.items.map((item) => ({
      code: item.code,
      quantity: item.quantity,
    })),
  });

  if (error) {
    return { ok: false, error: `مشكلة في تسجيل الأوردر: ${error.message}` };
  }

  return { ok: true, order: data };
}

export type TrackResult =
  | { ok: true; order: any }
  | { ok: false; error: string };

export async function trackOrder(
  orderNumber: string,
  phone: string,
): Promise<TrackResult> {
  const number = (orderNumber ?? "").trim();
  const cleanPhone = (phone ?? "").replace(/\s|-/g, "").trim();
  if (!number || !cleanPhone)
    return { ok: false, error: "اكتب رقم الأوردر ورقم الموبايل." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("track_order", {
    p_number: number,
    p_phone: cleanPhone,
  });

  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "مفيش أوردر بالرقم ده على الموبايل ده." };
  return { ok: true, order: data };
}
