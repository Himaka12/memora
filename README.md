# MEMORA

MEMORA is a personal life library: a calm place to keep the films, music,
products, links, ideas, and other discoveries you want to remember.

## Current milestone

**Milestone 2 — Core memory interface**

This milestone includes:

- A typed memory model and 11 realistic sample memories
- A searchable Library with type, category, and workflow filters
- Inbox, Organized, and Archived sections
- Favourite toggles that update memory state
- Reusable memory cards with type-aware cover placeholders
- A validated Add Memory form with quick-save defaults
- An optional cover image preview using `FileReader`
- Local SVG cover art for the sample memories

Not included yet: Collections management, editing or deleting memories,
authentication, Supabase, permanent storage, offline data, and PWA
installation. The Collections page remains a placeholder.

## How data works for now

All memories live in React state inside `MemoryProvider`. The provider sits
above the router, so changes such as favourites and newly added memories
survive navigation between Library and Add Memory. **Refreshing the page
resets the library to the sample memories.** No data is written to
`localStorage`, IndexedDB, cookies, Supabase, or any other backend.

The layers are deliberately separate:

- `src/types/memory.ts` defines the `Memory` model and its type unions.
- `src/data/sample-memories.ts` contains the sample records.
- `src/lib/library-filters.ts` contains pure search, filter, sort, and category helpers.
- `src/context/MemoryProvider.tsx` owns the in-memory state and actions.
- `src/components/memories/` contains presentational memory components.

A future Supabase milestone can replace the provider and filter helpers with a
database-backed data layer without rewriting the cards or form.

## Temporary image previews

The Add Memory form reads a chosen image with `FileReader` and stores the
resulting data URL in React state. It is never uploaded. The preview and the
image on the related card disappear when the page refreshes. Images must be
under 8 MB.

## Stack

- [React](https://react.dev/) and [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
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

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build locally |

## Project structure

```text
src/
├── components/
│   ├── layout/       App shell and brand mark
│   ├── memories/     Covers, cards, sections, and filters
│   ├── shared/       Reusable page heading and empty state
│   └── ui/           shadcn/ui components we own and can customize
├── context/          In-memory memory provider and context
├── data/             Sample memory records
├── hooks/            Small reusable React hooks
├── lib/              Memory metadata, filters, navigation, and utilities
├── pages/            One file per route
├── types/            Shared TypeScript models
├── App.tsx           Router and provider configuration
├── index.css         Tailwind import, design tokens, and base styles
└── main.tsx          React entry point
```

The `@/` import alias points to `src/`. For example, `@/components/ui/button`
means `src/components/ui/button.tsx`.

## Design tokens

Design tokens live in [src/index.css](src/index.css). They define the palette,
typography, radii, shadows, and layout widths used by the app.

The palette follows the initial MEMORA direction. The secondary text and
primary action colours are slightly deeper than the initial swatches so text
remains readable against light backgrounds (WCAG AA contrast).

## Important notes

- There is no backend yet. Every addition and favourite change is temporary.
- The mobile bottom navigation is fixed near the bottom of the screen and
  accounts for the iPhone home indicator area. PWA installability is not set up.
- The dev server and production build are the current verification steps.
  The project does not have a persistent automated test suite yet.
