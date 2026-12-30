# Slate Grid — Design Specification (`DESIGN.md`)

> Extracted from Stitch MCP without application code.
>
> - **Project:** `Tic-Tac-Toe` (`projects/15223835644530923997`)
> - **Design System:** `Nordic Grid - Design System` / **Slate Grid** (`assets/canvas_node_node_8867649641966576370`, v1)
> - **Target Screen:** `Tic Tac Toe` (`projects/15223835644530923997/screens/node_4435289729679578226`, `DESKTOP`, `1280 × 1994`)

---

## 1. Overview & Source Notes

**Slate Grid** is a restrained, architectural Tic Tac Toe interface built around cool slate surfaces, deep charcoal-slate (Player X) and muted teal-slate (Player O) accents, crisp `tabular-nums` typography, and minimal SVG stroke animations.

### Screen Refinements Over Base Design System
The target screen (`Tic Tac Toe`) refines several base `Nordic Grid` sticker-sheet guidelines; both are noted where relevant, with the **target screen treated as the source of truth**:

| Area | Base Design System (`designMd`) | Target Screen (`Tic Tac Toe`) |
| --- | --- | --- |
| **Game Board** | Boxed tiles (`16px` radius, `surface-container-low`) | Minimal hairline-divided 3×3 grid (`border-r-2` / `border-b-2` with `outline-variant`, no outer box) |
| **Scoreboard** | 3-column stacked scoreboard cards | 3 compact inline pill badges (`× 0`, `= 0`, `○ 0`) in a single top bar |
| **Mode Switch** | 2 modes (`2 Players`, `vs Bot`) | 3 icon-only segmented modes (`2 Players`, `vs Bot`, `Online`) |
| **Action Footer** | Labeled pill buttons (`New Round`, `Reset Scores`) | Two icon-only circular buttons (`48 × 48px`: Refresh, Trash) |
| **Accent Themes** | Single Slate palette | 4 switchable theme presets (`Slate`, `Cobalt`, `Mint`/`emerald`, `Violet`) |
| **Extended UI** | Unified Game Card only | Full page with sticky header, Game Guide cards, keyboard hints, 9-item FAQ accordion, footer, PeerJS online room panel, rematch prompt, and slide-over Settings drawer |

---

## 2. Color Palette

Dark mode uses class-based toggling (`darkMode: 'class'` on `<html>`).

### 2.1 Core Semantic Tokens (Slate — Default)

| Token | Light Mode | Dark Mode | Role / Usage |
| --- | --- | --- | --- |
| `primary` | `#1D2B3E` | `#B9C7E0` | Player X mark/text/border, primary CTA fill, active switch track, brand mark box |
| `on-primary` | `#FFFFFF` | `#233144` | Text/icons on `primary` surfaces |
| `primary-container` | `#334155` | `#334155` | Selection highlight background, container accent |
| `on-primary-container` | `#9EADC5` | `#9EADC5` | Foreground on `primary-container` |
| `secondary` | `#006A63` | `#80D5CB` | Player O mark/text/border, section eyebrows, FAQ numbers |
| `on-secondary` | `#FFFFFF` | `#003733` | Text/icons on `secondary` |
| `secondary-container` | `#99EFE5` | `#007068` | Secondary highlight container |
| `on-secondary-container` | `#006F67` | `#9AF0E5` | Foreground on `secondary-container` |
| `tertiary` | `#38270A` | `#DFC299` | Warm neutral accent (reserved token) |
| `on-tertiary` | `#FFFFFF` | `#3F2D10` | Foreground on `tertiary` |
| `tertiary-container` | `#503D1E` | `#503D1E` | Tertiary container |
| `on-tertiary-container` | `#C3A881` | `#C3A881` | Foreground on `tertiary-container` |
| `error` | `#BA1A1A` | `#FFB4AB` | Error state (reserved token) |
| `on-error` | `#FFFFFF` | `#690005` | Foreground on `error` |
| `error-container` | `#FFDAD6` | `#93000A` | Error container |
| `on-error-container` | `#93000A` | `#FFDAD6` | Foreground on `error-container` |
| `background` | `#F9F9FF` | `#0F141B` | Page background canvas |
| `on-background` | `#181C23` | `#DFE2ED` | Default text on page background |
| `surface` | `#F9F9FF` | `#0F141B` | Default surface |
| `surface-dim` | `#D7DAE4` | `#0F141B` | Dimmed surface |
| `surface-bright` | `#F9F9FF` | `#353942` | Brightened surface |
| `surface-container-lowest` | `#FFFFFF` | `#0A0E15` | Header, Unified Game Card, footer, settings drawer, FAQ items, inputs (light) |
| `surface-container-low` | `#F0F3FE` | `#181C23` | Pills, scoreboard chips, mode switch track, secondary icon buttons, guide cards, drawer row cards |
| `surface-container` | `#EBEEF8` | `#1C2027` | Winning cell fill, hover background for secondary buttons, nested segmented track |
| `surface-container-high` | `#E5E8F3` | `#262A32` | Active segmented control pill (dark), icon badges (dark), inputs (dark), hover on join btn |
| `surface-container-highest` | `#DFE2ED` | `#31353D` | Highest surface tier |
| `on-surface` | `#181C23` | `#DFE2ED` | Primary text and icons |
| `surface-variant` | `#E1E2E9` | `#44474C` | Alternate surface |
| `on-surface-variant` | `#44474C` | `#C5C6CD` | Secondary/muted text, inactive icons, nav links |
| `outline` | `#75777D` | `#8E9197` | Draw status dot, strong border token |
| `outline-variant` | `#C5C6CD` | `#44474C` | Hairline `1px` borders, `2px` game grid lines, inactive toggle track |
| `inverse-surface` | `#2C3039` | `#DFE2ED` | Inverse surface |
| `inverse-on-surface` | `#EDF0FB` | `#2C3039` | Foreground on inverse surface |
| `inverse-primary` | `#B9C7E0` | `#515F74` | Inverse primary |
| `shadow` | `#000000` | `#000000` | Shadow base |
| `scrim` | `#000000` | `#000000` | Drawer backdrop (`bg-scrim/30` light, `bg-scrim/50` dark) |

### 2.2 Accent Theme Presets (`data-accent` on `<html>`)

Overrides `primary` (Player X & primary chrome) and `secondary` (Player O & accent highlights) background, text, and border tokens:

| Preset (`data-accent`) | UI Label | Light Primary (X) | Light Secondary (O) | Dark Primary (X) | Dark Secondary (O) | Swatch Dot (Light / Dark) |
| --- | --- | --- | --- | --- | --- | --- |
| *(removed / default)* | **Slate** | `#1D2B3E` | `#006A63` | `#B9C7E0` | `#80D5CB` | `#0F172A` / `#94A3B8` |
| `cobalt` | **Cobalt** | `#1D4ED8` | `#DC2626` | `#93C5FD` | `#FCA5A5` | `#1D4ED8` / `#93C5FD` |
| `emerald` | **Mint** | `#047857` | `#B45309` | `#6EE7B7` | `#FCD34D` | `#047857` / `#6EE7B7` |
| `violet` | **Violet** | `#6D28D9` | `#BE185D` | `#C4B5FD` | `#F9A8D4` | `#6D28D9` / `#C4B5FD` |

> **Note:** On the `slate` swatch button itself, the screen uses `#0F172A` (light) / `#94A3B8` (dark) rather than the exact `primary` token (`#1D2B3E` / `#B9C7E0`).

---

## 3. Typography

### 3.1 Font Families
Loaded via Google Fonts:
- **Display / Mono (`font-display`):** `Spline Sans Mono` — weights `500`, `600` (fallback: `sans-serif` in Tailwind config; monospace metric alignment with `tabular-nums`)
- **Headline (`font-headline`):** `Wix Madefor Display` — weight `600` (fallback: `sans-serif`)
- **Title / Body / Label (`font-title`, `font-body`, `font-label`):** `Instrument Sans` — weights `400`, `500`, `600` (fallback: `sans-serif`)
- **Icon font (base design system):** `Material Symbols Outlined` (`wght,FILL@100..700,0..1`); note that the target screen actually uses **inline SVGs** for all UI icons.

### 3.2 Type Scale

| Token | Font Family | Size | Line Height | Letter Spacing | Weight | Primary Usage |
| --- | --- | --- | --- | --- | --- | --- |
| `display-md` | `Spline Sans Mono` | `36px` | `40px` | `-0.5px` | `600` | Large numeric score display (desktop, base system) |
| `display-md-mobile` | `Spline Sans Mono` | `28px` | `32px` | `-0.25px` | `600` | Numeric score display (mobile, base system) |
| `headline-md` | `Wix Madefor Display` | `22px` | `28px` | `-0.2px` | `600` | Page section headings (`h1`/`h2`), Settings drawer title |
| `title-md` | `Instrument Sans` *(or `Wix Madefor Display` for brand, `Spline Sans Mono` for scores/room code)* | `16px` | `22px` | `0px` | `600` | Brand title, inline score counts (`tabular-nums`), room code (`tracking-wider`), guide card titles, FAQ summaries, settings row titles, rematch headline |
| `body-md` | `Instrument Sans` | `14px` | `20px` | `0px` | `400` | Body copy, FAQ answers, footer links, text inputs, settings status values |
| `label-lg` | `Instrument Sans` | `14px` | `20px` | `0.1px` | `500` | Nav links, status pill text, segmented buttons, rematch CTA, reset defaults button, online connected label |
| `label-sm` | `Spline Sans Mono` | `12px` | `16px` | `0.4px` | `500` | Uppercase section eyebrows (`tracking-wider`), guide card indices (`01`–`04`), FAQ numbers (`01`–`09`), `<kbd>` shortcuts, setting status chips, online micro-labels |

---

## 4. Spacing, Shape & Elevation

### 4.1 Spacing Scale (`4px` / `8px` grid)

| Token | Value | Common Usage |
| --- | --- | --- |
| `gutter-xs` | `4px` | Score pill internal gap/padding-y, status pill padding-y, mode switch padding, segmented control gap/padding, `<kbd>` horizontal padding |
| `gutter-sm` | `8px` | Score pill padding-x, header nav gap, brand gap, status pill gap, input padding, guide card internal gap |
| `gutter-md` | `12px` | Online panel padding, settings card padding, rematch prompt padding/gap, footer action button gap, nav link padding-x |
| `gutter-lg` | `16px` | Game card padding (mobile), guide card padding, status pill padding-x, FAQ summary padding-x, settings section gap, header/footer gaps |
| `gutter-xl` | `24px` | Game card padding (desktop `sm:`), drawer padding, main section internal gaps, container horizontal padding (`sm:`) |
| `section` | `32px` | Main vertical padding (`py-section`) and gap between major page sections (`gap-section`) |
| `page-margin` | `16px` | Outer horizontal page margin on mobile |

### 4.2 Border Radius

| Token | Value | Usage |
| --- | --- | --- |
| `sm` | `8px` | Brand mark icon box (`32×32`), guide card icon badges (`36×36`), `<kbd>` keycaps, settings text inputs |
| `DEFAULT` | `12px` | General default token |
| `md` | `16px` | Mobile nav links, online host code box, join input/button, settings option cards |
| `lg` | `20px` | Online room panel, rematch prompt banner, Game Guide cards, FAQ `<details>` items |
| `xl` | `24px` | Unified Game Card shell |
| `full` | `9999px` | Score pills, mode switch track & buttons, status pill, nav active pill, header/footer circular icon buttons, toggle switches & thumbs, accent swatches, rematch/create/copy/leave/reset-defaults buttons, keyboard shortcut bar |

### 4.3 Elevation & Layering
Hierarchy uses **tonal surface steps + `1px` `outline-variant` borders** instead of heavy shadows:
- **Canvas (`z-0`):** `background` (`#F9F9FF` / `#0F141B`)
- **Primary Shell (Unified Game Card, Sticky Header, Footer):** `surface-container-lowest` + `1px` `outline-variant` border (`shadow-sm` on the game card only)
- **Nested Controls (Score pills, mode track, option cards, guide cards):** `surface-container-low` + `1px` `outline-variant` border
- **Active Segmented Pill:** `surface-container-lowest` (light) / `surface-container-high` (dark) + `shadow-sm`
- **Sticky Header:** `sticky top-0 z-30` with bottom hairline `border-b`
- **Settings Backdrop:** `fixed inset-0 z-40` with `bg-scrim/30` (light) / `bg-scrim/50` (dark)
- **Settings Drawer:** `fixed inset-y-0 right-0 z-50` with `border-l` and `shadow-lg`

---

## 5. Layout Rules & Page Structure

### 5.1 Overall Shell
- Full-height flex column (`min-h-screen w-full flex flex-col`).
- `<header>` and `<footer>` inner containers: `max-w-5xl` (`1024px`), centered, horizontal padding `16px` (`sm:24px`).
- `<main id="play">`: flex-1 centered column, padding `16px` (`sm:24px`) and vertical `32px`, section gap `32px`.

### 5.2 Sticky Header (`64px` / `h-16`)
- **Left:** Brand link (`32×32` `rounded-sm` `primary` box with `16×16` inline grid SVG, `stroke-width: 2.25`) + `Slate Grid` text.
- **Center (desktop `md:`+):** Horizontal nav links — `Play`, `Rules`, `Modes`, `FAQ`, `About`. Active link (`Play`) receives pill fill `surface-container-low` + `primary` text.
- **Right:** Settings icon button (`40×40` circle) + Mobile hamburger button (`40×40` circle, `md:hidden`).
- **Mobile Nav Drawer:** Collapsible vertical stack below header (`md:hidden`), `border-t`, `rounded-md` links.

### 5.3 Unified Game Card (`max-w-[440px]`, fluid `100%` below `440px`)
Centered vertical flex stack with padding `16px` (`sm:24px`) and gap `16px` (`sm:24px`), `rounded-xl`:
1. **Top Bar (single line, `justify-between`, `gap-gutter-sm`):**
   - **Left — Compact Scoreboard (`gap-gutter-xs`):** 3 inline pill chips (`rounded-full`, `px-2 py-1`):
     - Player X (`×` SVG `16×16`, `stroke-width: 2.75` + count)
     - Draws (`=` SVG `16×16`, `stroke-width: 2.5` + count)
     - Player O (`○` SVG `16×16`, `stroke-width: 2.75` + count)
   - **Right — Mode Switch (`role="group"`):** Pill track (`p-1`, `rounded-full`) containing 3 icon-only buttons (`32×28px`, `w-8 h-7 rounded-full`): `2 Players` (`pvp`), `vs Bot` (`bot`), `Online` (`online`).
2. **Online Room Panel (conditional, hidden unless `mode === 'online'`):**
   - `rounded-lg`, `p-3`, `surface-container-low`, `1px` `outline-variant`.
   - **Lobby View:** Heading + `Create Room` pill button; hidden-until-created Room Code box (`SG-XXXX` + `Copy Link` button); `Join` row (code input `flex-1 min-w-0`, uppercase display font + `Join` button); helper/error status text.
   - **Connected View:** Status dot (`10×10`) + `Connected · You are X/O (CODE)` + `Leave` pill button.
3. **Turn / Outcome Status Pill (centered):**
   - `role="status" aria-live="polite"`, `rounded-full`, `px-4 py-1`, `gap-2`.
   - Status dot (`10×10` `rounded-full`) + concise label (`Player X's Turn`, `Bot (O) Thinking...`, `Your Turn (X)`, `Waiting for Friend`, `Player X Wins`, `Draw Game`).
4. **3×3 Interactive Board (`aspect-square w-full relative`):**
   - CSS Grid `grid-cols-3 grid-rows-3 w-full h-full`.
   - Internal dividers only (`2px` `outline-variant`):
     - Cells `0, 1, 3, 4`: `border-r-2 border-b-2`
     - Cells `2, 5`: `border-b-2`
     - Cells `6, 7`: `border-r-2`
     - Cell `8`: no borders
   - Marks: Inline SVG `viewBox="0 0 100 100"`, sized `48×48px` (`sm:56×56px`), `stroke-width: 11`, `stroke-linecap: round`.
     - **X:** Two lines `(24,24 → 76,76)` and `(76,24 → 24,76)` in `primary`.
     - **O:** Circle `cx=50 cy=50 r=28` in `secondary`.
   - **Win Overlay SVG:** `viewBox="0 0 300 300"`, `pointer-events-none absolute inset-0`, line `stroke-width: 8`, `stroke-linecap: round`, color matches winner (`primary` or `secondary`):
     - Rows: `(24,48 → 276,48)`, `(24,150 → 276,150)`, `(24,252 → 276,252)`
     - Cols: `(48,24 → 48,276)`, `(150,24 → 150,276)`, `(252,24 → 252,276)`
     - Diagonals: `(28,28 → 272,272)`, `(272,28 → 28,272)`
5. **Rematch Prompt (conditional, hidden until round ends):**
   - `role="region"`, `rounded-lg`, `px-3 py-2`, `justify-between`.
   - Left: Outcome headline (`title-md`) + short subtext (`label-sm`).
   - Right: `Rematch` pill button (`primary` fill).
6. **Action Footer (centered, `gap-gutter-md`):**
   - **New Round:** `48×48px` circle (`primary` fill, `on-primary` refresh icon `20×20`).
   - **Reset Scores:** `48×48px` circle (`surface-container-low` fill, `outline-variant` border, trash icon `20×20`).

### 5.4 Below-the-Fold Content (`max-w-3xl` / `768px`)
- **Game Guide (`#rules`):** Centered header (`Game Guide` eyebrow, `Simple Rules, Sharp Strategy` `h1`, description `max-w-xl`), 2×2 responsive grid (`grid-cols-1 md:grid-cols-2 gap-4`) of filled cards (`01 Three in a Row`, `02 2-Player or vs Bot`, `03 Sound & Slate Mode`, `04 Online Multiplayer`). Each card has a `36×36` icon badge + right-aligned `01–04` mono index.
- **Keyboard Shortcuts Pill:** Centered wrapping flex pill (`1–9` Place mark, `Arrows` Navigate, `R` New round, `Esc` Close menu) with bordered `<kbd>` chips.
- **FAQ Section (`#faq`):** Centered header + vertical stack (`gap-2`) of 9 native `<details>` accordions (item `01` open by default). Rotating chevron `180°` when `[open]`.
- **Site Footer:** Single border-top bar, `Slate Grid © 2026` on left, 4 text links (`Rules`, `Modes`, `FAQ`, `About`) on right (`flex-col sm:flex-row`).

### 5.5 Settings Slide-Over Drawer (`#settings-panel`)
- Fixed right panel: `w-80` (`320px`) mobile, `sm:w-96` (`384px`) tablet/desktop, `p-6`, `gap-6`, `overflow-y-auto`.
- **Header:** `Settings` (`headline-md`) + `36×36` circular close button.
- **Group 1 — `GAME SETTINGS`:**
  - *Player Names:* 2-column grid of inputs (`maxlength="16"`), X focused with `primary` ring, O focused with `secondary` ring.
  - *Bot Difficulty:* Header + live status label + 3-column pill segmented control (`Casual`, `Tactical`, `Max`).
  - *Opening Move:* Header + live status label + 3-column pill segmented control (`X`, `Alt`, `O`).
- **Group 2 — `AUDIO & DISPLAY`:**
  - *Sound:* Speaker icon (on/off swap) + label (`On` / `Muted`) + `48×24px` pill switch (`16px` thumb).
  - *Dark Mode:* Moon/Sun icon swap + label (`Off` / `On`) + `48×24px` pill switch.
  - *Animations:* Arrow icon + label (`On` / `Off`) + `48×24px` pill switch.
  - *Theme Colour:* Header + live preset label + row of 4 circular `40×40px` swatch buttons with check icon on active swatch.
- **Footer (`mt-auto`):** Full-width secondary pill button `Reset Defaults`.

---

## 6. Motion & Micro-interactions

### 6.1 Timing Tokens

| Token | Duration | Delay | Easing | Usage |
| --- | --- | --- | --- | --- |
| `mark-draw` | `280ms` | `0ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | O circle stroke draw, win cell pop |
| `tile-press` | `120ms` | `0ms` | `ease-out` | Button hover/active transitions, theme/color transitions, switch thumb slide, chevron rotation |
| `win-line` | `320ms` | `80ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Winning strike-through SVG draw |

### 6.2 Keyframe Animations
- **X Mark (`mark-x-line-1` & `mark-x-line-2`):** `stroke-dasharray: 80; stroke-dashoffset: 80 → 0`, `160ms` decelerate each; stroke 2 staggered by `110ms` delay.
- **O Mark (`mark-o-circle`):** `stroke-dasharray: 180; stroke-dashoffset: 180 → 0`, `280ms` decelerate, rotated `-90deg` around center so stroke draws clockwise from 12 o'clock.
- **Win Line (`win-strike-line`):** `stroke-dasharray: 400; stroke-dashoffset: 400 → 0`, `320ms` decelerate, `80ms` delay.
- **Winning Cell Pop (`cell-win-pop`):** `scale(0.94) → scale(1.03) [60%] → scale(1)`, `280ms` decelerate.
- **Reduced Motion:** Both `@media (prefers-reduced-motion: reduce)` and user-toggled `.no-animations` on `<html>` disable all 5 animations (`animation: none !important; stroke-dashoffset: 0 !important`).

### 6.3 Synthesized Audio Feedback (Web Audio API)
Muted via Sound toggle in Settings (`isMuted`):
- **X move:** Sine oscillator `520Hz → 660Hz` (`0.08s` ramp, `0.11s` decay, gain `0.08`).
- **O move:** Sine oscillator `390Hz → 480Hz` (`0.08s` ramp, `0.11s` decay, gain `0.08`).
- **Win:** Triangle chord arpeggio `C5 (523.25Hz), E5 (659.25Hz), G5 (783.99Hz)` staggered `0.07s`, `0.25s` decay, gain `0.09`.
- **Draw:** Sine oscillator `320Hz → 260Hz` (`0.18s` linear ramp, `0.2s` decay, gain `0.07`).

---

## 7. Interactive States Matrix

| Component | Default / Inactive | Hover | Active / Pressed | Focus-Visible | Selected / Special State |
| --- | --- | --- | --- | --- | --- |
| **Board Cell** | Transparent bg, `2px` inner `outline-variant` borders | `bg-surface-container-low/60` | — | `ring-2 ring-inset ring-primary` | **Win cell:** `bg-surface-container` + `cell-win-pop` |
| **Score Pill (X / O / Draw)** | `surface-container-low` bg, `1px outline-variant` border | — | — | — | **Active turn:** `2px` border in `primary` (X) or `secondary` (O) |
| **Mode Switch Button** | Transparent bg, `on-surface-variant` icon | `on-surface` icon | — | `ring-2 ring-primary` | **Pressed (`aria-pressed="true"`):** `surface-container-lowest` (light) / `surface-container-high` (dark) bg, `on-surface` icon, `shadow-sm` |
| **Primary Circle / Pill Button** | `primary` bg, `on-primary` icon/text | `opacity-95` | `scale-95` | `ring-2 ring-primary ring-offset-2` | **Disabled (base system):** `opacity-40 pointer-events-none` |
| **Secondary Circle / Pill Button** | `surface-container-low` bg, `1px outline-variant` border, `on-surface` | `surface-container` bg | `scale-95` | `ring-2 ring-primary` | — |
| **Segmented Option (Difficulty / Starter)** | Transparent bg, `on-surface-variant` text | — | — | — | **Pressed:** `surface-container-lowest` (light) / `surface-container-high` (dark), `on-surface` text, `shadow-sm` |
| **Toggle Switch (`role="switch"`)** | **Off:** `outline-variant` track, `translate-x-0` `surface-container-lowest` thumb | — | — | `ring-2 ring-primary` | **On (`aria-checked="true"`):** `primary` track, `translate-x-6` `on-primary` thumb |
| **Accent Swatch Button** | `ring-1 ring-outline-variant`, check SVG hidden | `scale-105` | `scale-95` | `ring-2 ring-primary` | **Selected:** `ring-2 ring-offset-2 ring-primary ring-offset-surface-container-low`, check SVG visible |
| **Header Nav Link** | `on-surface-variant` text | `on-surface` text + `surface-container-low` bg | — | — | **Active (`Play`):** `surface-container-low` bg + `primary` text |
| **FAQ `<details>`** | `surface-container-lowest`, chevron `0°` | Pointer cursor | — | Native focus | **`[open]`:** Answer revealed, chevron `rotate-180` |
| **Text Input** | `surface-container-lowest` (light) / `surface-container-high` (dark), `outline-variant` border, muted placeholder | — | — | `ring-2 ring-primary` (or `ring-secondary` for Player O)* | Online join input uppercases typed text in `font-display` |
| **Status Pill Dot** | `primary` (X turn/win) | — | — | — | `secondary` (O turn/win), `outline` (Draw) |

*\*Note: Player O input in source uses `focus:ring-light-secondary` in light mode and `dark:focus-visible:ring-dark-secondary` in dark mode; standardize to `focus:ring-2` or `focus-visible:ring-2` when implementing.*

---

## 8. Accessibility, Keyboard & Persistence Rules

- **Keyboard Shortcuts (ignored when focused in `<input>`/`<textarea>` or with modifier keys):**
  - `1`–`9`: Place mark in corresponding cell (blocked during bot turn or waiting online).
  - `ArrowUp` / `ArrowDown` / `ArrowLeft` / `ArrowRight`: Move focus across the 3×3 grid with wrap-around.
  - `R` / `r`: Start a new round.
  - `Escape`: Close Settings drawer and Mobile nav drawer.
- **ARIA & Semantics:**
  - Status pill uses `role="status" aria-live="polite"`.
  - Board cells dynamically announce `"Row {r}, Column {c}, empty | X | O"`.
  - Settings drawer uses `role="dialog" aria-modal="true" aria-labelledby="settings-title"`.
  - Mode, Difficulty, Starter, and Theme Colour groups use `role="group"` with `aria-pressed` on buttons.
  - Sound, Dark Mode, and Animations toggles use `role="switch"` with `aria-checked`.
  - Decorative inline SVGs carry `aria-hidden="true"`.
  - Online copy link updates button text to `"Copied!"` for `1600ms`.
- **Client Persistence (`localStorage` key: `slate_grid_settings_v1`):**
  - Persists `mode` (`pvp` | `bot`), `botDifficulty`, `openingRule`, `isMuted`, `isDark`, `animEnabled`, `accentTheme`, and `playerNames`.
  - Does **not** persist `scores` or `online` mode.
  - Supports `?room=SG-XXXX` URL query parameter to auto-join an online room.

---

## 9. Voice & Content Strategy

- **Tone:** Ultra-concise, calm, scannable; avoid exclamation-heavy hype or verbose onboarding.
- **Examples from Screen:**
  - Status phrases: `"Player X's Turn"`, `"Bot (O) Thinking..."`, `"Your Turn (X)"`, `"Waiting for Friend"`, `"Player X Wins"`, `"Draw Game"`.
  - Button labels: `"Create Room"`, `"Copy Link"`, `"Join"`, `"Leave"`, `"Rematch"`, `"Reset Defaults"`.
  - Settings labels: `"Casual"`, `"Tactical"`, `"Max"` *(display badge: `"Unbeatable"`)*, `"X"`, `"Alt"` *(display badge: `"Alternate"`)*, `"O"`, `"On"` / `"Muted"`, `"Off"` / `"On"`.
  - Numeric displays: Strict `tabular-nums` (`0`, `1`, `2`, `01`–`09`).
