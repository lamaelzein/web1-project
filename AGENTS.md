# Soukoun Coffee Shop

Soukoun Coffee Shop is upgrading from a Web 1 frontend to a complete Web 2 full-stack university project. Implement each feature separately.

## Web 2 stack

- Use React and TypeScript for the frontend.
- Use ASP.NET Core Web API for the backend.
- Use Entity Framework Core Code First with SQL Server. Manage database schema changes through EF Core migrations.

## Project rules

- Preserve Soukoun's original website identity and existing functionality as the project evolves.
- Write simple TypeScript. Do not declare any type as `any`.
- Avoid unnecessary folders, files, and packages. Reuse the existing project structure where practical.
- Use only free tools and services. Avoid paid templates and unnecessary packages.
- Work in small steps and explain every important code change, including what changed and why.

## Design requirements

- Use warm coffee brown, creamy beige, soft blush pink, and subtle gold.
- Create an elegant, cozy, feminine, and professional coffee shop experience with expressive typography, rounded cards, soft shadows, floral details, and subtle animations.
- Make all pages responsive.
- Keep the existing images and build on the existing CSS and Lucide icons.

## Current baseline

- The frontend already uses React, TypeScript, Vite, and React Router. It includes registration and login, a customer dashboard, a menu, a cart and checkout, loyalty rewards and coupons, activity bookings, a profile with order history, a gallery, and an About page.
- The current flows use `localStorage` for account and sign-in state, profile data, cart and order history, loyalty rewards, and activity data. An Axios client and a DummyJSON login service are present. The login page currently uses browser storage.
- The frontend runs at `http://localhost:5174` and connects to the ASP.NET Core Web API. The temporary `ApiTest.tsx` component is rendered at the top of the Menu page and requests `GET /api/menuitems` using `import.meta.env.VITE_API_URL`.
- Shared styles live in `src/index.css` and `src/App.css`. The protected customer pages use `MainLayout` and `ProtectedRoute`.

## Current scope

- Review the frontend and update this document only. Defer page and feature implementation to separate requests.
- Keep authentication, routing, `localStorage`, API configuration, and existing functionality intact during this review. Keep `ApiTest.tsx` in place.

## Planned customer features

- Table reservations
- Favorites
- Product ratings and reviews
- Activity sessions
- Events and announcements
- Contact and FAQs
- Order history
- Loyalty points and coupons

## Planned admin features

- Dashboard and statistics
- Menu management
- Activity and booking management
- Orders and payments
- Ingredients and inventory
- Suppliers and stock purchases
- Coffee table reservations
- Customer management
- Gallery and website content management
