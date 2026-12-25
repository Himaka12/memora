# MEMORA

MEMORA is a personal life library: a calm place to keep the films, music,
products, links, ideas, and other discoveries you want to remember.

## Current milestone

**Milestone 6 — Quick screenshot capture**

You can now drag a Mac screenshot preview straight into the app:

- While signed in, drag a screenshot from the macOS floating preview (or a
  supported image from Finder) anywhere over the MEMORA window.
- A full-window drop target appears, then the image uploads to private storage.
- A new Image memory is created in **Inbox**, titled from the screenshot file
  name, in the **Screenshots** category with a **screenshot** tag.
- You can add descriptions, notes, or an exact title later, then assign the
  memory to collections.
- Multiple images can be dropped together. Files stay on your Mac as well;
  MEMORA keeps its own copy.

This needs no background helper or folder watcher. Keep MEMORA open in a
browser while you take screenshots. If a drag does not work, use **Add memory**
and choose the screenshot as the cover image.

## Dashboard and themes

The new home screen gives the library a calm overview:

- Summary cards for memories, favourites, Inbox items, and collections
- A Library flow chart for Inbox, Organized, and Archived memories
- A seven-day activity chart
- A memory-type breakdown chart
- Recently added memory cards with quick links
- Dashboard, Library, and Collections in the navigation
- Light and dark themes with a theme button in the top-right corner of the app
  and auth screens
- A circular floating **Add memory** button in the bottom-right corner.
  Clicking it expands a staggered vertical menu of the nine memory types;
  choosing one opens Add Memory with that type already selected. It closes
  with Escape or an outside click and is hidden on the Add page.

The Library remains available at `/library`. The Milestone 4 Supabase data
connection and Milestone 3 authentication screens remain in place. Not
included yet: multiple gallery images per memory, bulk import, offline data,
PWA installation, and automated browser tests.

## How data works for now

All memories now live in Supabase and load for the signed-in user through
`MemoryProvider`. Every read and write goes through Row Level Security, so
the browser only receives that user’s rows. Search and filter controls work
on the user’s already-loaded memories.

The Dashboard uses the same loaded data for its summary cards and charts. It
does not invent figures or make a separate data request.

The browser client persists the signed-in session in browser storage and
refreshes it automatically. **Refreshing the page no longer resets the
library.** The old sample data file is no longer used.

The layers are deliberately separate:

- `src/types/memory.ts` defines the `Memory` model and its type unions.
- `src/lib/library-filters.ts` contains pure search, filter, sort, and category helpers.
- `src/lib/memory-repository.ts` contains the Supabase queries, cover upload, and cleanup logic.
- `src/context/MemoryProvider.tsx` owns the loaded library state and actions.
- `src/context/AuthProvider.tsx` owns the Supabase session and auth actions.
- `src/lib/supabase.ts` creates the typed browser client.
- `src/types/database.types.ts` contains the generated database types.
- `src/components/memories/` contains presentational memory components.

The cards and filters stay independent from the repository, so the data
access layer can evolve without another visual rewrite.

## Cover images

The Add Memory form shows a local preview with `FileReader` before saving.
After you save, the cover uploads to the private `memory-media` bucket.
Covers must be JPEG, PNG, WebP, GIF, HEIC, HEIF, or AVIF and under 8 MB.

The app stores attachment state (`pending`, `ready`, `deleting`) and shows
only ready covers, using signed URLs. Replacing, removing, or deleting a
memory cleans up the stored image first. If cleanup is interrupted, a
visible **Retry cleanup** action resumes it. Joining tables use database
cascades, so deleting a memory or collection also removes its memberships
automatically.

## Stack

- [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Supabase JavaScript client](https://supabase.com/docs/reference/javascript/introduction)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) with Radix primitives
- [React Router](https://reactrouter.com/)
- [Lucide](https://lucide.dev/) icons

## Getting started

Use Node.js 22.22 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).
For sign-in to work, follow the Supabase setup below and create `.env.local`
before starting the dev server.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |

## Supabase authentication setup

The database schema is already deployed to the linked Supabase project.
The frontend only needs two browser-safe values.

### 1. Get the browser-safe values

Open the Supabase Dashboard, select the **Memora** project, and go to **Project
Settings → API** (or the **Connect** dialog):

- Copy the **Project URL**, for example `https://your-project-ref.supabase.co`.
- Copy the **Publishable key**.

The project URL and publishable key are designed for browser use. **Never
copy the `service_role` key or a secret key into frontend code or a Vite
environment file.** Those keys bypass Row Level Security and must stay on a
trusted server. The client code checks for an obvious service-role key and
shows a setup warning if it finds one.

### 2. Create `.env.local`

Copy the template:

```bash
cp .env.example .env.local
```

Fill in your own values:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

`.env.local` is ignored by Git. Keep real values out of chat, screenshots,
tickets, and source control. Vite reads these values at startup, so restart
`npm run dev` after editing the file. For a deployed build, set the same two
variables in the deployment environment before running `npm run build`.

### 3. Allow the confirmation redirect

In the Supabase Dashboard, open **Authentication → URL Configuration**:

- Set **Site URL** to your local app URL, normally `http://localhost:5173`.
- Add this to **Redirect URLs**: `http://localhost:5173/auth/callback`.
- Before deploying, add the production URL too, for example
  `https://your-domain.example/auth/callback`, and update the Site URL.

Registration sends Supabase's confirmation email with this redirect. If
**Confirm email** is enabled (the usual Supabase default), the registration
screen shows a "Check your inbox" state and the user clicks the email link
before signing in. If email confirmation is turned off, registration signs
the user in immediately.

### 4. Try the auth flow

Start the app with `npm run dev`, then:

1. Visit `/register` and create an account.
2. Follow the confirmation email if you received one.
3. Sign in at `/login`.
4. Reload the page — the protected Dashboard should still open.
5. Use **Sign out** in the sidebar (desktop) or header (mobile).

### Database types

[src/types/database.types.ts](src/types/database.types.ts) is generated from
the linked project's `public` schema. Regenerate it after an approved schema
change:

```bash
supabase gen types typescript --remote --schema public > src/types/database.types.ts
```

## Project structure

```text
src/
├── components/
│   ├── auth/         Auth fields, layout, route guard, and account control
│   ├── collections/  Collection form
│   ├── dashboard/    Summary cards and lightweight charts
│   ├── layout/       App shell and brand mark
│   ├── memories/     Covers, cards, sections, and filters
│   ├── shared/       Reusable page heading and empty state
│   └── ui/           shadcn/ui components we own and can customize
├── context/          Auth, memory, and theme providers
├── hooks/            Small reusable React hooks
├── lib/              Supabase client, memory repository, auth helpers, and filters
├── pages/            One file per route
├── types/            Memory and collection models plus generated database types
├── App.tsx           Router, providers, and route configuration
├── index.css         Tailwind import, design tokens, and base styles
└── main.tsx          React entry point
```

The `@/` import alias points to `src/`. For example, `@/components/ui/button`
means `src/components/ui/button.tsx`.

## Design tokens

Design tokens live in [src/index.css](src/index.css). They define the palette,
typography, radii, shadows, and layout widths used by the app.

The palette is a single warm yellow/amber family rather than a multi-colour
theme: burnt orange for primary actions, sunflower gold for secondary
accents, and lighter or darker golds for memory types and charts. Red is kept
only for delete/error messages. Text and action colours are chosen for
contrast against both the warm light canvas and the black dark canvas.

In the navigation, the selected item uses a bright yellow accent in both
themes (bright yellow in dark mode and a brighter sunflower-gold on the light
canvas), a slightly stronger weight, and no filled background. The other
items use the normal text colour. This applies to the desktop sidebar and
mobile bottom navigation.

The light theme is defined in `:root`, and the dark theme overrides the same
tokens in `.dark`. Its page background is true `#000000` for OLED displays,
with near-black cards and subtle borders for separation. The first visit
follows your computer’s light/dark setting. Use the moon/sun button in the
top-right corner of the app to switch. Changing themes fades the colours
smoothly over about 360 ms and respects the system’s reduced-motion setting.
On desktop, the top-right button is softly visible at rest and brightens to
full opacity when the pointer comes near it or when it receives keyboard
focus. The choice is remembered in this browser.

## Important notes

- Memories, collections, favourites, and cover metadata now persist for the
  signed-in user. Row Level Security is the database security boundary.
- Never expose a `service_role` or secret key in frontend code.
- Email confirmation can be turned off temporarily while testing the app
  locally. Turn it back on before sharing the app with other people.
- The theme choice is stored only in this browser’s local storage.
- The mobile bottom navigation is fixed near the bottom of the screen and
  accounts for the iPhone home indicator area. PWA installability is not set up.
- The dev server and production build are the current verification steps.
  The project does not have a persistent automated test suite yet.
