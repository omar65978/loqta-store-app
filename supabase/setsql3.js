const sql = "-- \u062a\u062d\u062f\u064a\u062b \u0623\u0633\u0639\u0627\u0631 \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0641\u062d\u0635: \u0623\u0646\u0643\u0631 28,500 \u0648\u0645\u064a\u0646\u062a\u0627 7,550\u060c \u0648\u0625\u062e\u0641\u0627\u0621 \u0628\u0631\u0648\u062c\u064a\u0643\u062a\u0648\u0631 \u0625\u0628\u0633\u0648\u0646\nupdate public.products set price = 28500, updated_at = now() where code = 611;\nupdate public.products set price = 7550,  updated_at = now() where code = 615;\nupdate public.products set is_active = false, updated_at = now() where code = 614;\n";

const models = (window.monaco && monaco.editor.getModels()) || [];
if (!models.length) return {ok:false};
models[0].setValue(sql);
return {ok:true, len: models[0].getValue().length};
