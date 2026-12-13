# Bite web

Next.js 15 (App Router, TypeScript) frontend for the Bite backend.

## Run

```bash
cp .env.example .env.local   # set BACKEND_URL and AUTH_COOKIE_NAME
npm install
npm run dev                  # http://localhost:3001
```

Start the backend on `http://localhost:3000` first. The frontend proxies `/api/*` to it (see `next.config.mjs`), so the JWT cookie stays same-origin and you need no CORS setup in development.

## Structure

```
middleware.ts            redirects visitors without the auth cookie away from private pages
src/app/page.tsx         landing page (server-rendered, metadata, JSON-LD)
src/app/(auth)/          /login, /register (customer and restaurant)
src/app/(app)/           signed-in pages, noindex
  feed/                  full-screen snap-scroll video feed with like / save
  saved/                 saved dishes grid
  restaurant/[id]/       restaurant profile and its videos
  partner/upload/        restaurant video upload with progress
src/components/          Reel, FoodCard, PlayerDialog, AuthForm, SiteHeader, ...
src/lib/api.ts           every backend call lives here
src/lib/normalize.ts     turns backend responses into the clean types in types.ts
src/lib/auth.ts          role cookie helpers, safe redirect check
src/app/globals.css      design tokens (top of file) and all component styles
```

## Decisions worth knowing

- **Auth:** the backend's JWT cookie is httpOnly, so the browser never reads it. The frontend keeps a separate `bite_role` cookie to choose navigation. It is UI-only; the backend still enforces roles. Middleware only checks that the auth cookie exists, using `AUTH_COOKIE_NAME`.
- **401 handling:** an expired session clears both cookies and sends the person to `/login?next=...`, so there is no redirect loop.
- **Unstable response shapes:** the backend returns different shapes when liking vs unliking. Likes and saves update optimistically and roll back on error. Parsing is isolated in `normalize.ts`.
- **Empty saved list:** `GET /api/foods/save` returns 404 when nothing is saved. `api.getSaved()` treats that as an empty list.
- **SEO:** only the landing page is indexable (title template, canonical, Open Graph image, Twitter card, JSON-LD, `robots.txt`, `sitemap.xml`). Everything behind login is `noindex`.
- **Security headers:** set in `next.config.mjs` (frame blocking, nosniff, referrer policy, HSTS in production). Add a full script CSP with nonces when you start loading third-party scripts.
- **Large uploads:** the dev proxy handles them. On Vercel, serverless request limits are small, so set `NEXT_PUBLIC_API_URL` to call the API directly (enable CORS with credentials, and use `SameSite=None; Secure` cookies).

## Backend gaps that limit the frontend

| Gap | Effect today | Suggested endpoint |
| --- | --- | --- |
| No "who am I" route | Role comes from a UI cookie | `GET /api/auth/me` |
| Partners can't read their own profile | No restaurant dashboard | `GET /api/food-partner/me` |
| Feed doesn't say if you liked or saved a post | Heart and bookmark reset on refresh | return `isLiked` / `isSaved` per post (already handled in `normalize.ts`) |
| No pagination | Whole feed loads at once | `?cursor=` on `GET /api/foods` |
| No comments, search or ordering | Not built | add routes, then new components |

## Next steps

1. Public restaurant pages (`/r/[slug]`) rendered on the server for SEO, plus sitemap entries.
2. Infinite scroll once the feed is paginated.
3. Search and cuisine filters.
4. Replace the Unsplash marketing photos in `src/lib/site.ts` with your own.
