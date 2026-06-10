# RAG Lens

### An interactive visual lab for retrieval, grounding, and agentic AI

[![Live Demo](https://img.shields.io/badge/Explore_Live_Demo-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://codex-hackathon-nu.vercel.app)
[![Svelte](https://img.shields.io/badge/Svelte_5-FF3E00?style=for-the-badge&logo=svelte&logoColor=white)](https://svelte.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

RAG Lens turns Retrieval-Augmented Generation from a hidden backend process into an explorable learning experience. Follow a query from document ingestion and vector embedding through retrieval, reranking, grounded generation, verification, and agent reflection.

**Built for the Codex Hackathon.**

## Try It

Open the **[live judge-accessible demo](https://codex-hackathon-nu.vercel.app)**. No login, installation, API key, or backend is required.

For the best first experience:

1. Open **Agentic RAG**.
2. Select **Insufficient evidence** or **Structured calculation**.
3. Press **Run** and watch the system expose every decision.
4. Compare it with **Basic RAG** and the **Live Ingestion** lab.

## Three Ways to Explore RAG

### Basic RAG

Trace the foundational pipeline from query to answer:

- Inspect tokenization and a normalized 16-dimensional query embedding.
- Watch cosine similarity scores update across the vector database.
- Adjust Top-K and see exactly which evidence enters the prompt.
- Follow responsive SVG paths connecting every stage.
- Use the guided walkthrough and formula cards to connect visuals with the math.

### Agentic RAG

See how an evidence-aware agent adapts retrieval to the question:

- Classify intent, constraints, freshness, and complexity.
- Route between direct, single-retrieval, multi-query, multi-hop, and tool-assisted strategies.
- Compare dense, sparse, authority, and freshness signals during reranking.
- Inspect context construction, grounding checks, citations, confidence, and limitations.
- Observe corrective reflection when evidence is stale, weak, contradictory, or insufficient.

### Live Ingestion

Experiment with the part of RAG that happens before a query arrives:

- Paste text, choose a preset, or upload a `.txt` document.
- Compare fixed-window, sentence-boundary, and paragraph chunking.
- Tune chunk size and overlap while the result updates live.
- Inspect each chunk's text, dimensions, and vector representation.
- Simulate indexing the generated payloads into a vector database.

## Why It Matters

Most RAG demos show only a question and a final answer. RAG Lens exposes the decisions between them. It is designed for students, developers, educators, and product teams who need a practical mental model of why retrieval succeeds, why it fails, and how agentic systems can respond responsibly.

The demo is deliberately deterministic and client-side. It does not pretend to be a production LLM or external search engine; instead, it makes the underlying mechanics repeatable, inspectable, and reliable for learning and judging.

## Architecture

```mermaid
flowchart LR
    A["Document ingestion"] --> B["Chunking and metadata"]
    B --> C["16-D embeddings"]
    C --> D["Vector and hybrid indexes"]
    Q["User query"] --> E["Intent and route selection"]
    E --> F["Query transformation"]
    F --> G["Retrieval"]
    D --> G
    G --> H["Reranking"]
    H --> I["Context construction"]
    I --> J["Grounded generation"]
    J --> K["Verification"]
    K -->|"Evidence sufficient"| L["Answer with citations"]
    K -->|"Evidence weak"| M["Reflect and revise"]
    M --> F
```

Application state lives in Svelte stores, while components remain focused on rendering and interaction. The basic pipeline uses normalized vectors and cosine similarity; the agentic mode combines deterministic dense and sparse scoring with authority and freshness signals. Responsive connector overlays calculate positions from live DOM bounds so the visual flow remains aligned during scrolling and resizing.

## Built With

- **Svelte 5**, using the project's classic Svelte store and event patterns
- **TypeScript** for typed pipeline models and state
- **Vite** for development and production builds
- **GSAP** for focused stage and agent-loop animation
- **Vanilla CSS** and dynamically calculated SVG overlays
- **Vercel** for public deployment

No server, external database, tracking, or API credentials are required.

## How Codex Was Used

Codex served as an engineering and design collaborator throughout the project. It helped:

- Shape the component architecture and reactive Svelte stores.
- Implement deterministic embeddings, cosine similarity, retrieval, and Top-K behavior.
- Build the Basic RAG, Agentic RAG, and Live Ingestion experiences.
- Model routing, hybrid retrieval, reranking, verification, reflection, citations, and responsible failure paths.
- Debug responsive SVG coordinates, scrolling, state synchronization, animation timing, TypeScript diagnostics, and mobile layouts.
- Refine accessibility, visual focus, explanatory copy, and deployment readiness.

The result is not a static AI-generated mockup: it is a working interactive system whose calculations, controls, and state transitions can be inspected directly in the browser.

## Run Locally

Prerequisites: a current Node.js release and npm.

```bash
git clone https://github.com/hj2713/Codex-Hackathon.git
cd Codex-Hackathon
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Quality Checks

```bash
npm run check
npm run build
```

## Project Structure

```text
src/
├── App.svelte                         # Mode navigation and application shell
├── app.css                            # Global visual system
└── lib/
    ├── components/
    │   ├── basic/                     # Basic pipeline, ingestion, and learning guide
    │   └── agentic/                   # Agent loop, evidence workspace, and overlays
    └── stores/
        ├── store.ts                   # Embeddings, corpus, similarity, and retrieval
        └── agenticStore.ts            # Scenarios, routing, scoring, and agent state
```

## Current Scope

The deployed experience is fully client-side and functional. Its embeddings, corpus, agent routes, tools, and generated responses are educational simulations rather than calls to production AI services. This keeps the project fast, private, reproducible, and accessible to every judge without setup.

---

Built by **Himanshu Jhawar** for the Codex Hackathon.
