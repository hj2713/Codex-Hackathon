# Animation and Visualization Cookbook

This cookbook contains highly reusable animation recipes for building interactive technical explanations, dashboards, and visual pipelines.

---

## 1. Flowing Data Streams (SVG Gradient Animation)

### Purpose
To show active data transferring from one component to another along a connector path without rendering independent particles.

```mermaid
graph LR
    Path[SVG Path Element]
    Grad[LinearGradient stops offset: 0%] -->|GSAP Tween| MoveGrad[stops offset: 100%]
    style Path fill:#eee,stroke:#333
    style Grad fill:#aaf,stroke:#333
```

### Reference Implementation (Ref: src/utils/animation.ts)
We apply a custom linear gradient to the `fill` or `stroke` of our path, then animate the offset values of the gradient stops.

```html
<!-- SVG Structure -->
<svg>
  <defs>
    <linearGradient id="flow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop id="flow-stop-1" offset="0%" stop-color="#ffffff" />
      <stop id="flow-stop-2" offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#3b82f6" />
    </linearGradient>
  </defs>
  <path d="M 0,0 C 50,0 50,100 100,100" fill="none" stroke="url(#flow-gradient)" stroke-width="4" />
</svg>
```

### GSAP Recipe
```typescript
import { gsap } from 'gsap';

export function runFlowAnimation() {
  const stop1 = document.getElementById('flow-stop-1');
  const stop2 = document.getElementById('flow-stop-2');

  const tl = gsap.timeline();

  tl.fromTo([stop1, stop2],
    { attr: { offset: '0%', ['stop-color']: 'rgba(255,255,255,0)' } },
    {
      attr: { offset: '100%', ['stop-color']: 'rgba(255,255,255,0)' },
      duration: 0.8,
      ease: 'power1.inOut'
    }
  );
}
```

---

## 2. Dynamic Path Drawing (Causal Mask / Path-Tracer)

### Purpose
Animating a path drawing itself on-demand (e.g. tracing a search query or data linkage).

### Reference Implementation (Ref: src/components/Sankey.svelte)
Uses the SVG properties `stroke-dasharray` and `stroke-dashoffset` calculated dynamically from the path length.

```typescript
// pathTracer.ts
import { gsap } from 'gsap';

export function tracePath(pathElement: SVGPathElement) {
  // Get physical length of the curve
  const length = pathElement.getTotalLength();

  // Set up initial dashed offset hiding the line
  pathElement.style.strokeDasharray = `${length}`;
  pathElement.style.strokeDashoffset = `${length}`;

  // Animate path offset to 0 to draw it
  gsap.to(pathElement, {
    strokeDashoffset: 0,
    duration: 1.2,
    ease: 'power2.out'
  });
}
```

---

## 3. Staggered Matrix Cell Scaling

### Purpose
Revealing high-dimensional data grids (matrix layers) with a premium cascading scale-in effect.

### Reference Implementation (Ref: src/components/AttentionMatrix.svelte)
Combines D3 selection bindings with a GSAP staggered scale transition.

```typescript
// matrixScale.ts
import { gsap } from 'gsap';

export function scaleMatrixIn(matrixContainer: HTMLElement) {
  const cells = matrixContainer.querySelectorAll('circle.cell, rect.cell');
  
  gsap.fromTo(cells,
    { scale: 0, transformOrigin: '50% 50%', opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.6,
      stagger: {
        grid: 'auto', // GSAP auto-calculates grid dimensions for cascading
        from: 'start',
        amount: 0.4
      },
      ease: 'back.out(1.5)'
    }
  );
}
```

---

## 4. Synchronized Multi-Panel Hover Highlight

### Purpose
Hovering over a data cell in one panel highlights the corresponding inputs, calculations, and outputs in separate modules instantly.

```mermaid
graph TD
    Cell[Matrix Cell Hover] -->|Updates Store| CellState[hoveredMatrixCell Store]
    CellState -->|Triggers CSS| RowHeader[Highlight Row Header]
    CellState -->|Triggers CSS| ColHeader[Highlight Col Header]
    CellState -->|Updates| MathFormula[Formula Card updates math elements]
```

### Svelte Implementation Recipe (Ref: src/components/AttentionMatrix.svelte)
```html
<!-- ParentComponent.svelte -->
<script lang="ts">
  import { hoveredMatrixCell } from './store';
  
  export let dataRow: number;
  export let dataCol: number;
  
  $: isDimmed = $hoveredMatrixCell.row !== null && 
                 ($hoveredMatrixCell.row !== dataRow || $hoveredMatrixCell.col !== dataCol);
</script>

<div class="cell" class:dim={isDimmed}>
  <!-- Component rendering -->
</div>

<style>
  .cell {
    transition: opacity 0.15s ease-in-out;
  }
  .cell.dim {
    opacity: 0.15 !important;
  }
</style>
```

---

## 5. Folding/Unfolding Panel Transitions

### Purpose
Smoothly transition the layout when a user clicks a node to "expand" details, pushing adjacent components out of focus.

### Reference Implementation (Ref: src/components/AttentionMatrix.svelte)
```typescript
import { gsap } from 'gsap';

export function expandPanel(panelEl: HTMLElement, placeholderEl: HTMLElement) {
  const tl = gsap.timeline();
  
  // Fade out the summarized block, slide and widen the detailed panel
  tl.to(placeholderEl, {
    opacity: 0,
    display: 'none',
    duration: 0.3
  })
  .set(panelEl, {
    display: 'flex',
    width: 0,
    opacity: 0
  })
  .to(panelEl, {
    width: 'auto',
    opacity: 1,
    duration: 0.5,
    ease: 'power2.out'
  });
}
```
