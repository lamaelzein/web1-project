# Soukoun Coffee Shop

Soukoun is a React, TypeScript and Vite storefront for a university Web 2 project. The planned backend uses ASP.NET Core Web API, EF Core Code First and SQL Server. Run `npm run dev` from this folder and open `http://localhost:5174`. Run `npm run build` and `npm run lint` before handing off frontend changes.

## Structure

- `src/App.tsx` groups the existing protected customer routes and adds Events and Contact. `src/layouts/MainLayout.tsx` holds the responsive customer navigation.
- `src/pages` contains customer pages and shared page, dialog, booking and reservation components. `Admin.tsx`, `AdminCatalog.tsx`, `AdminOperations.tsx`, `AdminStock.tsx` and `AdminEditor.tsx` implement the separate development preview.
- `src/data/menuItems.ts` holds the shared product seed. `src/data/shopData.ts` contains the business interfaces, sample sessions, website content and table seed. Sample dates are generated relative to the browser session. Existing local photos are reused. Illustrative product photos are explicitly labeled.
- `src/context/ShopContext.tsx` shares the editable catalog, sessions, bookings, tables, reservations, suppliers, purchases, recipes and website content. Customer views scope private data by the existing signed-in email.
- `src/context/CartContext.tsx` uses the existing per-customer browser data key for cart, order and coupon records. Legacy bookings and custom activities are read from their existing keys. New operational and content changes use temporary React state. A session booking in a restored cart must still exist and be eligible at checkout. Otherwise remove it and rebook.
- `FavoritesContext` and `ReviewsContext` share state inside the protected shell and reset on logout or reload. The existing login, registration, route protection and AuthContext behavior are preserved.
- `src/App.css` carries common storefront and admin styles alongside existing feature CSS. Keep Soukoun's coffee brown, terracotta rose, cream and blush palette, Playfair Display headings, local imagery, responsive layouts and Lucide icons.
- `src/api`, the backend URL in `.env.local` and the existing connection settings are reserved for future API integration. The temporary menu API test was removed.

## Development preview and data rules

- Sign in through the local customer login, then open **Admin preview** or visit `/admin-preview` on the Vite dev server. The route and lazy-loaded admin modules are excluded from production. This is a simulation and grants no backend authorization.
- Admin preview totals and private records use the signed-in account only. Product, activity, capacity and website editing use the shared in-tab demonstration data. Simulated account deactivation changes the preview status only.
- The preview moves activity catalog editing into Activities management and allows archiving while preserving associated history. Customer activity bookings still go through the existing cart and checkout.
- Cash stays pending until simulated receipt. Simulated card checkout collects no card details. Order line prices are snapshots. Completed, paid orders earn five points per whole dollar of actual payment. Each 500 points exchanges automatically for one $20 coupon. Existing legacy order snapshots remain readable.
- Keep product, session, table and content IDs stable. Use the existing auth email as the temporary account foreign key, replacing it with a user ID once the API supplies one. Keep TypeScript strict in practice and do not use `any`, paid services or additional packages for routine features.
- Business contact fields are editable source placeholders in `ShopUI.tsx`. Example hours are shared and editable in the development preview. Contact messages remain in the tab and are never delivered externally.

## Future database relationships

| Tables | Frontend relationship |
| --- | --- |
| Roles, Users | The preview displays the customer role. Private records use the account email until JWT and server user IDs are available. |
| Categories, MenuItems, Ingredients, MenuItemIngredients | Products reference a category ID. Recipe rows relate a product ID to an ingredient ID and store a quantity in the ingredient's unit. |
| Suppliers, StockPurchases, StockPurchaseItems | A purchase references a supplier. Its lines reference ingredients and store quantity and unit cost. |
| ActivityCategories, Activities, ActivitySessions, Bookings | An activity references its category. Sessions reference activities. Bookings reference sessions and accounts and keep display and price snapshots for history. |
| Carts, CartItems, Orders, OrderItems, Payments | Account carts contain product or booking lines. Checkout produces an order with immutable line-price snapshots and a related payment. |
| Coupons, LoyaltyTransactions | Coupons are account-scoped and redeemed at checkout. Transaction history is derived from awarded orders and generated coupons. |
| CoffeeTables, TableReservations | Reservations reference a table and account and reserve a time interval. |
| Favorites, Reviews | Product IDs link both features to menu items. Reviews additionally carry the author ID. |
| GalleryCategories, GalleryImages | Images reference a gallery category. |
| ContactMessages, FAQs, Announcements, OpeningHours | Shared website data supplies the storefront; messages carry an account key for privacy. |

Future APIs must provide persistent CRUD, real authentication and admin authorization, durable media, transactional booking and reservation capacity, order and payment reconciliation, loyalty accounting, and server-backed reporting. Keep existing flows intact when wiring them. Do not change SQL Server, Visual Studio or the backend from a frontend-only task.
