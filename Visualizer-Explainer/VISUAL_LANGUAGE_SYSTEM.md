# Visual Language System

This document outlines the precise aesthetic and visual design system behind **Transformer Explainer**, ensuring that future explainers and dashboards capture the same premium feel.

---

## 1. Typography System

The interface pairs clean geometric sans-serif fonts with strict monospace typefaces for data structures.

*   **Primary Typeface:** *Outfit* or *Inter* (Google Fonts) for UI labels, titles, and body copies. Creates a clean, approachable, modern appearance.
*   **Data Typeface:** Monospace (e.g. *Fira Code*, *JetBrains Mono*) for displaying token IDs, numeric values, mathematical formula cards, and code blocks.
*   **Scale Hierarchy:**
    *   *Title Large:* `1.5rem` / `Font Weight: 600`
    *   *Subtitle:* `0.9rem` / `Font Weight: 500` / `Color: Gray-400`
    *   *Data Cell:* `0.7rem` / `Font Family: Monospace` / `Color: Gray-600`

---

## 2. Color System & Accents

The system utilizes a clean, light-mode background baseline with saturated accents indicating active data channels.

*   **Background Baseline:** Clean white (`#ffffff`) or light-gray backdrop (`#f9fafb`) to keep cognitive noise low.
*   **Accents Mapping:**
    *   *Query Channel (Inputs):* Soft Blue (`#3b82f6` / `blue-500`)
    *   *Key Channel (Indices):* Soft Red (`#ef4444` / `red-500`)
    *   *Value Channel (Content):* Soft Green (`#22c55e` / `green-500`)
    *   *Attention Score (Result):* Deep Purple (`#8b5cf6` / `purple-600`)
*   **Inactive/Static Layers:** Grayscale elements (`#9ca3af` / `gray-400`) indicate inactive or bypassed channels.

---

## 3. Spacing System & Visual Density Rules

To prevent visual crowding, components use a strict relative spacing grid:

*   **Cell Gaps:** Matrix grids maintain a `3px` gap between nodes, preventing overlapping boundaries while keeping grids compact.
*   **Column Margins:** Layout steps are separated by at least `2rem` (`32px`) to leave room for curved connector paths.
*   **Padding Constraints:** All popovers and cards maintain a `1rem` (`16px`) padding margin with rounded corners (`0.5rem` / `8px`).

---

## 4. Depth & Layering System (Z-Index Stratification)

Elements are layered on a strict vertical hierarchy to prevent render clipping:

```text
Overlay Top (110)    ──► Global Tooltips (tooltip-box)
Overlay Mid (100)    ──► Math Popover Cards (weight-popover)
Visual Canvas (80)   ──► Active Connectors (sankey-top)
Interactive (50)     ──► DOM Columns, Matrix circles, Buttons
Backdrop Canvas (40) ──► Background connectors, dims
```

### Depth Aesthetics
*   **Backdrop Dims:** Collapsing panels trigger a semi-transparent white backdrop (`opacity: 0.7`) that covers adjacent components, isolating active visual pathways.
*   **Glassmorphism Borders:** Popovers use subtle box shadows (`shadow-lg`) and thin light-gray borders (`1px solid #e5e7eb`) instead of solid black borders to blend with background shapes.

---

## 5. Highlight & Focus Steering System

*   **Dashed Highlight Rings:** Focus targets are marked by a `1px dashed` blue border and a soft blue glow (`box-shadow: 0 0 10px rgba(59, 130, 246, 0.2)`).
*   **Selective Dimming:** When an element is hovered or focused via narrative, all other elements transition to `opacity: 0.15` over `150ms`.
