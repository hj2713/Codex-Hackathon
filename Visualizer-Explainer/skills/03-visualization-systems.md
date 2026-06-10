# Skill: Visualization Systems (Ref: Svelte + D3 SVG Layouts)

## Purpose
To build responsive, absolute vector diagram canvases that connect relative HTML elements by mapping coordinates dynamically using browser bounding boxes and element resize listeners.

## When to Use
*   Node-link diagram pipelines.
*   Data flow visualizers (Sankey, flowcharts, system topology maps).
*   Data structure grids (matrices, heatmaps, trees).
*   Multi-panel dashboards requiring visual connector lines.

## When NOT to Use
*   Standard business charts (line, bar, pie) that do not require layout-element connections (use standard charting libraries).
*   Static infographics.

## Principles
1.  **Coordinate Fluidity:** Graphics must survive panel shifts, scroll movements, and screen resizes.
2.  **Decoupled Layout:** Let HTML/CSS handle grid structure (Flexbox/Grid), and overlay absolute SVGs to draw linkages.
3.  **Visual Scent Layering:** Layer SVGs using `z-index` stratification (e.g. background paths beneath components, highlights above components).

## Patterns Discovered in Repository
*   **The SVG Layer Overlay:** Found in [Sankey.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/Sankey.svelte#L707-L721), hosting two SVG overlays (`sankey-back` and `sankey-top`) stacked around Svelte components.
*   **Dynamic Coordinate Sync:** Element bounds are measured relative to the viewport using `getBoundingClientRect()` adjusted by `window.scrollX` and `window.scrollY`.
*   **Grid Resizing Listeners:** Registers a `ResizeObserver` mapping to target layouts to recalculate vector paths on dimensions change.

## Implementation Guidance

To construct a coordinate-synced layout system:
1.  Wrap your layout in a relative container container.
2.  Overlay an absolute SVG canvas spanning the full width/height.
3.  Use the following coordinate mapping recipe to draw linkages:

```typescript
// pathCalculator.ts
export function computeCurve(sourceSelector: string, targetSelector: string): string {
  const sourceEl = document.querySelector(sourceSelector);
  const targetEl = document.querySelector(targetSelector);

  if (!sourceEl || !targetEl) return '';

  const sourceRect = sourceEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();

  const scrollTop = window.scrollY;
  const scrollLeft = window.scrollX;

  // Compute curve endpoints
  const startX = sourceRect.right + scrollLeft;
  const startY = sourceRect.top + scrollTop + sourceRect.height / 2;
  const endX = targetRect.left + scrollLeft;
  const endY = targetRect.top + scrollTop + targetRect.height / 2;

  // Dynamic curve bezier controls
  const controlOffset = Math.min(120, (endX - startX) * 0.4);

  return `
    M ${startX},${startY}
    C ${startX + controlOffset},${startY} ${endX - controlOffset},${endY} ${endX},${endY}
  `;
}
```

## Reusable Checklist
- [ ] Relative layout wrapper with absolute child SVG canvas.
- [ ] Viewport scroll offsets (`window.scrollY/X`) added to `getBoundingClientRect()` outputs.
- [ ] `ResizeObserver` bound to all grid elements that can shift layouts.
- [ ] D3 selections nested in Svelte reactive triggers (`$: if (data && svgEl)`) for responsive rendering.

## Anti-Patterns
*   **Fixed Coordinates:** Hardcoding pixel values (`M 100,50 L 300,50`), leading to broken linkages on screen size changes.
*   **Continuous Polling:** Re-running coordinate calculations inside a continuous loop (use resize/scroll event listeners).

## Adaptation Example
In a **RAG Explainer**, the connection paths link the "Query Text" container to the matching "Knowledge Chunk" nodes inside a D3 force-directed grid container. If the knowledge grid expands or shifts, the curves stretch and reposition seamlessly.

## AI Instructions
*When drawing connecting lines between layout blocks, overlay an absolute SVG canvas. Query element bounding rects dynamically, compute bezier paths using viewport scrolls, and recalculate paths on window resize.*
