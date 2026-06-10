# Skill: Interactive Learning (Ref: Parameter Sandbox Systems)

## Purpose
To build sandboxed interactive playgrounds where users modify inputs and parameters, seeing calculations and visualizations update instantly in a tight cause-and-effect loop.

## When to Use
*   Tuning tools (hyperparameter adjustments, filter sliders).
*   Visual simulators (blockchain mining, network routing cost, database sharding configs).
*   Financial model dashboards (calculating interest rates, stock projections).
*   Developer API sandboxes.

## When NOT to Use
*   Simple analytics charts that show static historically recorded datasets.
*   Basic presentation pages with fixed animation loops.

## Principles
1.  **Direct Agency:** Users must be able to input custom data (text, floats, sliders) to break the "textbook" mold.
2.  **Instantaneous Response:** Calculations must run in-browser (locally) or via lightweight WebSocket paths to keep visual latency below `100ms`.
3.  **Visual Scent of Change:** Highlight modified values (e.g. changing color profiles of cells that were updated due to a parameter shift).

## Patterns Discovered in Repository
*   **The Input Router:** Found in [data.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/data.ts) where `runModel` and `adjustTemperature` manage input data parsing.
*   **WASM Computation Engine:** GPT-2 inference is run directly in the browser via `onnxruntime-web` using cached weights, avoiding server bottlenecks.
*   **Parameter Observers:** Svelte store subscriptions inside [+page.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/routes/+page.svelte#L104-L161) track changes to the prompt (`$inputText`), temperature (`$temperature`), and sampling strategy (`$sampling`) and call recalculation updates immediately.

## Implementation Guidance

To construct a sandbox system:
1.  Create a unified parameters store.
2.  Bind input elements (sliders, select dropdowns) directly to the store value.
3.  Expose recalculation triggers that subscribe to store updates, running computations and saving outputs to a results store.

```typescript
// sandboxManager.ts
import { writable } from 'svelte/store';

// Sandbox State Stores
export const configParam = writable(5);
export const userQuery = writable('Hello World');
export const results = writable<any>(null);

// Recalculation Trigger
configParam.subscribe((val) => {
  runCalculation(val, userQuery);
});

function runCalculation(param: number, query: any) {
  // Execute local simulation or mock response
  const output = mockEngine(param, query);
  results.set(output);
}
```

## Reusable Checklist
- [ ] User parameters bind directly to reactive stores.
- [ ] Calculations complete client-side or use lightweight mock templates to minimize latency.
- [ ] Changing a parameter updates visualizations and mathematical formulas simultaneously.
- [ ] Loading indicators are rendered while the simulation updates.

## Anti-Patterns
*   **Blocking Recalculation:** Forcing full page refreshes when a slider changes.
*   **Data Thrashing:** Re-running computationally heavy simulations on every single drag tick of a slider (throttle/debounce or use optimized parameters adjustment functions).

## Adaptation Example
In a **Blockchain Mining Explainer**, the user modifies the "Difficulty Level" using a slider. The engine immediately runs a hashing loop in-browser to find a valid nonce, visualizing the speed of mined blocks matching the target zeros in real time.

## AI Instructions
*When building simulator dashboards, bind all control inputs to active state stores. Run computations locally when possible to provide instant visual feedback on visual pipelines.*
