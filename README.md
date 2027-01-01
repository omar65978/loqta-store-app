# متجر لقطة — Loqta Store

متجر إلكتروني عربي (RTL) كامل: كتالوج منتجات، سلة، أوردر بيدخل الداتابيز فعلاً،
ولوحة تحكم لإدارة الأوردرات والمنتجات. الدفع عند الاستلام فقط.

**Stack:** Next.js 15 (App Router) · TypeScript · Supabase (Postgres + Auth + RLS) · Vercel

## English summary

An Arabic-first (RTL) e-commerce app for a small Egyptian reseller, built with Next.js 15
(App Router), TypeScript and Supabase. Customers search and filter 88 products, add them to a
cart, check out with cash on delivery, and track an order by its number and phone. Orders are
written to Postgres through a `create_order` function that recalculates prices and shipping on
the server, so a tampered browser request cannot change the total. Row-level security lets a
visitor read only active products and their own order, while admins manage orders, statuses and
products from a dashboard at `/admin`.

- **Live store:** https://laqtashop.vercel.app/
- **Admin dashboard:** https://laqtashop.vercel.app/admin
- **Stack:** Next.js 15, React 19, TypeScript, Supabase (Postgres, Auth, RLS), Vercel
- The interface and the Arabic sections below are customer-facing content. Source code,
  comments and the English documentation are in English.

Everything below is the Arabic documentation.

## الهوية البصرية

نفس هوية متجر لقطة الأصلي: ورق `#edefe8`، كروت بيضا `#fffefb`، شريط أخضر
`#0e3a2e`، أصفر `#f2b705`، خطوط Kufam + IBM Plex Sans Arabic.

## الصفحات

| المسار | الوظيفة |
| --- | --- |
| `/` | المتجر: بحث، أقسام، فلتر سعر، ترتيب، سلة |
| `/p/[code]` | صفحة المنتج |
| `/cart` | السلة |
| `/checkout` | إتمام الأوردر (اسم، موبايل، محافظة، عنوان) — بيكتب أوردر حقيقي |
| `/track` | تتبّع أوردر برقم الأوردر والموبايل |
| `/policy` | الشحن والإرجاع |
| `/admin/login` | دخول الأدمن |
| `/admin` | نظرة عامة: عدد الأوردرات، أوردرات جديدة، مبيعات اليوم، عدد المنتجات |
| `/admin/orders` | قايمة الأوردرات + فلترة بالحالة + تغيير الحالة |
| `/admin/orders/[id]` | تفاصيل الأوردر + بنوده + بيانات العميل |
| `/admin/products` | إدارة المنتجات (إضافة/تعديل/إخفاء) |

## الإعدادات

كل حاجة بتتغير بسهولة في ملف واحد: `lib/config.ts`
(رقم الواتساب، أسعار الشحن، سياسة الإرجاع، قائمة المحافظات، طريقة الدفع).

أسعار الشحن كمان متسجلة في جدول `shipping_zones` لأن الدالة `create_order`
بتحسب الشحن على السيرفر ومش بتثق في أي رقم جاي من المتصفح. لو غيّرت الأسعار،
غيّرها في الاتنين.

## قاعدة البيانات

```bash
# في Supabase → SQL Editor
supabase/schema.sql   # الجداول + RLS + دوال create_order / track_order
supabase/seed.sql     # 26 منتج ديمو + مناطق الشحن + 5 أوردرات ديمو
```

### الصلاحيات (RLS)

- **الزائر:** يقرأ المنتجات الظاهرة بس (`is_active = true`)، ويقرأ مناطق الشحن،
  وينشئ أوردر من خلال `create_order` (security definer). **مش** بيقدر يقرأ أو
  يعدّل أي أوردر أو منتج.
- **الأدمن:** بيقرأ ويعدّل كل حاجة. الدور بيتحدد من `profiles.role = 'admin'`.
- الأوردر بيحسب السعر من جدول المنتجات على السيرفر، فأي تعديل في السعر من
  المتصفح مالهوش تأثير.

### إنشاء حساب أدمن

1. Supabase → Authentication → Users → Add user (إيميل + باسورد).
2. بعد الإنشاء:
   ```sql
   update public.profiles set role = 'admin' where id = '<user-id>';
   ```

## التشغيل محلياً

```bash
npm install
cp .env.local.example .env.local   # حط NEXT_PUBLIC_SUPABASE_URL و ANON_KEY
npm run dev
```

## النشر

الريبو متوصل بـ Vercel، وكل push على `main` بيعمل deploy.
متغيرات البيئة المطلوبة على Vercel: `NEXT_PUBLIC_SUPABASE_URL`،
`NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Live demo

- الموقع: https://laqtashop.vercel.app
- لوحة التحكم: https://laqtashop.vercel.app/admin
- Supabase project: `loqta-store` (region: Europe)
