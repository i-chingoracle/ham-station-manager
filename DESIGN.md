# Design Brief

## Direction

Receiver Night — a calm, instrument-panel logbook that treats every QSO row like a reading on a well-built radio.

## Tone

Industrial-utilitarian with warm precision: dense, legible, and trustworthy, never decorative.

## Differentiation

A logbook that reads like a tuned receiver — amber dial accents, phosphor-green confirmation signals, and monospaced callsigns with tabular figures on a cool slate chassis.

## Color Palette

| Token      | OKLCH          | Role                                   |
| ---------- | -------------- | -------------------------------------- |
| background | 0.155 0.012 245 | Cool slate chassis, app canvas        |
| foreground | 0.94 0.008 240  | Primary text                          |
| card       | 0.198 0.014 244 | Panels, log rows, dial surfaces       |
| primary    | 0.77 0.155 70   | Amber dial — CTAs, active nav, focus  |
| accent     | 0.7 0.15 158    | Phosphor green — confirmed / signal   |
| muted      | 0.242 0.014 244 | Inputs, secondary surfaces, gaps      |

## Typography

- Display: Space Grotesk — headings, page titles, stat values
- Body: Figtree — labels, tables, forms, prose
- Mono: JetBrains Mono — callsigns, frequencies, UTC stamps, counts
- Scale: hero `text-4xl md:text-5xl font-bold tracking-tight`, h2 `text-xl font-semibold`, label `text-xs font-semibold uppercase tracking-widest`, body `text-sm`

## Elevation & Depth

Flat slate layers separated by 1px borders; only popovers and the QSO entry sheet lift with `shadow-elevated`, never glow. Recessed dial wells use `.panel-inset`.

## Structural Zones

| Zone    | Background            | Border             | Notes                                    |
| ------- | --------------------- | ------------------ | ---------------------------------------- |
| Header  | `bg-card`             | `border-b`         | Page title + UTC clock + quick actions   |
| Sidebar | `bg-sidebar`          | `border-r`         | Fixed nav, grouped OPERATE/AWARDS/STATION |
| Content | `bg-background`       | —                  | Cards on card; alternating `bg-muted/30` |
| Footer  | `bg-muted/40`         | `border-t`         | Sync/status strip, save state            |

## Spacing & Rhythm

Compact 4/8/12px micro-spacing for table density, 24–32px section gaps, 40px+ on mobile for tap targets.

## Component Patterns

- Buttons: 6px radius, amber solid primary, ghost secondary, 2px focus ring
- Cards: 6px radius, `bg-card`, 1px border, `shadow-subtle`
- Log rows: `.log-row` hover/focus tint; focus draws a 2px amber left inset bar
- Badges: pill, status-worked (blue) / confirmed (green) / credited (amber) / missing (muted)
- Dividers: `.dial-divider` — hairline with a 2rem amber tick at the left

## Motion

- Entrance: `fade-up` 250ms on page and panel mount
- Hover: border + background shift, 150–200ms cubic-bezier
- Decorative: `pulse-signal` on live/unsaved indicators only

## Constraints

- Accurate records over decoration; no gradients as page backgrounds
- Tabular figures everywhere numbers align in columns
- Keyboard-first: visible focus rings, no hover-only affordances

## Signature Detail

Status chips encode worked / confirmed / credited as three distinct signal colors, making award progress readable at a glance.
