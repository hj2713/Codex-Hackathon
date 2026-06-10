# Template: RAG (Retrieval-Augmented Generation) Explainer

## 1. Information Flow
1.  **User Input:** User submits a custom query string.
2.  **Vector Encoding:** Query is embedded locally into a numeric vector.
3.  **Database Search:** Numeric vector is queried against a local mockup of a Vector Database (Cosine Similarity).
4.  **Retrieval:** Top-$k$ closest document chunk vectors are fetched.
5.  **Prompt Concatenation:** Query + Document chunks are compiled into a prompt template.
6.  **Inference Response:** LLM generates a response based on the enriched prompt.

---

## 2. Visual Flow
```text
[User Prompt Bar]
       │
       ▼
[Query Vector Column (768d)] ──► [Vector DB Cells (Grid)] ──► [Top-K Match Cards]
                                                                     │
                                                                     ▼
                                                             [LLM Prompt Matrix]
                                                                     │
                                                                     ▼
                                                             [Response Text Output]
```

*   **Connections:** SVG curves connect the Query Vector, the scanned DB Nodes, and the final prompt composition block.
*   **Colors:** Blue for Query, Purple for Database items, Green for matching context chunks.

---

## 3. Interaction Flow
*   **Hover DB Cells:** Reveals the cosine similarity distance computation in a popover LaTeX card.
*   **Slide k-value:** Dragging a slider dynamically removes or appends document cards from the Prompt composition display.
*   **Click-to-Expand Merkle/Chunks:** Expands raw chunk vectors to show text previews.

---

## 4. Motion & Animation Recommendations
*   **Query Embed Trace:** When submitted, the query path traces itself, followed by a staggered wave pulsing across the database grid cells.
*   **Database Filter Sweep:** Unmatched cells are dimmed to `0.1` opacity, and matching cells scale up using `back.out(1.5)` transforms.
*   **Prompt Inject:** Selected chunks slide from the database grid and dock into the Prompt panel.

---

## 5. Component Structure
```text
RagExplainer/
├── +page.svelte               # Grid coordinator
├── store.ts                   # Queries, top-k, distances
├── ChunksList.svelte          # DB results list
├── PromptBuilder.svelte       # Text composer
└── VectorDBGrid.svelte        # D3 similarity search grid
```
