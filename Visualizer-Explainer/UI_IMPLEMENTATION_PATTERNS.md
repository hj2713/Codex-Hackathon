# UI Implementation Patterns: Reference Architecture

This document catalogs the exact engineering patterns, architecture, and coding paradigms used to construct the interactive frontend of **Transformer Explainer**. Use this as an executable reference for building high-fidelity visual dashboards, interactive diagrams, and onboardings.

---

## 1. Svelte Component Composition Architecture

The application implements a decoupled, three-tier component system:
1.  **Layout Controller (`+page.svelte`):** Sets up the visual grid, manages fullscreen dimension stores, and hosts the canvas overlays.
2.  **Structural Components (`Mlp.svelte`, `Embedding.svelte`):** Fluid CSS layout blocks that represent pipeline stages. They render columns, matrices, and labels.
3.  **Active Overlays (`WeightPopovers.svelte`, `Sankey.svelte`):** Absolutely-positioned wrappers containing SVG paths, pointer-tooltips, and math overlay panels.

### Key Pattern: Svelte Responsive Coordinate Broadcasting
Because layout positions shift with screen resizing and panel expansions, structural components do **not** handle drawing their own connections. Instead, they expose class handles, which the overlays select and query:

```html
<!-- ExampleComponent.svelte (Structural Layer) -->
<div class="operation-step resize-watch">
  <div class="label">Token Input</div>
  <div class="vector-column column">
    {#each items as item}
      <div class="cell vector-target" data-index={item.id}>
        <!-- Matrix cell / vector block -->
      </div>
    {/each}
  </div>
</div>
```

---

## 2. Visual State Management & Store Design

The state machine is built with Svelte's reactive stores to decouple calculations from visual animations.

### Combined Store Setup Pattern
Store variables are structured to isolate user parameter adjustments from the core heavy-lifting calculations:

```typescript
// store.ts - State Management Reference (Ref: src/store/index.ts)
import { writable, derived } from 'svelte/store';

// Base inputs
export const inputText = writable('Data visualization');
export const blockIdx = writable(0);
export const expandedBlock = writable<{ id: string | null }>({ id: null });

// Computed visual models (derived to optimize execution cascades)
export const tokens = writable<string[]>([]);
export const isModelRunning = writable(false);
export const isOnAnimation = writable(false);

// Active hover states (broadcasted globally for cross-component focus)
export const hoveredMatrixCell = writable({ row: null, col: null });
export const tooltip = writable<string | null>(null);
```

### Decoupled Animation Locks
To prevent user interactions from breaking timelines during layout transitions, the system utilizes state locks (`isExpandOrCollapseRunning`):

```typescript
// Prevent concurrent animations
export const isExpandOrCollapseRunning = writable(false);
```

---

## 3. Dynamic Coordinate Synchronization

The visual highlight of the application—SVG paths linking separate DOM elements—is achieved via dynamic bounding box calculation.

### Pattern: Coordinate-Tracking Resize Observer
This pattern synchronizes absolute SVG positions with relative DOM boxes:

```typescript
// coordinateSync.ts - (Ref: src/components/Sankey.svelte)
import { onMount } from 'svelte';

let svgEl: SVGElement;
let resizeObserver: ResizeObserver;

function calculateCoords() {
  const scrollTop = window.scrollY;
  const scrollLeft = window.scrollX;

  // Query source and target DOM elements
  const sources = document.querySelectorAll('.source-vector');
  const targets = document.querySelectorAll('.target-vector');

  const paths = Array.from(sources).map((src, i) => {
    const sourceRect = src.getBoundingClientRect();
    const targetRect = targets[i]?.getBoundingClientRect();

    if (!sourceRect || !targetRect) return '';

    // Calculate bezier control points dynamically
    const startX = sourceRect.right + scrollLeft;
    const startY = sourceRect.top + scrollTop;
    const endX = targetRect.left + scrollLeft;
    const endY = targetRect.top + scrollTop;

    const curveOffset = Math.min(100, (endX - startX) * 0.5);

    return `
      M ${startX},${startY}
      C ${startX + curveOffset},${startY} ${endX - curveOffset},${endY} ${endX},${endY}
      L ${endX},${targetRect.bottom + scrollTop}
      C ${endX - curveOffset},${targetRect.bottom + scrollTop} ${startX + curveOffset},${sourceRect.bottom + scrollTop} ${startX},${sourceRect.bottom + scrollTop}
      Z
    `;
  });

  // Render paths into SVG using D3 or Svelte reactivity
}

onMount(() => {
  // Bind resize observer to layout watchpoints
  resizeObserver = new ResizeObserver(() => {
    calculateCoords();
  });

  const watchpoints = document.querySelectorAll('.resize-watch');
  watchpoints.forEach((el) => resizeObserver.observe(el));

  return () => resizeObserver.disconnect();
});
```

---

## 4. CSS/SCSS Structure and Z-Index Stratification

To keep overlay structures layered cleanly, the style system uses centralized variable files that declare structural layers explicitly.

### Z-Index System Design (Ref: src/styles/variables.scss)
```scss
// variables.scss
$DIM_INDEX: 40;                 // Background backdrop layer
$PARTIAL_DIM_INDEX: 41;         // Partial fade layers (left/right)
$VECTOR_INDEX: 50;              // Standard UI elements (must exceed dims)
$COLUMN_TITLE_INDEX: 55;        // Section labels
$EXPANDED_ATTENTION_INDEX: 80;  // Highlighted paths
$POPOVER_INDEX: 100;            // Tooltips and math popover cards
$TOOLTIP_INDEX: 110;            // Global hover cursor boxes
```

### Scoped vs. Global Styles
*   Global rules (`global.scss`) handle structural elements, margins, and custom scrollbar designs.
*   Scoped CSS (`:global(class)`) handles focus steering classes (such as `.textbook-highlight`), allowing narrative components to selectively color and highlight inner DOM structures of child components.
