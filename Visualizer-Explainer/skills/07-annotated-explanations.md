# Skill: Annotated Explanations (Ref: Rich Text & Inline Highlights Sync)

## Purpose
To engineer narrative explanation blocks containing styled html descriptions, inline color-coded terms, LaTeX formulas, and image insertions that synchronize dynamically with the active state of visual user interfaces.

## When to Use
*   Building technical walkthroughs or "textbook" sections side-by-side with interactive pipelines.
*   Designing onboarding guides requiring descriptions of complex dashboard cards.
*   Creating step-by-step reports with highlights matching active graph metrics.

## When NOT to Use
*   Standard documentation sites containing plain static paragraphs.
*   Basic dashboard interfaces without sequential guide storylines.

---

## 1. Principles of Annotated Explanations

1.  **Visual Language Synchronization:** Key words inside narrative text blocks must inherit the exact color profile of their corresponding visualization nodes (e.g. if a Query block is Blue, the word "Query" inside the text must be colored Blue).
2.  **State-Driven Highlights:** Bold terms (`<strong>`) or callout blocks should react to the active step by shifting their color values dynamically using CSS variables.
3.  **Local Media Ingress:** Text blocks should support inline mathematical notation (LaTeX via KaTeX) and image references to explain steps without forcing layout jumps.

---

## 2. Patterns Discovered in Repository

*   **HTML Content Injection:** Stored inside [textbookPages.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/textbookPages.ts) as raw HTML strings containing span classes (`<span class="blue">Query</span>`) and rendered reactively using Svelte's `{@html page.content}` block inside [TextbookCard.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/textbook/TextbookCard.svelte#L273).
*   **Variable Styling Sync:** Strong text highlights tie their colors to the current textbook context color variable:
    ```css
    :global(.textbook-content strong) {
      color: var(--textbook-highlight-color);
    }
    ```
*   **Nested Component Insertion:** If HTML text is insufficient, pages specify Svelte components directly (`page.component`), which are rendered conditionally:
    ```html
    {#if page.component}
      <svelte:component this={page.component} />
    {/if}
    ```

---

## 3. Implementation Guidance

To set up an annotated text block system:
1.  Define a structured pages dataset array.
2.  Inject inline colored spans mapping to UI highlights.
3.  Write CSS variables for reactive context coloring.

```typescript
// pagesData.ts
export interface ExplainerPage {
  id: string;
  title: string;
  content: string; // HTML string containing formatted highlights
  image?: string;   // Optional image reference path
}

export const pages: ExplainerPage[] = [
  {
    id: 'step-retrieval',
    title: 'Semantic Retrieval',
    content: `
      <p>The query vector compares with the 
      <span class="purple-label">Vector DB Cells</span> to compute similarity. 
      The top matching <strong>knowledge chunks</strong> are retrieved and loaded.</p>
    `,
    image: '/assets/retrieval-flow.png'
  }
];
```

```html
<!-- TextbookCard.svelte -->
<script lang="ts">
  import { activeIndex } from '../store';
  import { pages } from './pagesData';
</script>

<div class="card-container" style="--textbook-highlight-color: #3b82f6;">
  <h2>{pages[activeIndex].title}</h2>
  <div class="content">
    {@html pages[activeIndex].content}
    {#if pages[activeIndex].image}
      <img src={pages[activeIndex].image} alt="Step visual" class="step-image" />
    {/if}
  </div>
</div>

<style>
  .card-container {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid #e5e7eb;
    border-radius: 0.5rem;
    padding: 1rem;
  }
  :global(.purple-label) {
    color: #8b5cf6;
    font-weight: 600;
  }
  :global(strong) {
    color: var(--textbook-highlight-color);
    transition: color 0.2s ease-in-out;
  }
  .step-image {
    max-width: 100%;
    margin-top: 0.5rem;
    border-radius: 0.3rem;
  }
</style>
```

---

## 4. Reusable Checklist
- [ ] Text content is serialized as an array of page structures containing HTML markup strings.
- [ ] Spans inside HTML strings color-match corresponding visualization pipeline components.
- [ ] CSS variables are used to bind active textbook states to text highlights.
- [ ] Image paths or Svelte components are supported as optional page parameters.

---

## 5. Adaptation Examples

*   **RAG Explainer:**
    *   *Text Page:* "The <span class=\"blue\">Query Embedding</span> matches against the <span class=\"purple\">Vector Database Grid</span> to identify top <span class=\"green\">Context Chunks</span>."
*   **Blockchain Explainer:**
    *   *Text Page:* "The miner hashes the <span class=\"red\">Block Header</span> containing the <span class=\"green\">Nonce</span> until a valid hash is generated."

---

## 6. AI Instructions
*When generating explainer walkthrough text, produce a structured array containing HTML strings. Highlight primary technical entities using color classes that match the active visualization layout, and declare CSS variables to handle text hover states dynamically.*
