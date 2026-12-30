---
name: "Slate Grid"
description: "A refined, architectural slate design system pairing deep charcoal-slate and muted teal-slate accents with Wix Madefor Display, Instrument Sans, and Spline Sans Mono typography."
---

## Overview

Slate Grid is a restrained, precision-focused design system built for a minimal Tic Tac Toe game interface. It prioritizes instant visual clarity, effortless touch and pointer ergonomics, and calm focus by stripping away decorative chrome in favor of cool slate surfaces, crisp tabular numerals, and expressive SVG mark animations.

## Colors

The palette pairs a deep Charcoal Slate primary (`#1D2B3E` / `#334155`) for Player X with a muted Teal Slate secondary (`#006A63` / `#99EFE5`) for Player O, anchored on cool slate-tinted paper surfaces (`#F9F9FF` and `#FFFFFF`) with deep slate ink (`#181C23`) in light mode, and rich obsidian-slate surfaces (`#0F141B` and `#181C23`) in dark mode.

```yaml
colors:
  light:
    primary: "#1D2B3E"
    on-primary: "#FFFFFF"
    primary-container: "#334155"
    on-primary-container: "#9EADC5"
    secondary: "#006A63"
    on-secondary: "#FFFFFF"
    secondary-container: "#99EFE5"
    on-secondary-container: "#006F67"
    tertiary: "#38270A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#503D1E"
    on-tertiary-container: "#C3A881"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9FF"
    on-background: "#181C23"
    surface: "#F9F9FF"
    surface-dim: "#D7DAE4"
    surface-bright: "#F9F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F0F3FE"
    surface-container: "#EBEEF8"
    surface-container-high: "#E5E8F3"
    surface-container-highest: "#DFE2ED"
    on-surface: "#181C23"
    surface-variant: "#E1E2E9"
    on-surface-variant: "#44474C"
    outline: "#75777D"
    outline-variant: "#C5C6CD"
    inverse-surface: "#2C3039"
    inverse-on-surface: "#EDF0FB"
    inverse-primary: "#B9C7E0"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#B9C7E0"
    on-primary: "#233144"
    primary-container: "#334155"
    on-primary-container: "#9EADC5"
    secondary: "#80D5CB"
    on-secondary: "#003733"
    secondary-container: "#007068"
    on-secondary-container: "#9AF0E5"
    tertiary: "#DFC299"
    on-tertiary: "#3F2D10"
    tertiary-container: "#503D1E"
    on-tertiary-container: "#C3A881"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F141B"
    on-background: "#DFE2ED"
    surface: "#0F141B"
    surface-dim: "#0F141B"
    surface-bright: "#353942"
    surface-container-lowest: "#0A0E15"
    surface-container-low: "#181C23"
    surface-container: "#1C2027"
    surface-container-high: "#262A32"
    surface-container-highest: "#31353D"
    on-surface: "#DFE2ED"
    surface-variant: "#44474C"
    on-surface-variant: "#C5C6CD"
    outline: "#8E9197"
    outline-variant: "#44474C"
    inverse-surface: "#DFE2ED"
    inverse-on-surface: "#2C3039"
    inverse-primary: "#515F74"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A technical, calm pairing: **Wix Madefor Display** handles game titles and section headings, **Instrument Sans** gives player labels and action buttons clean neo-grotesque clarity, and **Spline Sans Mono** renders scoreboard counts, turn indicators, and round counters with strict `tabular-nums` alignment.

```yaml
typography:
  display-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Spline Sans Mono"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

The layout centers a single **Unified Game Card** (max-width `440px` on desktop, fluid `100%` with `16px` outer gutters on mobile) inside a balanced viewport. Internal spacing follows a strict `4px` / `8px` grid so the header, 3-column scoreboard, 3x3 board, and footer controls align cleanly at every breakpoint.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on tonal layering and subtle `1px` hairline borders (`outline-variant`) rather than heavy drop shadows. The outer game card sits on `surface-container-lowest` (`#FFFFFF`) over a cool slate `background` (`#F9F9FF`) with a soft ambient shadow, while individual 3x3 board tiles rest on `surface-container-low` (`#F0F3FE`) and lift slightly on hover.

## Shapes

Soft tactile tiles define the board: `16px` (`rounded-lg`) for the 3x3 game cells and scoreboard cards, `24px` (`rounded-xl`) for the unified game card shell, and `9999px` (`rounded-full`) pill geometry for primary action buttons, mode switches, and the volume toggle.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, tactile, and purposeful. X and O SVG strokes animate smoothly via `stroke-dashoffset` (`280ms` cubic-bezier decelerate) as each mark is drawn onto the tile. Winning cells pulse subtly and a winning strike-through line draws across the 3x3 grid. Button presses and tile hovers respond within `120ms`. Respect `prefers-reduced-motion`.

```yaml
motion:
  mark-draw:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  tile-press:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  win-line:
    duration: 320ms
    delay: 80ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

Copy is ultra-concise and scannable: short status phrases (`"Player X's Turn"`, `"Player O Wins"`, `"Draw Game"`), single-word or two-word action labels (`"New Round"`, `"Reset Scores"`, `"2 Players"`, `"vs Bot"`), and tabular numeric counters (`0`, `1`, `2`). Avoid exclamation-heavy hype or unnecessary instructions.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
