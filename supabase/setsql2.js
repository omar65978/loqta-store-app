const sql = "-- \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0628\u064a\u0639 \u0627\u0644\u0646\u0647\u0627\u0626\u064a\u0629 \u0644\u062b\u0644\u0627\u062b\u0629 \u0645\u0646\u062a\u062c\u0627\u062a \u0645\u0646 2B + \u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u062a\u0644\u0627\u062a\u0629 \u0627\u0644\u0644\u064a \u0644\u0633\u0647 \u0645\u0634 \u0645\u062a\u0623\u0643\u062f \u0645\u0646\u0647\u0627\nupdate public.products set price = 30999, updated_at = now() where code = 611;  -- \u0623\u0646\u0643\u0631 535\nupdate public.products set price = 19500, updated_at = now() where code = 614;  -- \u0625\u0628\u0633\u0648\u0646 CO-W01\nupdate public.products set price = 7200,  updated_at = now() where code = 615;  -- \u0645\u064a\u0646\u062a\u0627 KM38532A\n\nupdate public.products set is_active = false, updated_at = now() where code in (610, 612, 613);  -- \u0643\u0627\u0646\u0648\u0646 / \u0625\u0644 \u062c\u064a / JBL\n";

const models = (window.monaco && monaco.editor.getModels()) || [];
if (!models.length) return {ok:false};
models[0].setValue(sql);
return {ok:true, len: models[0].getValue().length};
