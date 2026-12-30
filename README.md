# PWA Template

A starter for installable, offline-ready web apps: React, TypeScript, Vite, Tailwind CSS, vite-plugin-pwa (Workbox) and Dexie (IndexedDB). Supabase is optional.

## What's included

| Feature | Where |
| --- | --- |
| Manifest, icons, shortcuts, screenshots | `vite.config.ts`, `public/` |
| Offline app shell and share target | `src/sw.ts` |
| Offline queue with automatic retry | `src/lib/db.ts`, `sync.ts`, `handlers.ts` |
| "New version available" prompt | `src/components/UpdatePrompt.tsx` |
| Install button, offline banner, storage protection | `src/lib/install.ts`, `src/components/` |
| Photo compression | `src/lib/image.ts` |
| Login (email and password) | `src/pages/Login.tsx` |
| Web Push | `src/lib/push.ts`, `supabase/functions/send-push/` |
| Database, storage and access rules | `supabase/schema.sql` |

## Installation

You need [Node.js](https://nodejs.org) 22.12 or newer and [Git](https://git-scm.com).

1. On this repository's GitHub page, click **Use this template → Create a new repository**. If the button is missing, tick **Template repository** under **Settings**.
2. Clone your new repository and open its folder.
3. Install the packages and start the app:

```bash
npm install
npm run dev
```

4. Open the address shown in the terminal (usually http://localhost:5173).

`npm install` reads `package.json` and downloads everything, so no package needs to be added by hand.

| Package | Used for |
| --- | --- |
| `react`, `react-dom`, `react-router` | Screens and page routes |
| `vite`, `@vitejs/plugin-react`, `typescript` | Dev server and build |
| `tailwindcss`, `@tailwindcss/vite` | Styling |
| `vite-plugin-pwa`, `workbox-precaching`, `workbox-routing` | Manifest and service worker |
| `dexie`, `dexie-react-hooks` | Offline storage |
| `@supabase/supabase-js` | Optional backend |
| `eslint` and its plugins | Code checks |

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the built app |
| `npm run lint` | Check the code |

With no `.env` file the app runs in **demo mode**: there is no login, and "uploading" is only pretended, so notes are removed from the queue without being stored anywhere.

## Environment variables (.env)

You only need a `.env` file for Supabase or push notifications. Without one, the app runs in demo mode.

1. Copy the example file in the project folder:

```bash
cp .env.example .env
```

On Windows Command Prompt, use `copy .env.example .env`.

2. Fill in the values:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_VAPID_PUBLIC_KEY=your-vapid-public-key
```

| Variable | Needed for | Where to get it |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase | Your Supabase project's API settings |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase | Your Supabase project's API keys |
| `VITE_VAPID_PUBLIC_KEY` | Push notifications | `npx web-push generate-vapid-keys` |

3. Restart `npm run dev`. For a deployed app, add the same variables in your host's settings and redeploy.

- `.env` is listed in `.gitignore`, so it is not pushed to GitHub. `.env.example` is, so keep its values empty.
- `VITE_` values are visible to anyone using the app. Never put a secret key, service-role key or VAPID private key in them.

## Make it yours

- [ ] Edit `app.config.ts` (name, short name, description, colors, language, database name)
- [ ] Change `name` in `package.json`
- [ ] Replace `public/favicon.png` and the files in `public/icons/`, keeping the same names and sizes
- [ ] Replace `public/screenshots/mobile.png` (780×1688) and `wide.png` (1280×720)
- [ ] Edit the shortcuts and `share_target` in `vite.config.ts`, or remove what you don't need
- [ ] Replace the demo in `src/pages/Home.tsx`
- [ ] Rewrite this README

In `maskable-512.png`, keep the logo inside the middle 80%, because phones crop the edges.

## Test the PWA features

The service worker does not run in `npm run dev`. Use:

```bash
npm run build
npm run preview
```

Then, in Chrome DevTools:

1. **Application → Manifest**: check for warnings and try installing.
2. **Application → Service workers**: confirm it is activated.
3. **Network → Offline**, then reload: the app should still open.
4. Save a note while offline, then go back online: the queue should empty.
5. Change some text, rebuild and restart the preview, then reload: the update prompt should appear.

Share target and push need an installed app or a real device, so test them on the deployed HTTPS site.

## Add your own offline action

1. Write a handler in `src/lib/handlers.ts` and add it to `handlers`.
2. Call `enqueue('yourType', 'Label shown to the user', data)`.

Rules for handlers:

- They must be safe to run twice. Use `item.id` as the row ID or file name.
- Throw an error to keep the item in the queue.
- Items upload oldest first, but a failed item does not block later ones. If one action depends on another, handle that in the handler.
- Sync runs only while the app is open.

## Connect Supabase (optional)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Copy `.env.example` to `.env` and fill in the project URL and publishable key.
4. In **Authentication → URL Configuration**, add your local and deployed URLs.
5. Restart `npm run dev`.

Never put a secret or service-role key in a `VITE_` variable: it ends up in the public JavaScript. Protect data with row-level security.

The login screen needs a connection the first time. Signing out does not delete queued items; they upload when the same user signs in again. If the app has tables of private data, clear any local copies on logout.

## Push notifications (optional)

1. Create keys: `npx web-push generate-vapid-keys`
2. Put the public key in `.env` as `VITE_VAPID_PUBLIC_KEY`.
3. Set the server secrets and deploy (make up a long random webhook secret):

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:you@example.com WEBHOOK_SECRET=...
npx supabase functions deploy send-push
```

4. Turn notifications on in the app's Settings page, then send a test:

```bash
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-push \
  -H "x-webhook-secret: YOUR_WEBHOOK_SECRET" -H "content-type: application/json" \
  -d '{"user_id":"USER_UUID","title":"Test","body":"Hello","url":"/"}'
```

Call this function only from a server or a database trigger, never from the app. A standard Supabase database webhook sends a different body (`record`), so change the function to read it, or send the body above from your own SQL trigger.

## Deploy

- **Vercel:** import the repository, add the `VITE_` variables, deploy. `vercel.json` is already set up.
- **Netlify:** build command `npm run build`, publish folder `dist`. `public/_redirects` handles page routes.
- Other hosts need HTTPS, a fallback to `index.html`, and the app at the domain root (not a subfolder).

GitHub Actions (`.github/workflows/ci.yml`) runs lint and build on each push.