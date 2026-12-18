# AI Notes

## Prompt 1

```
твоя задача ініціалізувати javascript html css проект. Мають бути тільки такі файли: index.html, styles.css, app.js, README.md, AI_NOTES.md, папка sql з файлом queries.sql.
Зроби тільки каркас, логіку не пиши, sql і readme порожні.
Після чого досліди odata https://services.odata.org/V4/Northwind/Northwind.svc/ справжніми запитами, не з пам'яті. Особливо досліди таблиці Products Categories Suppliers.

Правила проекту:
використовуємо чистий html css javascript без бібліотек і фреймворків
інтерфейс англ
коментарі дуже коротко та тезисно на англ
класи по БЕМ
git вже ініціалізований, працювати поетапно, назви комітів англійською (init feat fix docs). Пропонуй етапи комітів, потрібно погоджувати із мною
Всі промти дослівно записуй в AI_NOTES.md та свої дії пиши дуже коротко тезисно.
```

### Actions
- Created skeleton: index.html, styles.css, app.js, README.md (empty), AI_NOTES.md, sql/queries.sql (empty)
- BEM base blocks: page, header, main, footer
- app.js: only API_URL const + DOMContentLoaded stub
- Explored OData via real curl requests: service root, $metadata, Products / Categories / Suppliers

### OData findings
- Entities: Product (10 fields), Category (4, Picture = Edm.Binary base64), Supplier (12)
- Relations: Product -> Category, Product -> Supplier (nav props); reverse: Categories(id)/Products, Suppliers(id)/Products
- Counts: Products 77 (69 active, 8 discontinued), Categories 8, Suppliers 29 (16 countries)
- Server paging: max 20 rows/page even with $top=100 -> follow `@odata.nextLink` (relative, `$skiptoken`)
- Works: $select, $filter, $orderby (incl. nav path), $top, $skip, $expand (nested $select), $count, /$count, contains() (case-insensitive)
- Not supported: $apply (aggregation) -> aggregate on client
- Nested $count in $expand ignored
- CORS: `Access-Control-Allow-Origin: *`, GET only -> fetch from browser OK
- Products: no nulls in price/stock fields; ReorderLevel = 0 for 24 products
- Stock: 5 out of stock (4 discontinued), 17 active low (0 < stock <= reorder), total value ~74 050.85
- Suppliers: many nulls (Region 20, Fax 16, HomePage 24); HomePage in Access format `text#url#`
- Missing entity -> HTTP 404 + JSON `error.message`
