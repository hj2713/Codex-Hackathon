# Design Pattern Library

This document contains reusable design and visualization patterns extracted from the reference implementation.

---

## 1. Progressive Disclosure (Expandable Abstraction)

### What it Solves
Complex technical systems contain layers of nesting. Showing all details at once triggers cognitive overload.

### Why it Works
Users are presented with a simplified, recognizable overview. They drill down on-demand, allowing them to construct an initial mental model before tackling mathematical details.

### Implementation in Repository
*   **Location:** Magnifying glass expansion in [AttentionMatrix.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/AttentionMatrix.svelte) and [Embedding.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/Embedding.svelte).
*   **Design Details:** Hovering over a block displays a `ZoomIn` icon. Clicking it triggers an expansion animation using Svelte store flags, replacing the single-column representation with multi-column step arrays.

### Adaptation Blueprint
In a **Blockchain Explainer**, represent a "Block" as a simple gray card. Clicking the block expands it, showing sub-columns for the Merkle tree computation, block header hash, and nonce adjustment steps sequentially.

---

## 2. Abstraction Laddering (The Visual-Formula Bridge)

### What it Solves
Users with diverse educational backgrounds struggle with either purely mathematical representations or overly abstract visual models.

### Why it Works
It bridges the abstraction gap by presenting the visual element and the mathematical formula side-by-side. Hovering over a visual cell highlights the matching variable inside the mathematical formula.

### Implementation in Repository
*   **Location:** [WeightPopovers.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/WeightPopovers.svelte) and components in `src/components/popovers/`.
*   **Design Details:** Explaining dot product computations displays a LaTeX-rendered formula ($\frac{QK^T}{\sqrt{d_k}} + M$) directly above/below the SVG grid matrix, allowing users to visual-map inputs to calculations.

### Adaptation Blueprint
In an **AI Agent Explainer**, show a state decision flow. Hovering over a decision node reveals the probability formula $P(\text{Action} \mid \text{Observation})$ alongside the score grid.

---

## 3. Visual Focus Steering (Narrative-Visual Sync)

### What it Solves
When reading a textbook explanation next to a complex dashboard, users' eyes wander, losing track of which visual block corresponds to the sentence they are reading.

### Why it Works
Binds the active reading step directly to layout highlights. Advancing pages in a textbook dims out the rest of the application, leaving only the targeted components highlighted in blue with focus-outline rings.

### Implementation in Repository
*   **Location:** [TextbookPages.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/textbookPages.ts) and [textbook.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/textbook.ts).
*   **Design Details:** When page transition hooks trigger, the textbook script calls `highlightElements(['.selectors'])`, adding a `.textbook-highlight` CSS class, which transitions target element box-shadows.

### Adaptation Blueprint
In a **SaaS Onboarding Flow**, dim the dashboard canvas and add highlight boundaries with indicator arrows to the specific form elements as the user walks through the setup guide.

---

## 4. State Continuity (Animated Layout Updates)

### What it Solves
Updating text parameters or running calculations causes sudden layout shifts, disorienting the user.

### Why it Works
Maintains spatial orientation by animating layout shifts smoothly instead of rendering instant structural updates.

### Implementation in Repository
*   **Location:** [BlockTransition.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/BlockTransition.svelte) and `animate-forward` animations in `+page.svelte`.
*   **Design Details:** Navigating between Layer blocks doesn't just swap numbers; a Svelte container animation folds the current block out of view (`transform: scaleX(0)`) while expanding the new block.

### Adaptation Blueprint
In an **Analytics Dashboard**, swapping the date ranges slides the current metrics out of view and sweeps new graph curves onto the screen.
