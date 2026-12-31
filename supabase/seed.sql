-- بيانات الديمو: 26 منتج حقيقي من كتالوج لقطة
truncate table public.order_items, public.orders;
delete from public.products;

insert into public.shipping_zones (id, label, cost, governorates, sort_order) values
  ('pickup', 'استلام من بنها أو كفر شكر', 0, '{}'::text[], 1),
  ('near', 'القليوبية والشرقية والغربية والدقهلية والمنوفية والقاهرة والجيزة', 200, '{القليوبية,الشرقية,الغربية,الدقهلية,المنوفية,القاهرة,الجيزة}'::text[], 2),
  ('other', 'باقي محافظات مصر', 400, '{}'::text[], 3)
on conflict (id) do update set label = excluded.label, cost = excluded.cost, governorates = excluded.governorates, sort_order = excluded.sort_order;

insert into public.products (code, name, slug, price, condition, category, image_url, stock, is_active) values
  (1, 'حمام سباحة بإطار الترا من الفولاذ المجلفن المقاوم للصدأ من انتيكس - 6.1 × 1.22 م', 'p-1', 45000, 'جديد', 'حديقة ومسابح', '/products/001.jpg', 3, true),
  (2, 'رسيفر بشاشة للسيارة من بيونير، موديل DMH-ZS9350BT', 'p-2', 50000, 'جديد', 'مستلزمات سيارات', '/products/002.jpg', 3, true),
  (3, 'جهاز يو بي إس APC Easy UPS SRV بقدرة 2000 فولت أمبير و1600 وات موديل SRVPM2KRIL', 'p-3', 42000, 'عبوة مفتوحة، الحالة كالجديد', 'كمبيوتر وإكسسوارات', '/products/003.jpg', 3, true),
  (4, 'عربة اطفال 3 في 1 من تكنوم مع خطافات وشنطة حفاضات سنفينو بلون رمادي واحمر نبيذي، مولود', 'p-4', 15500, 'جديد', 'مستلزمات أطفال', '/products/004.jpg', 3, true),
  (5, 'عطر نسائي  منشيك سوتشي 80 مل', 'p-5', 18000, 'جديد', 'عطور وعناية شخصية', '/products/005.jpg', 3, true),
  (6, 'كاميرا مراقبة متحركة بتقنية AHD وزوم بصري 20X من HS-D038AB', 'p-6', 22000, 'جديد', 'إلكترونيات وموبايلات', '/products/006.jpg', 3, true),
  (7, 'مجفف شعر Dyson Supersonic', 'p-7', 29000, 'جديد', 'عطور وعناية شخصية', '/products/007.jpg', 3, true),
  (8, 'سيارة ركوب كهربائية للأطفال من ماركة فيبر ببطارية قابلة لإعادة الشحن متعددة الألوان', 'p-8', 15000, 'جديد', 'ألعاب أطفال', '/products/008.jpg', 3, true),
  (9, 'منشار زاوية DeWalt DHS780T2-GB ببطارية 54 فولت – دقة عالية وأداء احترافي – ناقص بطاريتين والشاحن', 'p-9', 33000, 'كالجديد', 'أدوات ومعدات', '/products/009.jpg', 3, true),
  (10, 'سكوتر كهربائي شاومي MI Electric Scooter 4 Pro', 'p-10', 21700, 'جديد', 'رياضة ولياقة', '/products/010.jpg', 3, true),
  (11, 'سرير أطفال من Graco Contour', 'p-11', 13000, 'جديد', 'مستلزمات أطفال', '/products/011.jpg', 3, true),
  (12, 'ماكينة قهوة من فيليبس موديل HD7900/50 مع مطحنة مدمجة سعة 10 أكواب لون أسود - بدون علبة وبها خدوش', 'p-12', 16000, 'كالجديد', 'مطبخ وأدوات مائدة', '/products/012.jpg', 3, true),
  (14, 'جهاز إزالة الرطوبة من كراونلاين 25 لتر يوميًا – علبة تالفة', 'p-14', 15500, 'كالجديد', 'أجهزة منزلية', '/products/014.jpg', 3, true),
  (15, 'ماسح ضوئي مكتبي مدمج من براذر ADS-1300 – سرعة مسح تصل إلى 30 صفحة في الدقيقة، ومسح ضوئي مزدوج الوجه بتمريرة واحدة', 'p-15', 15000, 'جديد', 'كمبيوتر وإكسسوارات', '/products/015.jpg', 3, true),
  (16, 'فرن فولجر 60 سم ستانلس – سعة 65 لتر مع شواية ومقلاة كهربائية وشاشة ديجيتال', 'p-16', 21500, 'جديد', 'مطبخ وأدوات مائدة', '/products/016.jpg', 3, true),
  (17, 'طقم اختبار ضغط الردياتير من هانس', 'p-17', 9500, 'جديد', 'مستلزمات سيارات', '/products/017.jpg', 3, true),
  (19, 'مكنسة روبوتية موديل D10 بلس الجيل الثاني من ماركه دريم بقوة شفط 6000 باسكال مع تفريغ ذاتي لون ابيض', 'p-19', 23000, 'جديد', 'أجهزة منزلية', '/products/019.jpg', 3, true),
  (22, 'خزنة مقاومة للحريق من LOTFY GROUP  (بدون علبة)', 'p-22', 11500, 'جديد، بدون علبة', 'أدوات ومعدات', '/products/022.jpg', 3, true),
  (23, 'لعبة مجموعة بناء منتزه التسلية على الشاطئ من ليجو رقم 41737 – 1348 قطعة – للأعمار من 12 عامًا فأكثر', 'p-23', 6900, 'جديد', 'ألعاب أطفال', '/products/023.jpg', 3, true),
  (31, 'ساعة نسائية 38 مم من Michael Kors', 'p-31', 9000, 'جديد', 'ساعات', '/products/031.jpg', 3, true),
  (35, 'حمام سباحة بيست واي باور ستيل بإطار معدني 412 × 201 × 122 سم – كامل مع مضخة فلتر – رمادي', 'p-35', 16500, 'جديد', 'حديقة ومسابح', '/products/035.jpg', 3, true),
  (38, 'سلم تمارين رشاقة وتدريب لكرة القدم من Joinfit', 'p-38', 5000, 'جديد', 'رياضة ولياقة', '/products/038.jpg', 3, true),
  (40, 'ميكروفون لافاليير لاسلكي من سارامونيك', 'p-40', 3100, 'جديد', 'صوتيات', '/products/040.jpg', 3, true),
  (44, 'قاعدة متحركة للحامل الثلاثي مخصص للتصوير السينمائي من ماركة Manfrotto بعجلات 5 بوصة متعددة الألوان', 'p-44', 12000, 'جديد', 'إلكترونيات وموبايلات', '/products/044.jpg', 3, true),
  (46, 'سماعة ألعاب لاسلكية فوق الأذن من Sony – INZONE H5 WH-G500B', 'p-46', 7500, 'جديد', 'صوتيات', '/products/046.jpg', 3, true),
  (96, 'ساعة يد رجالية بسوار من الستانلس ستيل من BOSS', 'p-96', 5400, 'جديد', 'ساعات', '/products/096.jpg', 3, true)
on conflict (code) do update set name = excluded.name, price = excluded.price, condition = excluded.condition, category = excluded.category, image_url = excluded.image_url, is_active = excluded.is_active;

-- أوردرات ديمو عشان لوحة التحكم تبان حقيقية
insert into public.orders (order_number, customer_name, phone, governorate, address, notes, subtotal, shipping, total, status, created_at) values
  ('LQ-2612-1001', 'أحمد سمير', '01012345678', 'القاهرة', 'مدينة نصر، شارع عباس العقاد، عمارة 12، الدور 3', 'يتصل قبل التوصيل', 27000, 200, 27200, 'delivered', now() - interval '3 days'),
  ('LQ-2612-1002', 'منى عبد الرحمن', '01123456789', 'الدقهلية', 'المنصورة، شارع الجيش، برج النيل، الدور 5', null, 15500, 200, 15700, 'confirmed', now() - interval '2 days'),
  ('LQ-2612-1003', 'محمود فتحي', '01234567890', 'أسيوط', 'أسيوط، شارع الجمهورية، بجوار مسجد نور', 'هدية، ياريت تغليف', 21700, 400, 22100, 'new', now() - interval '1 day'),
  ('LQ-2612-1004', 'سارة إبراهيم', '01098765432', 'القليوبية', 'بنها، شارع فريد ندا، عمارة 8', 'استلام من الفرع', 33000, 0, 33000, 'confirmed', now() - interval '5 hours'),
  ('LQ-2612-1005', 'كريم مصطفى', '01112223344', 'الجيزة', 'الهرم، شارع الملك فيصل، عمارة 22، الدور 2', null, 45000, 200, 45200, 'new', now() - interval '2 hours');

insert into public.order_items (order_id, product_id, product_code, product_name, unit_price, quantity, line_total)
select o.id, p.id, p.code, p.name, p.price, 1, p.price
from public.orders o
join public.products p on p.code = case o.order_number
  when 'LQ-2612-1001' then 6
  when 'LQ-2612-1002' then 4
  when 'LQ-2612-1003' then 10
  when 'LQ-2612-1004' then 9
  when 'LQ-2612-1005' then 1
end
where o.order_number in ('LQ-2612-1001','LQ-2612-1002','LQ-2612-1003','LQ-2612-1004','LQ-2612-1005');

update public.orders o set subtotal = t.sum, total = t.sum + o.shipping
from (select order_id, sum(line_total) as sum from public.order_items group by order_id) t
where t.order_id = o.id;
