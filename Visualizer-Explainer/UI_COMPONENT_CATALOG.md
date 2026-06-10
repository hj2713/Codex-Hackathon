# UI Component Catalog

This catalog details the core, reusable visual components extracted from the repository. Each entry defines the component's purpose, design variations, states, and technical implementation requirements.

---

## 1. Attention Matrix Grid

### Purpose
To visualize many-to-many relationships, correlation densities, or weights between two sets of sequences.

```mermaid
graph TD
    SeqY[Sequence Y: Rows] --> Matrix[Circle/Rect Grid]
    SeqX[Sequence X: Cols] --> Matrix
    Matrix -->|Color Saturation| Strength[Weight / Score]
```

### Design Variations
*   **RAG Chunk Attention:** Displays matching scores between the query tokens and document chunks.
*   **Blockchain Node Connectivity:** Visualizes validation sync states between active ledger nodes.
*   **Agent Task Dependencies:** Shows blockers and execution dependencies between planning tasks.

### Interaction States
*   **Default:** Rendered with a low-opacity gray background (`fill: #f3f4f6`) for zero or negative values. Active weights colored with a linear gradient interpolation.
*   **Hover:** Cell outlines transition to dark gray (`stroke: #9ca3af`). Displays localized tooltips and triggers highlight lines back to row/column headers.
*   **Dimmed (`.cell.dim`):** Cells drop to `0.1` opacity when another cell is focused, preserving layout but removing distraction.

### Technical Implementation Blueprint
*   **Layout:** SVG container containing nested rows of circles or rects using D3 mapping.
*   **Code Reference:** [MatrixSvg.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/common/MatrixSvg.svelte).
*   **CSS Requirements:**
    ```css
    .cell {
      transition: opacity 0.15s ease-in-out, r 0.15s ease-in-out;
    }
    .cell.dim {
      opacity: 0.1 !important;
    }
    ```

---

## 2. Token Vector Column

### Purpose
To represent sequential, multi-dimensional inputs or intermediate states (e.g. data arrays, layers, embeddings).

### Design Variations
*   **Prompt Embeddings:** 1D heatmaps indicating token values.
*   **Database Vectors:** Multi-row arrays representing index records.
*   **Tool Execution Stack:** Stacked vertical lines representing agent tool inputs.

### Interaction States
*   **Hover:** Expands height slightly or increases saturation. Displays popovers showing index values.
*   **Active:** Highlights with a bold color border (e.g. blue focus outline).

### Technical Implementation Blueprint
*   **Layout:** CSS Flexbox column of vertical bars, allowing natural page flow and scaling.
*   **Code Reference:** [Embedding.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/Embedding.svelte).

---

## 3. Interactive Formula Card

### Purpose
To bridge the gap between visual grids and abstract mathematical formulas, providing immediate feedback.

### Design Variations
*   **RAG Distance Mathematics:** Shows the cosine similarity formula with active vectors injected.
*   **Blockchain Hash Header math:** Demonstrates the concatenation of block attributes dynamically.

### Interaction States
*   **Reactive Update:** When a user hovers a grid cell, the formula text replaces its abstract variables (e.g., $Q$, $K$) with the cell's active numeric values in real time.

### Technical Implementation Blueprint
*   **Layout:** HTML container styled with Tailwind CSS, utilizing LaTeX engines (KaTeX) for rendering equations dynamically inside Svelte reactive blocks.
*   **Code Reference:** [WeightPopovers.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/WeightPopovers.svelte).

---

## 4. Pagination Card Deck

### Purpose
To pack high-dimensional nested items into a compact visual space, letting users cycle through cards smoothly.

### Design Variations
*   **Multi-Head Selection:** Cycling through parallel processing channels (e.g. Attention Heads).
*   **Transaction Block levels:** Flipping through validation block layers.

### Interaction States
*   **Cycle Click:** Clicking the deck swaps the active index, triggering a rotating loop animation that cycles the front card to the back.

### Technical Implementation Blueprint
*   **Layout:** Absolute overlapping containers positioned using `z-index` bounds.
*   **Animation:** GSAP transitions that scale and translate cards to simulate depth.
*   **Code Reference:** [HeadStack.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/HeadStack.svelte).
