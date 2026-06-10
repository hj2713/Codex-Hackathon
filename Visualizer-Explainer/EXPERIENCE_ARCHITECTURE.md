# Experience Architecture

This document outlines the six architectural layers required to construct high-fidelity interactive explanations and premium data dashboards.

```mermaid
graph TD
    Layer6[Cognitive Layer: Mental Model Calibration] --> Layer5[Motion Layer: GSAP Transition Timelines]
    Layer5 --> Layer4[Interaction Layer: Sliders, Inputs, Click-to-Expand]
    Layer4 --> Layer3[Visualization Layer: D3/SVG Absolute Path Renderers]
    Layer3 --> Layer2[Information Layer: Svelte Store State Engine]
    Layer2 --> Layer1[Narrative Layer: Stepped Guide Framework]
```

---

## Layer 1 — Narrative Layer (The Storyteller)

### Purpose
To guide the user through the complexity of the system step-by-step.

### Reference Implementation
*   **The Blueprint:** A stepped guide component ([Textbook.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/textbook/Textbook.svelte)) containing next/back navigation buttons.
*   **Narrative Store Binding:** Each narrative card exposes `on()` and `out()` hooks linked to global Svelte store state variables.
*   **Mapping:** Advancing the narrative sets the store index, which triggers downstream visual changes.

---

## Layer 2 — Information Layer (The State Machine)

### Purpose
To maintain the core calculations and data arrays.

### Reference Implementation
*   **The Blueprint:** Svelte writable stores ([store/index.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/store/index.ts)).
*   **Inference Engine:** When parameters update, a background computation runs (locally via WASM or mock database fetch) to extract fresh data arrays.

---

## Layer 3 — Visualization Layer (The Canvas)

### Purpose
To translate data arrays into visual representations (nodes, connections, heatmaps).

### Reference Implementation
*   **The Blueprint:** D3 selectors bound to Svelte-managed SVG element containers ([Sankey.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/Sankey.svelte)).
*   **Responsive Scaling:** Cells scale dynamically based on total counts (`cellSize = Math.min(...)`).
*   **Flexible Overlay Paths:** Curved lines connect relative DOM boxes using viewport-relative coordinates.

---

## Layer 4 — Interaction Layer (The Controller)

### Purpose
To give users agency to explore, calibrate, and break the system.

### Reference Implementation
*   **The Blueprint:** Sliders, buttons, text inputs, and hover targets.
*   **Calibrated Actions:** Modifying inputs updates the Svelte stores directly.
*   **Component Swaps:** Clicking visual blocks triggers magnifying glass popovers ([WeightPopovers.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/WeightPopovers.svelte)), revealing detail calculations.

---

## Layer 5 — Motion Layer (The Choreographer)

### Purpose
To guide focus and provide spatial continuity during layout updates.

### Reference Implementation
*   **The Blueprint:** GSAP timelines ([animation.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/animation.ts)).
*   **Motion Mechanics:**
    1.  *State Transition Sweeps:* Folding/unfolding panels.
    2.  *Flow Gradients:* Color shifts animating along path segments.
    3.  *Element Cascades:* Staggered scale-in cells.

---

## Layer 6 — Cognitive Layer (The Calibration Loop)

### Purpose
To build a functional mental model.

### Reference Implementation
*   **The Blueprint:** Integrating the 5 layers below into a tight execution loop.
*   **Mechanism:** When the user changes a parameter, they immediately see:
    1.  The narrative highlight change.
    2.  The calculation update.
    3.  The visualization scale shift.
    4.  A motion transition tracing the data route.
    This creates an immediate cause-and-effect relationship, completing the mental model loop.
