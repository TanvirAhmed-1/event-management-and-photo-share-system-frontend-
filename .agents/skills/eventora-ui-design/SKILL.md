---
name: eventora-ui-design
description: >-
  Use this skill when designing, redesigning, styling, or polishing any Eventora storefront,
  customer dashboard, or admin page/component. Enforces Eventora brand tokens, shadcn/ui
  patterns, responsive grids, crisp media ratios, and visual QA checks.
---

# Eventora UI Design Skill

Follow this workflow whenever creating or improving UI components and pages in Eventora.

## Workflow

1. **Load Design System Tokens**: Read [design-system.md](./references/design-system.md) before writing UI code so every color, font, radius, spacing, and card ratio matches Eventora.
2. **Establish Clear Visual Hierarchy**:
   - Keep **one dominant primary CTA** per viewport or section (never let two equally weighted buttons or duplicate widgets compete for the same action).
   - Match button labels honestly to their real destination route (e.g., `"Start Booking"` when navigating to `/events/new`, not `"Search Events"`).
3. **Enforce Web Ergonomics & Contrast**:
   - Interactive primary inputs and CTA buttons: at least `44px` tall (`h-11` / `min-h-[48px]`–`54px`), `whitespace-nowrap`, visible `cursor-pointer`, and keyboard focus rings.
   - Readable typography: labels `>= 11px–12px`, body/control copy `>= 14px`, strong WCAG AA contrast (`>= 4.5:1` for text).
4. **Media & Grid Consistency**:
   - Package & showcase cards use **4 columns on desktop** (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5`) inside a `max-w-[1400px]` container (`Container`).
   - Card images use uniform aspect ratios (`aspect-[16/10]` or `aspect-[4/3]`) with `object-cover object-center` and accurate responsive `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"`.
   - Top image overlay badges must use `max-w-[54%] truncate` on right-side badges so they never collide with category pills on narrow cards.
5. **Architectural Constraints**:
   - Reuse existing `shadcn/ui` primitives in `src/components/ui/` and existing Redux/API hooks without inventing mock data or breaking routes.
   - Keep admin UI components modular under `src/components/ui/admin/<page>/` with **at most 300 lines per file**.
   - Follow Next.js 16 conventions in `AGENTS.md` / `node_modules/next/dist/docs/`.
6. **Verify Before Finishing**:
   - Run `node ./node_modules/typescript/bin/tsc --noEmit` in the frontend workspace and confirm exit code `0`.
