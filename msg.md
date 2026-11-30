Do all tasks, run npm run build + lint + lint:styles, commit and push to main. Use "е" instead of "ё" in all site text. Do not invent facts.

TASK — Add 3 new projects to the Projects page.
Photos are in src/assets/images/projects/: kamyshenka.*, bakauov-zhana-zhuldyz.*, korzhinkol-agro.* (detect the real extension with find; if kamyshenka-2.*, -3.* etc. exist, use them as extra gallery images). Convert to WebP (max 900px wide) and reference the local path.

Add to src/templates/data/projects.json AND its mirror public/data/projects.json, following the existing item shape:

1) title: "Камышенка однобункерный"
   description: "Однобункерный мехток производительностью 5–7 т/ч в режиме товарной очистки пшеницы. Установлен сепаратор VibroCompact 08121. Нория производительностью 20 т/ч. Товарная очистка: пшеница, ячмень, лен. Семенная очистка: пшеница, лен."
   client / location / year: unknown -> leave empty and make the card/template hide empty fields (no placeholders like "Не указано").

2) title: "ТОО Бакауов Жана-жулдыз"
   description: "Реконструкция ЗАВ-40. Установлен сепаратор VibroMax 10223. Производительность — 50–60 т/ч. Обрабатываемые культуры: лен, сафлор, подсолнечник, пшеница."
   client: "ТОО Бакауов Жана-жулдыз"

3) title: "ТОО Коржинколь-агро"
   description: "Шина: 10123. Производительность в режиме товарной очистки — 25–30 т/ч. Производительность в режиме семенной очистки — 4–5 т/ч. Обрабатываемые культуры: пшеница, лен, подсолнечник."
   client: "ТОО Коржинколь-агро"

For location and year of projects 2 and 3: look them up in src/templates/data/clients.json by client name (similar entries exist: "Бакауов КХ", "Коржинколь-агро ТОО"). If you find a match, use its region/address/year; if not, leave empty. In the final report list exactly which values came from clients.json so I can confirm them with the client.

Rules:
- youtubeUrl: "" for all three (button hidden, as before).
- Ordering: keep the existing rule (projects with a video first); put the 3 new projects at the top of the group without video.
- The cards must render correctly with long descriptions (clamp to 4-5 lines in the grid card; full text is fine in the detail view if one exists), and with missing location/year/client.
- Projects map: add a marker for projects 2 and 3 only if a region/location was found (same approximate-coordinates logic as the other markers); skip the marker for project 1 until its location is known.
- Do not change the homepage "Реализованные объекты" block and the "100+" counter.
- Report: final project count on the page, the values taken from clients.json, any console errors.