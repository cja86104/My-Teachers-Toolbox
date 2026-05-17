# My Teachers Toolbox — Brand Colors

**Established:** May 2026 during an app-wide color sweep that removed ~440 leftover orange/rose/pink/purple references from the prior brand. The current palette is **blue/sky** to match the sidebar gradient (`from-sky-50 to-blue-100`).

## Primary palette

Use these for all chrome — backgrounds, borders, banners, buttons, badges, icons, gradients, hovers, focus rings.

| Role | Tailwind | Hex |
|---|---|---|
| Primary | `blue-500` | `#3b82f6` |
| Primary hover | `blue-600` | `#2563eb` |
| Primary dark | `blue-700` | `#1d4ed8` |
| Accent (secondary) | `sky-500` | `#0ea5e9` |
| Accent hover | `sky-600` | `#0284c7` |
| Light tints | `blue-50`, `sky-50`, `blue-100`, `sky-100` | — |
| Brand dark (gradient stops) | `blue-800` `#1e40af`, `blue-900` `#1e3a8a`, `blue-950` `#172554` | — |

### Canonical patterns

- **Default button gradient:** `bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white`
- **Icon-tile background:** `bg-gradient-to-br from-blue-100 to-sky-100 text-blue-700` (or `to-blue-200` for slightly stronger)
- **Card border:** `border-blue-200` or `border-blue-300/50` for translucent
- **Focus ring:** `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2`
- **Light page bg gradient:** `bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100`
- **Sidebar palette (already established):** `from-sky-50 to-blue-100`, active state `from-sky-300 to-blue-300`
- **Trial / promotion badge (amber, intentionally distinct):** `bg-amber-100 text-amber-900 border-amber-200`

## Colors that are OFF-BRAND

These should NOT appear anywhere in chrome (page backgrounds, banners, borders, button gradients, hover states, focus rings, icon containers, page titles):

- **orange** — was the previous primary brand color before May 2026, now retired
- **rose** — was paired with orange in old gradient buttons
- **pink** — was used for form-input borders in older surfaces
- **purple** — was used for accent cards
- **indigo** — was a gradient stop on buttons; now replaced with `sky`
- **violet** — was used once; retired
- **fuchsia** — never used legitimately

If you see any of these in a new PR or AI-generated code that isn't covered by the per-category exceptions below, treat it as a regression.

## Semantic colors (KEEP)

These carry meaning and stay regardless of brand:

| Color | Meaning | Example |
|---|---|---|
| **Red** | Danger / destructive / true emergency | Delete buttons, fire-severity alerts, error toasts |
| **Amber / yellow** | Warning / tip / callout | `bg-amber-50 border-amber-500` warning strips, Teacher Notes block, Management Tips |
| **Green / emerald** | Success / active / published status | Active subscription badge, "published" lesson plan badge |

**Important:** these are kept only when used **alone** — not paired with orange. The old brand often used `from-red-500 to-orange-500` and `from-amber-500 to-orange-500` for "severity" or "emergency" — those gradients were retired during the May 2026 sweep. Use pure red or pure amber if semantic meaning is needed.

## Per-category color coding (KEEP)

Multi-color palettes are allowed when each color identifies a distinct category and the visual variety helps users scan/distinguish. Established cases:

- **Differentiation tiers in lesson plans** (`app/(dashboard)/planner/[id]/lesson-plan-client.tsx`): Below Grade (blue), On Grade (slate), Above Grade (purple), ELL Support (green), Special Needs (rose) — 5 distinct tiers
- **Activity-type icons** (`components/dashboard/activity-feed.tsx`): Target=purple, CheckSquare=orange, Share2=indigo, MessageSquare=pink, plus green/blue/teal/red/slate — one per activity event type
- **Notification-type icons** (`components/notifications/notification-bell.tsx`): MessageSquare=purple, Clock=orange — per notification type
- **Per-grade colors** (`app/(dashboard)/emergency/assessment/grade-calculator.tsx`): A/B/C/D letter grades each have their own color (orange for D-range is intentional)
- **Per-emotion array** (`app/(dashboard)/emergency/sel/check-in-tools.tsx`): emotional state checker — orange, pink, purple, etc. per emotion
- **Product preset data** (`components/documents/desktop-name-label-generator.tsx`): "Rainbow Fun", "Sunset Warm" name-label presets — these are user-pickable visual styles, colors are the product
- **Per-scenario colors** (`components/emergency/emergency-scenarios.tsx`): one color per scenario type

If you need to add a new per-category palette, follow this rule: **the user must be able to tell at a glance which tier/type/category they're looking at, and the colors must distinguish meaningful categories — not just decorate.**

## What changed during the May 2026 sweep

- Started: 510 off-brand color references across 91 files
- Ended: ~92 references remaining, all in deliberate per-category use
- ~440 swaps applied
- All chrome (banners, borders, badges, gradient buttons, hovers, focus rings, page H1 colors, hex CSS variables in `<style jsx>`) migrated from orange/rose/pink/purple → blue/sky
- `components/ui/button.tsx` default variant — every default `<Button>` in the app now uses `bg-blue-500 hover:bg-blue-600`
- `components/ui/input.tsx`, `select.tsx`, `textarea.tsx` — focus rings → blue
- `components/dashboard/sidebar.tsx` and `mobile-nav.tsx` share the same `from-sky-50 to-blue-100` palette
- Landing page CSS variables renamed `--orange*` → `--accent*` with blue values
- Public default portal theme color: `#f97316` → `#2563eb`

## Production gotcha — updating subscription fields via SQL

The `profiles` table has a `prevent_profile_tampering()` trigger that blocks direct UPDATE on `subscription_tier`, `subscription_status`, `subscription_period_end`, `trial_ends_at`, and `payment_failed_at` unless the caller is the `service_role`. For admin-grant SQL, wrap in a transaction with a scoped JWT claim:

```sql
BEGIN;
SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true);
UPDATE public.profiles SET ... WHERE email = '...';
COMMIT;
```

The `true` argument to `set_config` makes the claim local to the transaction so it auto-resets.
