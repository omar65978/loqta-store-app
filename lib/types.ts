export type Product = {
  id: string;
  code: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  condition: string | null;
  category: string;
  image_url: string | null;
  ships_by: "store" | "carrier";
  stock: number;
  is_active: boolean;
  created_at: string;
};

export type ShippingZone = {
  id: string;
  label: string;
  cost: number;
  governorates: string[];
};

export type OrderItem = {
  id: string;
  product_code: number;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  governorate: string;
  address: string;
  notes: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  created_at: string;
  order_items?: OrderItem[];
};

export type CartLine = {
  code: number;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
};
