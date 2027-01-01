-- تحديث أسعار إعادة الفحص: أنكر 28,500 ومينتا 7,550، وإخفاء بروجيكتور إبسون
update public.products set price = 28500, updated_at = now() where code = 611;
update public.products set price = 7550,  updated_at = now() where code = 615;
update public.products set is_active = false, updated_at = now() where code = 614;
