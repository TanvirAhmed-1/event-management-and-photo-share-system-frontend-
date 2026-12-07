# Eventora Design System Reference

## Brand Palette (`src/app/globals.css`)

| Role | Token / Hex | Usage |
|------|-------------|-------|
| Primary Navy | `--primary: #172554` (`#1e3a8a` hover) | Headings, active navigation pills, dark badges, primary structural contrast |
| Secondary Violet | `--secondary: #7C3AED` (`#6D28D9` hover) | Primary booking CTAs, active tabs, focused accents, price highlights |
| Accent Gold | `--accent: #F5B942` (`#eab308` hover) | Popular/tier crown badges, celebration highlights, star accents |
| Canvas Background | `--background: #F8FAFC` / `#FAF8FF` hero tint | Light neutral page backdrop |
| Card Surface | `#FFFFFF` with `border-slate-200/85` | Elevated surfaces (`shadow-xs`, `hover:shadow-xl`) |
| Foreground Ink | `#0F172A` / `#172554` / `text-slate-600` | High-contrast body and muted metadata |

## Typography (`src/app/layout.tsx`)

- **Headings (`h1`–`h6`)**: `Outfit` (`--font-outfit`), `tracking-tight` (`-0.02em`), `font-extrabold`.
- **Body & Controls**: `Inter` (`--font-inter`).

## Layout & Card Standards

- **Page Container**: `Container` (`max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8`).
- **Packages & Event Grids**: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5`.
- **Card Radius & Padding**: `rounded-2xl` on 4-column grids (`p-4` body, `p-4 pt-2.5` footer).
- **Package Image Slot**: `relative w-full aspect-[16/10] bg-slate-100 overflow-hidden` with `<Image fill className="object-cover object-center" />`.
- **Badge Anti-Collision**: Top-left category pill + top-right highlight badge (`max-w-[54%]` + `truncate` on badge label). Keep bottom overlay minimal (guest count pill only; avoid raw slug tags on images).
- **Button Rows**: Use `whitespace-nowrap` and compact horizontal padding (`px-2.5 py-2 text-[11px] font-bold` inside 2-column card footers; `min-h-[48px]`–`54px` `text-sm` for hero/page CTAs).

## Visual QA Checklist

- [ ] No overlapping badges, wrapped 2-line button labels, or cropped faces in photos.
- [ ] Single dominant CTA stands out above the fold without competing duplicate cards.
- [ ] All interactive controls show `cursor-pointer` and crisp focus visibility.
- [ ] Loading skeletons match the exact desktop column count (`lg:grid-cols-4`) and image aspect ratio (`aspect-[16/10]`).
- [ ] Admin modules stay under `300` lines per file inside `src/components/ui/admin/<page>/`.
