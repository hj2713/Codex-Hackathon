# Skill: Premium Product Feel (Ref: Design Restraint & Micro-Feedback)

## Purpose
To elevate basic functional technical layouts into premium, elite software experiences. This skill focuses on the execution of visual restraint, spacing hierarchy, animation predictability, and high-fidelity micro-feedback hooks.

## When to Use
*   All user-facing SaaS platforms, dashboards, and developer explainers.
*   Interactive demos designed for investor or executive presentations.
*   Educational onboarding tools and walkthrough panels.

## When NOT to Use
*   Internal debug outputs or simple terminal tools.
*   Purely static documentation layouts.

---

## 1. Core Principles of Premium Product Polish

### Design Restraint (Muted Base, Saturated Focus)
*   **The Rule:** Keep 90% of the screen grayscale and muted. Do not flood the canvas with generic bright neon fills.
*   **accents mapping:** Color is a tool for information transmission, not decoration. Only color components that represent active calculations or focused tokens.

### Spacing and Whitespace Rhythm
*   **The Rule:** Avoid visual clutter. Visual elements need room to breathe.
*   **Rhythm:** Maintain a minimum `2rem` (`32px`) whitespace margin separating primary pipeline containers, allowing connector lines to sweep across gaps without intersecting borders.

### Animation Timing & Easing Curves
*   **The Rule:** Do not use linear or springy, hyperactive bounces. Premium movement must feel natural, smooth, and deliberate.
*   **Easings:**
    *   *Standard Translations:* `sine.inOut` or `power1.inOut` for natural sliding.
    *   *Scaling Matrices/Cells:* `power2.out` or `back.out(1.5)` to scale up smoothly with a subtle deceleration lock.

### Predictability & Orientation Continuity
*   **The Rule:** Animations must follow natural scanning directions (e.g. left-to-right flow mapping the Western reading pattern).
*   **Flow direction:** Transitions and updates must progress downstream.

### Micro-Feedback Systems
*   **The Rule:** Hovering and clicking elements must trigger instant, low-latency visual micro-feedback.
*   **Feedback types:** Grid boundaries lighting up, tooltip positioning syncing with the cursor, and variables inside formulas highlighting dynamically.

---

## 2. Patterns Discovered in Repository

*   **Grayscale Foundation:** Background grid cells are filled with neutral white/gray (`#f9fafb`), transitioning to colored segments only when active.
*   **Dynamic Tooltips:** Uses mousemove tracking to float tooltips next to the cursor with a slight offset, using Svelte transitions for soft fades ([WeightPopovers.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/WeightPopovers.svelte#L88-L132)).
*   **Easing Reference:** Matrix circles expand with a `power2.out` curve, aligning their scaling with the speed of the tracing path ([AttentionMatrix.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/AttentionMatrix.svelte#L152-L183)).

---

## 3. Implementation Recipes

### Pattern: Eased Tooltip Tracking (Ref: src/components/WeightPopovers.svelte)
```html
<script lang="ts">
  import { fade } from 'svelte/transition';
  
  let x = 0;
  let y = 0;
  let isVisible = false;
  let tooltipText = '';

  function handleMouseMove(e: MouseEvent) {
    x = e.clientX + 10;
    y = e.clientY + 10;
  }
</script>

<svelte:window on:mousemove={handleMouseMove} />

{#if isVisible}
  <div 
    class="tooltip-box" 
    style="left: {x}px; top: {y}px;" 
    transition:fade={{ duration: 100 }}
  >
    {tooltipText}
  </div>
{/if}

<style>
  .tooltip-box {
    position: fixed;
    z-index: 1000;
    background: white;
    border: 1px solid #e5e7eb;
    padding: 0.2rem 0.5rem;
    border-radius: 0.4rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    font-size: 0.85rem;
    pointer-events: none;
  }
</style>
```

---

## 4. Reusable Checklist
- [ ] 90% of the canvas baseline relies on muted grayscale colors.
- [ ] All grid elements leave at least `3px` cell gaps to prevent borders from bleeding.
- [ ] Transitions and panel expansions use easing curves (like `power2.out` or `sine.inOut`).
- [ ] Hover states trigger immediate class changes and tooltips.
- [ ] Visual elements maintain consistent whitespace margins of at least `2rem`.

---

## 5. AI Instructions
*When styling interactive elements, implement grayscale default states. Apply bold colors only to focused items. Animate layout transitions using power2.out or sine.inOut curves, and configure custom cursor tooltips for micro-feedback.*
