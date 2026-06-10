# Agent's Guide: RAG-Explainer Codebase (AGENTS.md)

Welcome! This guide is designed to help AI coding agents (such as Claude Code, Cursor, Codex, OpenHands) and human developers quickly understand the design patterns, code structure, styling conventions, and development workflows of the **RAG-Explainer** repository.

---

## 1. Project Overview & Purpose

**RAG-Explainer** is a high-fidelity, interactive, in-browser visual educational tool for understanding **Retrieval-Augmented Generation (RAG)** vector pipelines. It allows users to trace a query step-by-step through a vector search pipeline, visualizing:
1. **Query Input & Tokenization**
2. **Dense Vector Embedding (16-Dimensional Space)**
3. **Similarity Search against a Vector Database (Cosine Similarity)**
4. **Top-K Retrieval & Prompt Reconstruction**
5. **LLM Generation Output Simulation**

The visual core of the application features **stepped narrative tutorials**, **responsive absolute SVG connector paths** linking relative DOM elements, and **focused visual dimming** to steer cognitive attention.

---

## 2. Tech Stack & Major Dependencies

*   **UI Framework:** Svelte 5 (running in backward-compatible mode using Svelte 4 store structures and classic event bindings).
*   **Module Bundler & Dev Server:** Vite 8.
*   **Language:** TypeScript 6.
*   **Animation Engine:** GreenSock Animation Platform (`gsap` ^3.15.0) for micro-animations and transition timings.
*   **Styling:** Vanilla CSS (structured around root CSS variables in [src/app.css](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/app.css) and component-scoped styles). No CSS frameworks (such as TailwindCSS) are used for the main styles.
*   **Execution Environment:** Client-side only. No server backend, external API endpoints, or database connections.

---

## 3. Repository Structure & Directory Responsibilities

Below is the layout of the project, including file purposes:

```text
RAG-Explainer/
├── package.json                    # Dependencies, scripts, and build definitions
├── vite.config.ts                  # Vite bundler configuration
├── svelte.config.js                # Svelte preprocessor setup
├── tsconfig.json                   # Base TypeScript compiler settings
├── tsconfig.app.json               # Application-specific compiler settings
├── index.html                      # Single page HTML template
├── scripts/                        # Server orchestration scripts
│   ├── start.sh                    # Launches Vite server in background, outputs to dev-server.log
│   └── stop.sh                     # Identifies PID or port to stop the dev server
├── src/                            # Frontend source code
│   ├── main.ts                     # Application entry point (mounts App.svelte)
│   ├── App.svelte                  # Layout coordinator, step controller, viewport manager
│   ├── app.css                     # Global theme variables, fonts, reset, and shared layouts
│   ├── assets/                     # Static assets (images, icons, etc.)
│   └── lib/
│       ├── store.ts                # Unified state machine, corpus database, similarity calculations
│       └── components/             # Reusable UI stages and overlays
│           ├── QueryInput.svelte          # Stage 1: User text input & presets
│           ├── EmbeddingStage.svelte      # Stage 2: Token badges & query vector mapping
│           ├── VectorDBGrid.svelte        # Stage 3: DB cards & similarity scores
│           ├── TopKRetrieval.svelte       # Stage 4: Retrieval parameters & prompt compiler
│           ├── LlmGenerationStage.svelte  # Stage 5: Mock generation output simulation
│           ├── SvgOverlays.svelte         # absolute SVG connector path coordinator
│           ├── FormulaCard.svelte         # Floating LaTeX-style math detail card
│           ├── GuideWalkthrough.svelte    # Bottom-docked tutorial step navigation controls
│           └── RagTextbook.svelte         # Textbook panels at page bottom
└── Visualizer-Explainer/           # Visual orchestration master guides and playbooks
    ├── MASTER_PLAYBOOK.md          # Core architecture explanation
    ├── DESIGN_PATTERN_LIBRARY.md   # UX design patterns (Progressive disclosure, etc.)
    ├── ANTI_PATTERN_LIBRARY.md     # Engineering traps (Static coordinate layouts, etc.)
    ├── EXPERIENCE_ARCHITECTURE.md  # 6-layer orchestration overview
    ├── VISUAL_LANGUAGE_SYSTEM.md   # Typography, color tokens, and z-index stratification
    ├── UI_COMPONENT_CATALOG.md     # Component definitions (grids, vectors, cards)
    ├── UI_IMPLEMENTATION_PATTERNS.md# Component and store structure blueprints
    └── ANIMATION_AND_VISUALIZATION_COOKBOOK.md # Animation code recipes (GSAP, SVGs)
```

---

## 4. Architecture Overview & Data Flow

### Request/Data Flow Diagram

```mermaid
graph TD
    UserQuery[User Input / Presets] -->|Writes to| InputTextStore[inputText Store]
    InputTextStore -->|Triggers| EmbeddingCalc[generateEmbedding Calculation]
    EmbeddingCalc -->|Outputs| QueryTokens[queryTokens Store]
    EmbeddingCalc -->|Outputs| QueryVector[queryVector Store]
    QueryVector & Corpus[Local DB_CORPUS] -->|Dot Product| SearchScores[searchScores Store]
    SearchScores -->|Appends Score| SearchResults[searchResults Store]
    SearchResults & KValue[kValue Store] -->|Slices Top-K| RetrievedDocs[retrievedDocs Store]
    RetrievedDocs -->|Compiles| PromptBuilder[Prompt Composer UI]
    PromptBuilder -->|Triggers Mock answer| LLMGen[LLM Generation Stage]
```

### Key Architectural Concepts
1. **Unified Stores:** Components act as read-only renderers of stores. Modifying inputs writes directly to Svelte writable stores in `src/lib/store.ts`, propagating changes reactively.
2. **Scroll-Centering Navigation:** The main layout is a horizontally scrollable container (`.rag-coordinator`). When the guide step changes (`$currentGuideStep`), `App.svelte` calculates the offset of the target column and scrolls it smoothly into view, triggering a coordinate recalculation.
3. **Responsive Path Overlays:** Connections are calculated relative to the scrollable coordinator canvas. `SvgOverlays.svelte` observes layout elements and maps their absolute screen positions using `getBoundingClientRect()` adjusted for coordinate scroll offsets, rendering them dynamically on size adjustments.

---

## 5. Coding Standards & Conventions

### Svelte & State Management
*   **NO Svelte 5 Runes:** Although the project uses Svelte 5 as a dependency, the codebase **exclusively** uses Svelte 4 store syntax:
    *   Initialize states using `writable(...)` or `derived(...)` inside `src/lib/store.ts`.
    *   Access store values in Svelte templates using the `$` prefix (e.g. `$queryVector`).
    *   Update stores using `storeName.set()` or `storeName.update()`.
    *   Do **NOT** introduce `$state`, `$derived`, or `$props` runes.
*   **Classic HTML Events:** Use `on:click` or `on:mouseenter` rather than Svelte 5 `onclick` or `onmouseenter`.

### TypeScript Rules
*   Ensure all logical files and Svelte scripts use typescript (`<script lang="ts">`).
*   Annotate custom function parameters and enforce interface exports (e.g. `DocumentChunk`, `SearchResult` defined in `src/lib/store.ts`).

### Layout & Style Conventions
*   Avoid hardcoded component position offsets. Layout must use Flexbox or Grid.
*   All styles must be defined inside component `<style>` blocks or mapped to CSS custom variables in [src/app.css](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/app.css).
*   Add the class `.resize-watch` to any structural container whose dimensions alter when clicked or hovered. This notifies the `ResizeObserver` in `SvgOverlays.svelte` to update curves.

---

## 6. Design Patterns & Architectural Layouts

1. **Viewport-Relative Coordinate Mapping (The Sync Trick):** Query targets are mapped dynamically to absolute SVG bezier paths via `getBoundingClientRect()`. 
2. **Visual Focus Steering:** Unfocused pipeline sections are dimmed to `0.15` opacity during tutorial steps or hovers. Focus states utilize a dashed outline with a colored glow animation.
3. **Progressive Disclosure:** Components leverage reactive flags (`$expandedDocId`, `$currentGuideStep`) to collapse details into abstract nodes or expand them on demand.
4. **Abstraction Laddering (Visual-Formula Bridge):** Numerical data arrays are positioned side-by-side with mathematical equations (`FormulaCard.svelte`), swapping variables with active hover values.

---

## 7. API Contracts & Communication

*   **Local State Broadcasts:** There is no server API. Communication is synchronous, facilitated through writable stores in `src/lib/store.ts`.
*   **Coordination Triggers:** A numeric store, `coordinateUpdateTrigger`, is incremented to force SVG redraws across unconnected elements.

---

## 8. Database Schema Overview & Data Access

All data is defined in-memory in [src/lib/store.ts](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/lib/store.ts):
*   **Document Chunk Schema (`DocumentChunk`):**
    ```typescript
    export interface DocumentChunk {
      id: string;
      title: string;
      category: string;
      text: string;
      vector: number[]; // 16-dimensional array, normalized (unit length)
    }
    ```
*   **Search Result Schema (`SearchResult`):**
    ```typescript
    export interface SearchResult extends DocumentChunk {
      similarity: number; // Cosine similarity score [-1.0 to 1.0]
    }
    ```
*   **DB Corpus (`DB_CORPUS`):** Array of 8 predefined document records representing diverse topic categories (Oceanography, Quantum Computing, History, Machine Learning, Space Exploration).

---

## 9. Testing Strategy & Commands

*   **Automated Tests:** **Unknown** (None configured in the codebase).
*   **Type & Lint Checking:** The project relies on static analysis:
    *   Command: `npm run check` (calls `svelte-check` and `tsc`).
*   **Manual Verification:** Run the local server to verify animation responsiveness, layout flexibility, and SVG path connection accuracy during browser viewport resize operations.

---

## 10. Security Requirements

*   **Sanitization:** The application uses Svelte templates. Be careful when introducing custom content inside textbook cards via `{@html}` injection. Ensure only static, trusted markdown strings are formatted.
*   **Data Privacy:** All computations run entirely on the client, ensuring user query text is not transmitted over the network.

---

## 11. Environment Variables & Configuration

*   **Env Variables:** None are currently in use.
*   **Main Configuration Files:**
    *   [vite.config.ts](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/vite.config.ts)
    *   [svelte.config.js](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/svelte.config.js)
    *   [tsconfig.json](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/tsconfig.json)

---

## 12. Dependency Management Guidelines

*   Package Manager: `npm` (utilizing `package-lock.json`).
*   Adding dependencies: Run `npm install <package-name>`. Ensure any UI utilities match the light-mode vanilla CSS design system and do not pull in heavy runtime libraries.

---

## 13. Common Workflows

### Adding a New Stage to the Pipeline
1. Add stage configuration or state stores in [src/lib/store.ts](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/lib/store.ts).
2. Build a new Svelte component inside `src/lib/components/` representing the stage. Ensure it includes `.resize-watch` on its container.
3. Import and place the component in [src/App.svelte](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/App.svelte) within a `.pipeline-column` div.
4. Add connector paths inside [src/lib/components/SvgOverlays.svelte](file:///Users/himanshujhawar/Desktop/Developing/RAG-Explainer/src/lib/components/SvgOverlays.svelte) by fetching the new component classes or IDs.
5. Extend the guide steps in `RagTextbook.svelte` and map the step highlights.

### Updating Document Corpus
1. Edit the `DB_CORPUS` array in `src/lib/store.ts`.
2. Ensure new document vectors have exactly 16 dimensions and are wrapped in `normalizeVector([...])`.
3. Add corresponding answer strings in `src/lib/components/LlmGenerationStage.svelte` matching the document's category.

---

## 14. Project-Specific Rules

*   **SVG Scroll Invariance:** Ensure all coordinates mapped inside `SvgOverlays.svelte` add `scrollLeft` and `scrollTop` of the coordinator container so that path coordinates stay aligned when scrolling.
*   **Dimming Muted Elements:** Apply the class `.dimmable` and toggle `.dimmed` dynamically to mute non-selected components.

---

## 15. Anti-Patterns & Forbidden Changes

*   **DO NOT hardcode path coordinates:** Never set static `d` attribute values on overlay SVGs. They must always compute bounds dynamically.
*   **DO NOT bypass stores for state:** Never use local parent-child callback chains to coordinate calculations. Keep math and similarity scoring inside Svelte derived stores in `store.ts`.
*   **DO NOT use TailwindCSS:** The layout relies on standard vanilla CSS and custom property hooks. Do not install Tailwind unless explicitly asked.

---

## 16. Build, Lint, Test, and Deployment Commands

### Development Server
*   Start server: `npm run dev` or run `./scripts/start.sh` (runs in background on port 5173).
*   Stop server: `./scripts/stop.sh`

### Quality Checks & Build
*   Run static diagnostics: `npm run check`
*   Build distribution bundle: `npm run build` (outputs to `/dist`)
*   Preview build: `npm run preview`

---

## 17. Agent Workflow

1. **Plan:** Before changing files, verify the pipeline coordinates or store structure. Define a checklist.
2. **Implement:** Write clean TypeScript/Svelte code. Maintain backward compatibility (Svelte 4 style stores, standard events).
3. **Verify:** Check for types and diagnostics (`npm run check`). Open the local server and verify visually that connection curves align correctly during scrolling and screen resizing.
