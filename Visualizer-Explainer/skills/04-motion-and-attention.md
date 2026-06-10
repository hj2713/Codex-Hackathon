# Skill: Motion and Attention (Ref: GSAP + SVG Transitions)

## Purpose
To choreograph multi-step visual timelines that guide user attention along data pipelines, using GSAP to slide gradients, scale elements, and trace curves sequentially.

## When to Use
*   Data pipeline simulations (drawing progress steps).
*   State-driven transitions (folding/unfolding panels).
*   Highlighting system transformations.
*   Pulsing or tracing flows indicating background processing activity.

## When NOT to Use
*   Static UI structures where focus is already guided by clean typography.
*   Pure text walkthroughs without visual canvases.
*   Standard business dashboards where users need data instantly (avoid slow delays).

## Principles
1.  **Choreographed Sequence:** Animations must cascade logically (left-to-right or top-to-bottom) following the narrative structure.
2.  **Focus Steer by Isolation:** Dim non-active paths (`opacity: 0.15`) while keeping the active track bright and saturated.
3.  **Active Flow Indicators:** Use moving highlights (gradient sweeps, dashed flows) to indicate direction of data transfer.

## Patterns Discovered in Repository
*   **The Orchestration Timeline:** Managed in [animation.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/animation.ts#L79-L87) using `gsap.timeline({ onStart, onComplete })`.
*   **SVG Gradient Sweeping:** Implemented via `generateGradientAnimation` by changing linear gradient stop offsets (`offset: 0%` to `100%`) using GSAP.
*   **Self-Drawing Curves:** Set up by animating `strokeDashoffset` from the path's total length to `0`.
*   **Sequential Grid Reveals:** Scaling cells via staggered circles transform `scale: 0` to `scale: 1`.

## Implementation Guidance

To construct a sequenced pipeline animation:
1.  Initialize a GSAP timeline.
2.  Combine gradient sweeps on paths with staggered entries of destination blocks.
3.  Use the following SVG path draw tracing recipe:

```typescript
// pathTracer.ts
import { gsap } from 'gsap';

export function animatePipelineTrace(pathSelector: string, duration = 0.8) {
  const path = document.querySelector(pathSelector) as SVGPathElement;
  if (!path) return;

  const length = path.getTotalLength();
  
  // Set starting values
  gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length,
    opacity: 1
  });

  // Animate path reveal
  return gsap.to(path, {
    strokeDashoffset: 0,
    duration: duration,
    ease: 'sine.inOut'
  });
}
```

## Reusable Checklist
- [ ] Centralized GSAP timeline coordinator with interrupts (`completeCurrentAnimation()`).
- [ ] Active execution paths highlighted in bold saturated colors.
- [ ] Inactive components dimmed rather than hidden.
- [ ] SVG path transitions use dynamic dash-offset mapping instead of manual frame loops.

## Anti-Patterns
*   **The Blocking Lag:** Making animations take longer than `1.5` seconds without a way to skip or fast-forward them on user click.
*   **Visual Chaos:** Triggering multiple overlapping, non-sequenced animations that make panels flash erratically.

## Adaptation Example
In a **Blockchain Explainer**, when a transaction is submitted, the line from the "User Wallet" to the "Mempool" traces itself, followed by the Mempool grid cells pulsing in a staggered sequence to show ingestion.

## AI Instructions
*When animating visual connectors, generate a GSAP timeline. Animate path draws using stroke-dasharray and stroke-dashoffset transitions, and fade gradients along paths sequentially to guide user focus.*
