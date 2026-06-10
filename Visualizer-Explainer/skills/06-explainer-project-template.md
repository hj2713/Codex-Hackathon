# Skill: Explainer Architecture & Flow Orchestration

## Purpose
To structure the architectural flow of interactive technical explainers, detailing how user inputs, background computation state engines, D3 coordinate mapping overlays, and narrative guide cards collaborate in a unified Svelte state system.

## When to Use
*   Designing multi-stage interactive visualization applications from scratch.
*   Integrating a narrative guide tour with a dynamic layout dashboard.
*   Orchestrating state triggers across decoupled visual components (SVG and HTML).

## When NOT to Use
*   Simple SaaS products with trivial forms and no overlay animations.
*   Single-purpose visualization charts.

---

## 1. The 4-Tier Explainer Architecture

A robust technical explainer divides responsibilities into four isolated architectural layers:

```text
┌────────────────────────────────────────────────────────┐
│             NARRATIVE LAYER (TextbookCard)             │
│   Stepped guide hooks -> Toggles focus selectors       │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│               CONTROL LAYER (Sandbox)                  │
│   Sliders, Input text -> Updates parameters store      │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│            STATE ENGINE LAYER (Svelte Store)           │
│   Maintains data arrays, active indexes, state locks   │
└───────────────────────────┬────────────────────────────┘
                            ▼
┌────────────────────────────────────────────────────────┐
│       RENDER LAYER (HTML Grids & Absolute SVG)         │
│   Sankey vector maps, coordinate tracker observers    │
└────────────────────────────────────────────────────────┘
```

1.  **Narrative Layer:** Drives the storyline. Stepping cards broadcast highlighting targets to the render layer.
2.  **Control Layer:** Collects sandbox settings. Manipulating parameters directly updates state stores.
3.  **State Engine Layer:** Decouples calculations from UI. Computes output vectors and exposes reactive variables.
4.  **Render Layer:** Queries active DOM elements and overlays SVG lines dynamically based on bounding calculations.

---

## 2. The Data-Flow Loop Execution

To prevent layout thrashing and circular calculation loops:
1.  **User Input:** User adjusts a slider parameter.
2.  **State Update:** Writes to Svelte Parameter Store.
3.  **Reactive Calculation:** Derived stores (or observer triggers) run heavy simulations client-side, updating the Outputs Store.
4.  **DOM Layout Reflow:** Svelte updates DOM grids and lists.
5.  **Coordinate Sync (Ticker):** After DOM renders, a `ResizeObserver` detects layout shifts, calling the SVG Overlay generator to query `getBoundingClientRect()` bounds and redraw connector paths.

```typescript
// coordinator.ts - Core Architecture Flow
import { get } from 'svelte/store';
import { activeStep, isProcessing } from '../store';

export async function handleStateTransition(newStepIndex: number) {
  // 1. Set state lock
  isProcessing.set(true);

  // 2. Trigger narrative cleanups
  cleanupPreviousHighlights();

  // 3. Update active store index
  activeStep.set(newStepIndex);

  // 4. Run step-specific actions
  executeStepSetup(newStepIndex);

  // 5. Release state lock after layout settles
  setTimeout(() => {
    isProcessing.set(false);
  }, 300);
}
```

---

## 3. Narrative-Visual Synchronization Channel

Connecting narrative sentences to visual elements is managed through DOM class injection. The guide script targets specific selector classes:

```typescript
// narrativeSync.ts - Syncing narrative steps with elements (Ref: src/utils/textbook.ts)
export function highlightTargetElements(selectors: string[]) {
  // Dim the rest of the application grid
  document.querySelectorAll('.step-container').forEach((el) => {
    (el as HTMLElement).style.opacity = '0.15';
  });

  // Highlight only the active selectors
  selectors.forEach((selector) => {
    const targets = document.querySelectorAll(selector);
    targets.forEach((target) => {
      (target as HTMLElement).style.opacity = '1';
      target.classList.add('textbook-highlight');
    });
  });
}
```

---

## 4. Reusable Checklist
- [ ] Central state machine decoupled from rendering templates.
- [ ] Strict layout orchestration (Inputs -> State -> Recalculation -> Render -> Coordinate Draw).
- [ ] Layout dimensions tracked via `ResizeObserver` to auto-trigger coordinate recalculations.
- [ ] Stepper navigation hooks clean up previous visual highlights before executing new ones.
