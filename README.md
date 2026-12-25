# MEMORA

MEMORA is a personal life library: a calm place to keep the films, music,
products, links, ideas, and other discoveries you want to remember.

## Current milestone

**Milestone 1 — Frontend foundation and responsive app shell**

This milestone includes:

- React, TypeScript in strict mode, and Vite
- Tailwind CSS v4 with MEMORA design tokens
- shadcn/ui (Radix base, Nova preset) with Button and Card components
- React Router routes for Library, Collections, Add a memory, and unknown pages
- A desktop sidebar and a separate mobile bottom navigation
- A responsive Library empty state and simple placeholder pages

Not included yet: authentication, Supabase, saving records, image uploads,
offline data, and PWA installation. The Collections and Add pages are
intentionally UI-only for now.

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
│   ├── shared/       Reusable page heading and empty state
│   └── ui/           shadcn/ui components we own and can customize
├── hooks/            Small reusable React hooks
├── lib/              Navigation definitions and class-name utility
├── pages/            One file per route
├── App.tsx           Router configuration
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

- Nothing is saved yet. There is no backend or permanent browser storage.
- The mobile bottom navigation is fixed near the bottom of the screen and
  accounts for the iPhone home indicator area. PWA installability is not set up.
- The dev server and production build are the current verification steps.
  Automated tests can be added when there is real application logic to test.
