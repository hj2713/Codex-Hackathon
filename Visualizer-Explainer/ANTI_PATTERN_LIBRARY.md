# Anti-Pattern Library

This document contains negative engineering and UX patterns that would degrade the quality of an explainer or complex visual product. Each anti-pattern includes a case analysis of how the reference implementation avoids it.

---

## 1. The Disjointed Jump (Abrupt Context Switch)

### Description
Swapping components instantly (e.g. going from a high-level flowchart to a low-level code view) without spatial animation, causing the user to lose spatial context (where did my block go?).

### Why it is Harmful
Forces the user's brain to reconstruct the visual layout from scratch, increasing cognitive load and distracting from the technical explanation.

### How the Repository Avoids It
*   **The Mechanism:** Click animations do not reload screens. They expand the existing card container dimensions smoothly via a GSAP timeline, fading out the surrounding elements with backdrop dims rather than removing them from the DOM.
*   **Code Reference:** `isExpandOrCollapseRunning` state lock inside [AttentionMatrix.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/AttentionMatrix.svelte#L106-L236).

### Prevention Rule
Always use container-scale transformations or smooth translations when revealing detailed panels nested inside parent grids.

---

## 2. Static Coordinate Layouts (Coordinate Misalignment)

### Description
Hardcoding SVG path origins (`x1`, `y1`) or dimensions based on static desktop resolutions instead of querying active client layouts dynamically.

### Why it is Harmful
If the browser window resizes, or if the user is viewing on a smaller screen (or expands a sidebar), visual connection paths get misaligned, breaking the diagram.

### How the Repository Avoids It
*   **The Mechanism:** Uses a combination of `getBoundingClientRect()` inside a `ResizeObserver` framework to query layout boundaries on the fly.
*   **Code Reference:** `resizeObserver = new ResizeObserver(updateSvgs)` inside [Sankey.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/Sankey.svelte#L641-L655).

### Prevention Rule
Never hardcode path bounds. Bind layout coordinates to an element dimensions listener (such as `ResizeObserver`) and recalculate bezier paths dynamically.

---

## 3. Playback Blocks (Non-Interruptible Timeline)

### Description
Creating long, complex animation sequences that block user inputs, forcing the user to sit through a progress sequence before they can type or hover.

### Why it is Harmful
Brecks user exploration agency. Users feel trapped, leading to frustration and disengagement.

### How the Repository Averts It
*   **The Mechanism:** Provides an explicit `completeCurrentAnimation` function. When a user runs a new token generation or triggers adjustments, the active GSAP timeline is instantly fast-forwarded to its final state (`progress(1)`), clearing the queue.
*   **Code Reference:** `completeCurrentAnimation()` inside [animation.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/animation.ts#L66-L70).

### Prevention Rule
If an animation sequence exceeds `300ms`, ensure it can be instantly fast-forwarded or cancelled upon user interaction.

---

## 4. Visual Noise Overload (High Dimensionality Exposure)

### Description
Displaying all data dimensions simultaneously (e.g., trying to draw all 12 heads and all 12 blocks of a model at the same time).

### Why it is Harmful
Fills the screen with too many elements, rendering the visualization unreadable.

### How the Repository Averts It
*   **The Mechanism:** Restricts visibility to a single selected index. The visualizer renders **only** block `n` and head `h` while showing subtle stacks of cards or repeating blocks behind them as visual hints, leaving detailed grids to single indexes.
*   **Code Reference:** [HeadStack.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/HeadStack.svelte).

### Prevention Rule
Summarize high-dimensional structures using metaphorical visual stacks, and let the user navigate them via simple paging indicators.
