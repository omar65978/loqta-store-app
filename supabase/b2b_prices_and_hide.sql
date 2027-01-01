-- أسعار البيع النهائية لثلاثة منتجات من 2B + إخفاء التلاتة اللي لسه مش متأكد منها
update public.products set price = 30999, updated_at = now() where code = 611;  -- أنكر 535
update public.products set price = 19500, updated_at = now() where code = 614;  -- إبسون CO-W01
update public.products set price = 7200,  updated_at = now() where code = 615;  -- مينتا KM38532A

update public.products set is_active = false, updated_at = now() where code in (610, 612, 613);  -- كانون / إل جي / JBL
