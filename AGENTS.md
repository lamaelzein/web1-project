# Soukoun Coffee Shop

Soukoun is a React, TypeScript and Vite storefront for a university Web 2 project. The planned backend uses ASP.NET Core Web API, EF Core Code First and SQL Server. Run `npm run dev` from this folder and open `http://localhost:5174`. Run `npm run build` and `npm run lint` before handing off frontend changes.

## Structure

- `src/App.tsx` separates the public storefront, authentication, account-only pages and development administrator routes. Old `/dashboard/*` bookmarks redirect to the matching storefront URLs.
- `src/layouts/MainLayout.tsx` holds the sticky storefront navbar, responsive navigation, account dropdown and footer. `AccessPrompt.tsx` handles guest action prompts and account pages. `ProtectedRoute.tsx` enforces the development preview entry check on direct routes.
- `src/pages` contains storefront pages and shared page, dialog, booking and reservation components. `Admin.tsx`, `AdminCatalog.tsx`, `AdminOperations.tsx`, `AdminStock.tsx` and `AdminEditor.tsx` implement the separate management workspace with a grouped sidebar, mobile drawer, sortable catalog tables and reports.
- `src/data/menuItems.ts` holds the shared product seed. Add distinct dishes and drinks, each with a dedicated photo of that item. Illustrative product photos are explicitly labeled. `src/data/shopData.ts` contains the business interfaces, sample sessions, website content and table seed. Sample dates are generated relative to the browser session.
- `src/context/ShopContext.tsx` shares the editable catalog, sessions, bookings, tables, reservations, suppliers, purchases, recipes and website content. Customer views scope private data by the existing signed-in email.
- `src/context/CartContext.tsx` keeps the guest cart in tab memory, merges guest product quantities into the signed-in account's cart, and uses the existing per-account browser key for registered carts, orders and coupons. A restored activity booking must still exist and be eligible at checkout. Otherwise remove it and rebook.
- `FavoritesContext` resets on account changes or reload. Public product reviews remain readable in the current tab after logout and only their author can edit them. Both features remain browser simulations.
- `AuthContext.tsx` preserves the browser account store and exposes an `ApiUser` interface with `userId`, `firstName`, `lastName`, `email` and `role`. Public registration creates a Customer. Credentials stay in the legacy test account store and are excluded from the current-session profile object.
- `src/Brand.css` centralizes colors, typography, reusable components, responsive breakpoints and reduced-motion support alongside existing feature styles. The original vector wordmarks and favicon live in `src/assets`. Matcha, pancakes and tiramisu use local licensed photos with credits at `/about#photo-credits`.
- `src/api`, the backend URL in `.env.local` and the existing connection settings are reserved for future API integration. The temporary menu API test was removed.

## Development administrator access

1. Register normally on the local storefront.
2. In this folder, create or edit the Git-ignored `.env.development.local`. Copy the variable from `.env.development.example`, then set `VITE_DEV_ADMIN_EMAILS=your-registered-email@example.com`. Separate multiple registered emails with commas. Leave `.env.local` and the API URL in place.
3. Restart Vite on port 5174 and sign in with a designated registered account. It opens `/admin-preview`. **Open Website** takes you to the storefront. Only designated signed-in development accounts have an **Admin Overview** link in their account menu.

The allowlist is a client-visible development setting and a UI guard. It is not real security. Keep secrets and passwords out of Vite environment variables. An account's stored role field is ignored by the preview check. Production excludes administrator routes and mock management components. Real role assignments and permissions must come from ASP.NET Core Users and Roles and be enforced by JWT authorization on every relevant API.

## Guest and preview data rules

- Guests browse the public storefront and can hold a product cart in memory. Checkout, bookings, table confirmation, contact submission, reviews, favorites and personal history open an account prompt. Authentication returns to the originating storefront page for ordinary customers, and only guest product lines are merged. Reloading clears an unauthenticated cart.
- `src/data/adminPreview.ts` seeds fictional customers, orders, bookings, reservations, reviews, coupons and messages. Separate Cart and Shop providers keep every admin edit away from storefront data and from browser account records. The preview resets when it is closed or reloaded. The signed-in administrator's own name is used for the shell greeting.
- Cash stays pending until simulated receipt in the mock workspace. Simulated card checkout collects no card details. Order line prices are snapshots. Completed, paid orders earn five points per whole dollar actually paid. Every 500 points exchanges for a $20 coupon. Customer checkout and legacy rewards remain available, but finishing new customer orders beyond the current checkout simulation needs a backend operation because the preview manages fictional orders exclusively.
- Keep product, session, table and content IDs stable. Use the existing auth email as the temporary account foreign key, replacing it with a user ID once the API supplies one. Keep TypeScript strict in practice and do not use `any`, paid services or additional packages for routine features.
- Business contact fields are editable source placeholders in `ShopUI.tsx`. Example hours are shared and editable in the development preview. Contact messages remain in the tab and are never delivered externally.

## Future database relationships

| Tables | Frontend relationship |
| --- | --- |
| Roles, Users | Public accounts default to Customer. The frontend accepts the future API identity shape and the development allowlist grants preview UI access only. Private records use the account email until JWT and server user IDs are available. |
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
