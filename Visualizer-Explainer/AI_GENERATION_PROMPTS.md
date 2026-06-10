# AI Generation Prompts: Developer Guide

This document contains production-ready prompts designed for Claude Code, Cursor, Codex, and Gemini. Use these templates to generate interactive pipelines, dashboards, and explainers that inherit the exact visual fidelity and architecture of **Transformer Explainer**.

---

## Prompt 1: Building a RAG Visualizer

```text
Act as an expert frontend engineer. Build a Retrieval-Augmented Generation (RAG) visualizer in Svelte, following the visual language and coordinate synchronization patterns of Transformer Explainer.

Core Requirements:
1. IMPLEMENT COORDINATE SYNCHRONIZATION:
   Create a responsive SVG overlay. Query the bounding rects (getBoundingClientRect) of the source (User Query Vector) and targets (Vector Database Grid Cells) using viewport-scroll offsets (window.scrollY/X). Redraw connecting curves dynamically inside a ResizeObserver hook.

2. PROGRESSIVE DISCLOSURE:
   Render the Vector DB Grid as summarized matrix cells. Clicking a cell must trigger a GSAP timeline that expands it to show detailed cosine similarity calculation columns (Dot Product -> Max-Similarity -> Softmax -> Retrieve). Use scale-in back transitions for cells.

3. VISUAL LANGUAGE:
   Use Outfit/Inter fonts. Keep backgrounds white/gray. Use Blue for Query vectors, Purple for DB Chunks, and Green for successful Top-k retrieval highlights. Non-selected nodes must drop to 0.1 opacity when a node is hovered.

4. NARRATIVE ANNOTATED TEXT GENERATION:
   Serialize the explanation guide as an array of page objects. Each page must contain raw HTML strings with inline color-coded spans that match active visual nodes (e.g. `<span class="blue">Query Vector</span>`), optional LaTeX mathematical formulas, and image assets. Render using {@html page.content} and bind state selections.

5. COOKBOOK REF:
   Implement flow paths using linear gradient stop-offset animation in GSAP. When the query is submitted, animate the path trace from input to database.
```

---

## Prompt 2: Building a Blockchain Proof-of-Work Explainer

```text
Act as an expert visualization developer. Build an interactive Proof-of-Work blockchain miner simulator using Svelte, D3, and GSAP.

Core Requirements:
1. LAYOUT ARCHITECTURE:
   Use Svelte components for the Block Cards (Input fields, Nonce counters, target hashes). Overlay an absolute SVG canvas. Connect blocks together using dashed connector paths representing chain linkages.

2. NARRATIVE STEP INTEGRATION:
   Create a narrative stepper array mapping guide cards to DOM target class highlights. Toggling walkthrough steps must dim the background layout (opacity: 0.15) and add box-shadow focus rings to active inputs (e.g. difficulty slider, nonce button).
   
   Generate a JSON array of step descriptions containing inline highlighted text matching component states:
   e.g. `<span class="green">Nonce</span>` for the parameter inputs, and strong tags styled via custom CSS variables (`--textbook-highlight-color`).

3. MINING ANIMATION:
   Implement a rotating loop animation around the hashing block using GSAP. When a block is successfully mined, animate the hash path tracing its stroke-dashoffset to 0, followed by a bounce scale transition of the new block container.

4. ATTACK SIMULATOR:
   If a user alters historical block transactions, dynamically trigger a red cascade highlight that propagates along connection curves from the edited block to all subsequent blocks, updating formulas.
```

---

## Prompt 3: Building an Agentic Workflow Simulator

```text
Act as an elite frontend engineer. Build an interactive AI Agent planner and workflow simulator.

Core Requirements:
1. PLANNED STEP DECK:
   Render the agent's task steps as a stacked card deck using layered absolute positioning. Implement navigation controls to cycle cards with loop rotate transitions in GSAP.

2. TOOLS PIPELINE:
   Connect task lists to tool nodes (Web Search, File Writer, Python Exec) using SVG paths. Hovering a path must display a pointer tooltip and dim inactive channels.
   
   Configure annotated text description blocks side-by-side that explain execution cycles:
   e.g. "The agent selects <span class="gold">Tool Search</span> to query results, storing outputs in the planning stack."

3. INTERACTIVE CALIBRATION Sandbox:
   Bind sliders for LLM Temperature and Agent confidence thresholds. Modifying sliders must visually filter out low-probability tool nodes, scaling down inactive icons and updating math formula cards reactively.
```

