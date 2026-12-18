# AI Notes
## Коротко

Асистенти: Claude Code opus 5.5 medium manual, писав код по моїх промптах. Ще Claude в чаті, з ним розбирав завдання, SQL та перевіряв результат.
Промпти: у файлі, також питався дрібниці та гуглив як краще google.

Де AI помилився:

1. В дослідженні написав що товарів на дозамовлення 17, умова 0 < stock. Сказав виправити, він перевірив запитом до сервісу вийшло 18.
2. Написав що каркас ще не закомічений, хоча коміти вже були. Не подивився в git log.
3. Поставив position sticky на шапку таблиці, прибрав.
4. Не потрібна складна логіка.

Що робив сам:

Перед початком десь годину дивився API через Postman та повторював SQL, бо трохи забув.
Репозиторій, GitHub Pages, всі коміти та пуши
Перевіряв сторінку числа в підсумках, фільтр, пошук, сортування.
Спростив формат чисел (toFixed замість Intl.NumberFormat) та сортування.

## Prompt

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
- Stock: 5 out of stock (4 discontinued), 18 need reorder (Discontinued = false and UnitsInStock <= ReorderLevel), total value ~74 050.85
- Suppliers: many nulls (Region 20, Fax 16, HomePage 24); HomePage in Access format `text#url#`
- Missing entity -> HTTP 404 + JSON `error.message`

## Prompt

```
помилка в дослідженні 17 товарів з низьким залишком, але має бути 18. Умови 0<stock в завданні нема не придумуй свої. Виправ це в AI_NOTES.

твоя задача зробити сторінку монітор складських залишків. Потрібна таблиця товарів: назва категорія постачальник ціна залишок статус. Має бути фільтр по категорії, пошук по назві без врахування регістру, також сортування по ціні і залишку.
Умова при якій товар потребує дозамовлення: Discontinued = false і UnitsInStock <= ReorderLevel такі товари виділити червоним.
Цю всю інфу  треба виводити як table html, над таблицею треба підсумки загальні: кількість товарів, скільки потребують дозамовлення та вартість залишків із двова знаками після коми.
В js треба клас Product з методом needsReorder() та властивістю stockValue.
Запити через async await, показувати завантаження та помилку.
Зробити стилі та таблицю адаптивно, 375px має нормально відображатись, медіа запити тощо.
Зроби щоб app js через defer.
Працюємо поетапно, спочатку напиши етапи. Після кожного етапу зупиняйся та пропонуй коміт, потрібно погоджувати із мною.
js потім, заглушки створи
```

### Actions
- Fixed reorder count: 17 -> 18 (removed invented `0 < stock` condition)
- Verified via OData `$filter=Discontinued eq false and UnitsInStock le ReorderLevel&$count=true` -> 18
- Proposed stages, waiting for approval

## Prompt

```
погоджую, підсупки по фідфільтрованим, сортування списком через select option
```

### Actions
- Decisions: summary by filtered list; sort via `<select>`
- Stage 0: already committed by user (`init`, `docs`)
- Stage 1: HTML markup (defer, controls, summary, status, table)

## Prompt

```
коміт зробив продожуй далі
```

### Actions
- Stage 2: styles.css
- CSS vars, BEM blocks: controls, summary, status, table, badge
- Reorder row: `table__row--reorder` (red)
- Badges: `badge--ok`, `badge--reorder`, `badge--discontinued`
- Loading spinner `status--loading`, error `status--error`
- Media: <=900px (2-col controls), <=600px (table -> cards via `data-label`)

## Prompt

```
продовжуй далі без коміту зарез
```

### Actions
- Stage 3: app.js stubs, no logic
- Config, state, dom refs
- Class `Product`: constructor, `needsReorder()`, getter `stockValue`
- Stubs: fetchProducts (async), filterProducts, sortProducts, renderCategories, renderTable, renderSummary, update, showLoading, showError, hideStatus, bindEvents, init (async)
- Removed DOMContentLoaded (defer -> DOM ready)

## Prompt

```
зарез поетапно кожну функцію js запропонуй та пишем разом, перед роботою досліджуй odata тощо. після кожної функції зупиняйся, поясни що вона робить та як дуже коротко та протестуй
```

### Actions
- Plan: Product -> fetchProducts -> status fns -> filter -> sort -> renderCategories -> renderTable -> renderSummary -> update -> bindEvents -> init
- OData check: nested `$select` in `$expand` ignored without outer `$select` -> full Category with Picture (~300 KB/page vs ~5 KB)
- Fixed PRODUCTS_QUERY: added outer `$select`; nextLink keeps it
- Step 1: class Product (fields map, `needsReorder()`, getter `stockValue`)
- Tested in Node on real data: 77 products, 18 reorder, value 74050.85 — all PASS

## Prompt

```
продовжуй далі без коміту, fetchProducts
```

### Actions
- OData check: errors = JSON `{ error: { message } }`, HTTP 400 / 404
- Step 2: `fetchProducts` — async/await loop over `@odata.nextLink` (relative -> `new URL`), `response.ok` check, OData error message, returns `Product[]`
- Tested in Node: 77 products / 4 requests, nextLink keeps `$select`, 400 / 503 / network errors -> throw — all PASS

## Prompt

```
продовжуй далі без коміту, showLoading showError hideStatus
```

### Actions
- Step 3: `showLoading` (`status--loading`), `showError` (`status--error`), `hideStatus` (hidden + reset)
- `textContent` only -> no HTML injection
- Tested in Node with fake element: 3 states + html in message stays text — all PASS
- Checked CSS classes exist in styles.css

## Prompt

```
закомітив. давай filterProducts
```

### Actions
- OData check: 16 names with diacritics (Knäckebröd, Côte, Soße), category names with `/`, no leading/trailing spaces
- Step 4: `filterProducts` — category exact match (`''` = all) + name `toLowerCase().includes()`, query trimmed
- Tested in Node on real data: 15 checks PASS; client counts == OData `contains()` for "ch", "sauce", "ö", "lager"
- First test run: my wrong expectation (Beverages has 2 "lager"), fixed test, not code

## Prompt

```
закомітив. давай sortProducts
```

### Actions
- OData check: 10 duplicate prices, 16 duplicate stock values; server order = ProductID; values are numbers
- Step 5: `sortProducts` — parse `field-direction` from select, `SORT_FIELDS` map, numeric compare * sign, copy array; `''` / unknown -> unchanged
- Stable sort -> ties keep ProductID order (asc and desc)
- Tested in Node on real data: 12 checks PASS; stock-asc top 6 == OData `$orderby=UnitsInStock,ProductID`

## Prompt

```
закомітив. давай renderCategories
```

### Actions
- OData check: all 8 categories have products (5..13) -> build list from loaded products, no extra request
- Step 6: `renderCategories` — unique names via `Set`, sort A-Z (`localeCompare`), `<option>` via createElement + textContent, keep "All categories"
- Tested in Node with fake select: 9 options, sorted, unique, each option filters to products (sum 77) — all PASS

## Prompt

```
закомітив. давай renderTable
```

### Actions
- OData check: statuses OK 51 / Reorder 18 / Discontinued 8 (4 discontinued have low stock -> not red); prices like 15.5 -> need 2 decimals; longest supplier 38 chars
- Step 7: `renderTable` + helpers `getStatus`, `createCell`, `createRow`
- Added `moneyFormat` (Intl en-US, 2 decimals) and `COLUMNS` (labels for `data-label`)
- Red row: `table__row--reorder` only if `needsReorder()`; badge `badge--ok|reorder|discontinued`
- Empty list -> "No products found" (colspan 6); `replaceChildren` -> one DOM update
- textContent only -> no HTML injection
- Tested in Node with fake DOM: 15 checks PASS

## Prompt

```
закомітив. давай renderSummary
```

### Actions
- OData check: expected totals per category computed independently in integer cents (ALL 77 / 18 / 74050.85)
- Float sum = 74050.84999999999 -> 2-decimal format gives 74,050.85, no cents math needed
- Step 8: `renderSummary` — count, `needsReorder()` count, sum of `stockValue`, `moneyFormat` (2 decimals)
- Tested in Node: ALL + 8 categories match expected, search, zero stock, empty list — 13 checks PASS

## Prompt

```
закомітив. update bindEvents і init разом
```

### Actions
- Step 9: `update` — filter -> sort -> renderTable; summary by filtered list
- Step 10: `bindEvents` — category/sort `change`, search `input` -> `handleChange`; `readControls` syncs state from controls (browser may restore form values)
- Step 11: `init` — showLoading -> fetchProducts -> hideStatus -> renderCategories -> readControls -> bindEvents -> update; catch -> showError
- Events bound after load -> no render on empty list
- E2E test: headless Chrome via CDP, real page + real OData — 19 checks PASS (loading, defer, 77 rows, totals, filter, search, sort, empty, 375px cards without horizontal scroll, error on blocked API, no JS errors)
- First run: loading check FAIL — test timing (checked before defer script ran), fixed test, not code
- Screenshots reviewed: desktop, 375px, error

## Prompt

```
закомітив усе, проведи тестування
```

### Actions
- Noted user changes: `toFixed(2)` instead of Intl, simpler `sortProducts`, sticky header removed
- Updated test expectations (no thousands separator); unit tests skip auto `init()` in Node sandbox
- Unit tests (Node, real OData): 81 checks PASS
- Exhaustive: 22 527 combos (9 categories x 2 503 queries) — count, reorder, value == integer-cents truth; toFixed(2) correct for all 77 products; 45 category x sort combos
- E2E Chrome + Edge: 32 checks each PASS — widths 320..1920 (no horizontal scroll, cards <= 600px), HTTP 500 OData error message, blocked network, labels, no JS errors
- Static: only allowed files, no libs, no TODO, no Cyrillic in code/UI, 33 classes all BEM and all in CSS (no unused CSS), all JS ids exist in HTML
- sql/queries.sql vs OData equivalents: Q1 31 rows (top Côte de Blaye), Q2 Seafood 12, Q3 reorder 18 (== app)
- No code changes
