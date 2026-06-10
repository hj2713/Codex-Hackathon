<script lang="ts">
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import { hoveredDocId, hoveredToken } from '../../stores/store';

  let activeSection = 'sec-intro';

  const SECTIONS = [
    { id: 'sec-intro', label: '01. Overview', title: 'Introduction to RAG' },
    { id: 'sec-tokens', label: '02. Tokens', title: 'Query & Tokenization' },
    { id: 'sec-embeddings', label: '03. Embeddings', title: 'Vector Embeddings' },
    { id: 'sec-search', label: '04. Vector Search', title: 'Cosine Similarity Search' },
    { id: 'sec-retrieval', label: '05. Prompt Injection', title: 'Top-K Chunk Retrieval' },
    { id: 'sec-ingestion', label: '06. Preparation', title: 'Ingestion & Chunking' },
    { id: 'sec-generation', label: '07. Generation', title: 'Grounded Answer Generation' },
    { id: 'sec-limits', label: '08. Limitations', title: 'Where Basic RAG Breaks Down' }
  ];

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      activeSection = id;
    }
  }

  onMount(() => {
    // Scroll spy using IntersectionObserver to highlight current section in TOC
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px', // trigger when section is in the middle reading area
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          activeSection = entry.target.id;
        }
      });
    }, observerOptions);

    SECTIONS.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  });

  // Hover visual steering highlights
  function highlightQuery() {
    hoveredToken.set('ocean');
  }

  function highlightDB() {
    hoveredDocId.set('doc-ocean-life');
  }

  function clearHighlights() {
    hoveredToken.set(null);
    hoveredDocId.set(null);
  }
</script>

<div class="premium-panel textbook-panel resize-watch">
  <!-- Left Side: Sticky Table of Contents -->
  <div class="textbook-sidebar">
    <div class="toc-sticky-container">
      <span class="toc-header font-mono">Table of Contents</span>
      <div class="toc-links">
        {#each SECTIONS as sec}
          <button 
            class="toc-link font-sans"
            class:active={activeSection === sec.id}
            on:click={() => scrollToSection(sec.id)}
          >
            <span class="toc-number font-mono">{sec.label.split(' ')[0]}</span>
            <span class="toc-text">{sec.title}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>

  <!-- Right Side: Scrollable textbook body -->
  <div class="textbook-body">
    <!-- Section 1: Overview -->
    <section id="sec-intro" class="textbook-section">
      <div class="section-tag font-mono">01. Overview</div>
      <h2 class="section-title">Introduction to RAG</h2>
      <div class="section-text">
        <p><strong>Retrieval-Augmented Generation (RAG)</strong> is a powerful architectural pattern in modern AI engineering. It optimizes the responses of Large Language Models (LLMs) by augmenting their prompts with verified external knowledge sourced from an authoritative database in real time.</p>
        
        <div class="textbook-callout note">
          <div class="callout-title font-mono">Why RAG Matters</div>
          <p>Standard language models have static knowledge cutoffs and are prone to "hallucinations"—generating confident but false claims. By combining a search-based retrieval pipeline with generation, the model generates answers grounded in your custom document sources.</p>
        </div>

        <p>A standard RAG pipeline operates in two core phases:</p>
        <ol>
          <li>
            <strong>Retrieval Stage:</strong> The user's input query is converted into a vector, compared against a 
            <button class="annotation-db clickable inline-annotation" on:mouseover={highlightDB} on:mouseout={clearHighlights} on:focus={highlightDB} on:blur={clearHighlights}>Vector Database</button>
            to find relevant text fragments, and the top matching results are retrieved.
          </li>
          <li>
            <strong>Generation Stage:</strong> The user query and the retrieved document context chunks are compiled into a prompt template and dispatched to the LLM to formulate the final answer.
          </li>
        </ol>
      </div>
    </section>

    <!-- Section 2: Tokens -->
    <section id="sec-tokens" class="textbook-section">
      <div class="section-tag font-mono">02. Tokens</div>
      <h2 class="section-title">Query & Tokenization</h2>
      <div class="section-text">
        <p>Before text can be processed mathematically, it must be broken down into structural units. When you enter a prompt in the 
          <span class="annotation-query">Query Input</span>, the system executes <strong>Tokenization</strong>.</p>
        
        <p>Tokenization splits sentences into sub-word tokens using algorithms like Byte-Pair Encoding (BPE). For example, the query <code>"deep ocean marine life"</code> is segmented into individual tokens: <code>["deep", "ocean", "marine", "life"]</code>.</p>
        
        <p>Each token maps to a unique numeric index in the model's vocabulary list. This ID allows the model to retrieve the corresponding mathematical weights (parameters) stored in its weight layers.</p>
      </div>
    </section>

    <!-- Section 3: Embeddings -->
    <section id="sec-embeddings" class="textbook-section">
      <div class="section-tag font-mono">03. Embeddings</div>
      <h2 class="section-title">Vector Embeddings</h2>
      <div class="section-text">
        <p>Once tokenized, the token IDs are passed to an embedding layer to generate a dense, high-dimensional numerical <span class="annotation-query font-mono">Query Vector</span>.</p>
        
        <p>An <strong>Embedding</strong> represents semantic meaning in geometric space. In a 768-dimensional space (standard for models like BERT), the coordinates of the vector reflect different semantic aspects of the word. Words with similar meanings (like "ocean", "sea", and "marine") will point in similar directions, grouping close together.</p>

        <div class="vector-visual-tip">
          <p>💡 <strong>Visual Guide:</strong> In the sandbox above, we simplify this high-dimensional space into a 16-dimensional vector column. Darker blue blocks in the heatmap represent higher values along that specific semantic dimension.</p>
        </div>
      </div>
    </section>

    <!-- Section 4: Cosine Similarity -->
    <section id="sec-search" class="textbook-section">
      <div class="section-tag font-mono">04. Similarity Search</div>
      <h2 class="section-title">Cosine Similarity Search</h2>
      <div class="section-text">
        <p>To locate the most relevant documents, the <span class="annotation-query font-mono">Query Vector</span> is scanned against pre-calculated document vectors stored in the <span class="annotation-db">Vector Database</span>. The system computes a distance or similarity metric for every document.</p>
        
        <p>The standard metric is <strong>Cosine Similarity</strong>, which calculates the cosine of the angle between the two vectors in vector space:</p>
        
        <div class="textbook-equation font-mono">
          <div class="eq-frac">
            <span class="numerator">Q &bull; D</span>
            <span class="denominator">||Q|| &times; ||D||</span>
          </div>
          <span class="eq-equals">=</span>
          <div class="eq-frac">
            <span class="numerator">&sum; q<sub>i</sub> d<sub>i</sub></span>
            <span class="denominator">&radic;&sum;q<sub>i</sub><sup>2</sup> &times; &radic;&sum;d<sub>i</sub><sup>2</sup></span>
          </div>
        </div>

        <p>Since we normalize both vectors to unit length ($\|Q\| = 1.0, \|D\| = 1.0$), the formula simplifies to the <strong>dot product</strong>: multiplying matching dimensions and summing the results. The score ranges from -1.0 (opposite meaning) to +1.0 (identical semantic meaning).</p>

        <div class="textbook-callout math-deep-dive">
          <div class="callout-title font-mono">Dot Product Math Expansion</div>
          <p>Imagine 3-dimensional simplified vectors: $Q = [0.80, 0.60, 0.00]$ and $D = [0.70, 0.70, 0.10]$.</p>
          <p class="math-expr font-mono">Q &bull; D = (0.80 &times; 0.70) + (0.60 &times; 0.70) + (0.00 &times; 0.10) = 0.56 + 0.42 + 0.00 = 0.98</p>
          <p>The similarity is 0.98, representing a very close semantic match!</p>
        </div>
      </div>
    </section>

    <!-- Section 5: Top-K Retrieval -->
    <section id="sec-retrieval" class="textbook-section">
      <div class="section-tag font-mono">05. Prompt Injection</div>
      <h2 class="section-title">Top-K Chunk Retrieval & Prompt Builder</h2>
      <div class="section-text">
        <p>After database calculations complete, documents are sorted by similarity. The system fetches the top-$k$ documents, where $k$ is controlled by the slider.</p>
        
        <p>These retrieved <span class="annotation-match">Context Chunks</span> are then injected directly into a structured prompt template along with the user's prompt:</p>

        <div class="prompt-textbook-visual font-mono">
          <div class="ln system">SYSTEM: Use the following context chunks to answer...</div>
          <div class="ln context">[CONTEXT CHUNKS INJECTED HERE (GREEN)]</div>
          <div class="ln query">USER QUERY: [USER QUESTION (BLUE)]</div>
        </div>

        <p>This constructed prompt acts as the enriched input for the Large Language Model. Armed with this targeted context, the generator model can write a factually grounded, precise response without hallucinating details.</p>
      </div>
    </section>

    <section id="sec-ingestion" class="textbook-section">
      <div class="section-tag font-mono">06. Knowledge Preparation</div>
      <h2 class="section-title">Document Ingestion, Chunking & Indexing</h2>
      <div class="section-text">
        <p>The searchable database does not begin as vectors. Source documents are first parsed, cleaned, and divided into <span class="annotation-db">chunks</span>. Basic RAG commonly applies one fixed chunk size and overlap across every document.</p>
        <div class="textbook-callout note">
          <div class="callout-title font-mono">Offline Preparation</div>
          <p>Each chunk receives source metadata, is converted into an embedding, and is written to the vector index before user questions arrive. Keyword indexes may also be prepared for exact-term retrieval.</p>
        </div>
        <p>Fixed chunking is easy to operate, but it can split a rule from its exception, detach a table row from its headers, or combine unrelated topics. The Agentic RAG mode demonstrates how a preparation agent can select structure-aware policies instead.</p>
      </div>
    </section>

    <section id="sec-generation" class="textbook-section">
      <div class="section-tag font-mono">07. Grounded Generation</div>
      <h2 class="section-title">From Compiled Prompt to Cited Answer</h2>
      <div class="section-text">
        <p>The generator reads the system instruction, selected context chunks, and original query together. A well-designed prompt asks the model to use only supported facts, acknowledge missing evidence, and associate claims with their source chunks.</p>
        <p>Retrieval improves grounding, but the generator can still misread correct evidence or add unsupported details. Production systems therefore preserve source identifiers and evaluate whether each important answer claim is supported.</p>
      </div>
    </section>

    <section id="sec-limits" class="textbook-section">
      <div class="section-tag font-mono">08. Limits of a Fixed Pipeline</div>
      <h2 class="section-title">Why Top-K Similarity Is Not Always Enough</h2>
      <div class="section-text">
        <p>A single retrieval pass treats simple and complex questions alike. It may retrieve when retrieval is unnecessary, miss multi-hop evidence, favor stale but semantically similar documents, or inject too many redundant chunks into the prompt.</p>
        <ol>
          <li><strong>Similarity is not authority:</strong> a close semantic match may be outdated or unofficial.</li>
          <li><strong>One query may hide several tasks:</strong> comparisons and calculations often require decomposition.</li>
          <li><strong>A fixed k ignores evidence quality:</strong> weak results should trigger a revised strategy, not automatic generation.</li>
          <li><strong>Retrieval is not verification:</strong> the final answer still needs grounding and citation checks.</li>
        </ol>
      </div>
    </section>
  </div>
</div>

<style>
  .textbook-panel {
    grid-column: span 3; /* Stretch across all columns */
    margin-top: 2.5rem;
    padding: 2.5rem;
    display: grid;
    grid-template-columns: 200px 1fr;
    gap: 3rem;
    background-color: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 0.75rem;
    text-align: left;
  }

  @media (max-width: 1024px) {
    .textbook-panel {
      grid-template-columns: 1fr;
      gap: 1.5rem;
      padding: 1.5rem;
    }
  }

  /* Sticky Sidebar Table of Contents */
  .textbook-sidebar {
    position: relative;
  }

  .toc-sticky-container {
    position: sticky;
    top: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  @media (max-width: 1024px) {
    .toc-sticky-container {
      position: static;
    }
  }

  .toc-header {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.5rem;
  }

  .toc-links {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  @media (max-width: 1024px) {
    .toc-links {
      flex-direction: row;
      flex-wrap: wrap;
    }
  }

  .toc-link {
    background: transparent;
    border: none;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 0.4rem 0.5rem;
    border-left: 2px solid transparent;
    cursor: pointer;
    text-align: left;
    transition: all 0.2s;
    border-radius: 0 0.25rem 0.25rem 0;
  }

  @media (max-width: 1024px) {
    .toc-link {
      border-left: none;
      border-bottom: 2px solid transparent;
      border-radius: 0.25rem;
      background-color: var(--bg-main);
      padding: 0.35rem 0.6rem;
    }
  }

  .toc-link:hover {
    background-color: var(--bg-main);
    border-left-color: var(--color-text-tertiary);
  }

  .toc-link.active {
    border-left-color: var(--color-query);
    background-color: var(--color-query-light);
  }

  @media (max-width: 1024px) {
    .toc-link.active {
      border-bottom-color: var(--color-query);
      background-color: var(--color-query-light);
    }
  }

  .toc-number {
    font-size: 0.6rem;
    font-weight: 600;
    color: var(--color-text-tertiary);
  }

  .toc-text {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    margin-top: 0.1rem;
  }

  .toc-link.active .toc-text {
    color: var(--color-query);
  }

  /* Textbook Body */
  .textbook-body {
    display: flex;
    flex-direction: column;
    gap: 4rem;
    max-height: 700px;
    overflow-y: auto;
    padding-right: 1.5rem;
  }

  .textbook-body::-webkit-scrollbar {
    width: 6px;
  }
  .textbook-body::-webkit-scrollbar-track {
    background: transparent;
  }
  .textbook-body::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 3px;
  }

  @media (max-width: 1024px) {
    .textbook-body {
      max-height: none;
      overflow-y: visible;
      padding-right: 0;
    }
  }

  .textbook-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    border-bottom: 1px dashed var(--border-color);
    padding-bottom: 3.5rem;
  }

  .textbook-section:last-child {
    border-bottom: none;
    padding-bottom: 1rem;
  }

  .section-tag {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-query);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .section-title {
    font-size: 1.3rem;
    font-weight: 700;
    color: var(--color-text-primary);
    letter-spacing: -0.02em;
  }

  .section-text {
    font-size: 0.92rem;
    color: var(--color-text-secondary);
    line-height: 1.75;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* Interactive Annotation Badge styling */
  .annotation-query {
    color: var(--color-query);
    background-color: var(--color-query-light);
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid rgba(59, 130, 246, 0.15);
  }

  .annotation-db {
    color: var(--color-db);
    background-color: var(--color-db-light);
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid rgba(139, 92, 246, 0.15);
  }

  .annotation-db.clickable {
    cursor: pointer;
    transition: all 0.2s;
  }

  .annotation-db.clickable:hover {
    background-color: var(--color-db);
    color: white;
    box-shadow: 0 4px 10px rgba(139, 92, 246, 0.2);
  }

  .annotation-match {
    color: var(--color-match);
    background-color: var(--color-match-light);
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid rgba(34, 197, 94, 0.15);
  }

  .textbook-section code {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    background-color: var(--bg-main);
    padding: 2px 6px;
    border-radius: 4px;
    color: var(--color-text-primary);
  }

  /* Callout Cards */
  .textbook-callout {
    border-radius: 0.5rem;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    border: 1px solid var(--border-color);
  }

  .textbook-callout.note {
    background: #fbfbfe;
    border-left: 4px solid var(--color-query);
  }

  .textbook-callout.math-deep-dive {
    background: #faf5ff;
    border-left: 4px solid var(--color-db);
  }

  .callout-title {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--color-text-primary);
  }

  .textbook-callout.note .callout-title {
    color: var(--color-query);
  }

  .textbook-callout.math-deep-dive .callout-title {
    color: var(--color-db);
  }

  .textbook-callout p {
    font-size: 0.85rem;
    line-height: 1.5;
  }

  .math-expr {
    font-size: 0.8rem;
    background: white;
    border: 1px solid var(--border-color);
    padding: 0.5rem;
    border-radius: 4px;
    text-align: center;
    color: var(--color-text-primary);
  }

  .vector-visual-tip {
    font-size: 0.85rem;
    background: #f0fdf4;
    border: 1px solid #dcfce7;
    color: #166534;
    border-radius: 0.5rem;
    padding: 0.75rem 1rem;
  }

  /* Math Equations */
  .textbook-equation {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    background-color: var(--bg-main);
    border: 1px dashed var(--border-color);
    border-radius: 0.5rem;
    font-size: 0.95rem;
    color: var(--color-text-primary);
    margin: 0.5rem 0;
  }

  .eq-frac {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.1;
  }

  .eq-frac .numerator {
    border-bottom: 1px solid var(--color-text-primary);
    padding-bottom: 2px;
    padding-inline: 4px;
    text-align: center;
  }

  .eq-frac .denominator {
    padding-top: 2px;
    text-align: center;
  }

  .eq-equals {
    font-size: 1.1rem;
  }

  /* Prompt Visual Box */
  .prompt-textbook-visual {
    background: #1e1e24;
    border-radius: 0.5rem;
    padding: 1rem;
    color: #f3f4f6;
    font-size: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    border: 1px solid #2e2e38;
    line-height: 1.4;
  }

  .prompt-textbook-visual .ln.system {
    color: #9ca3af;
  }

  .prompt-textbook-visual .ln.context {
    color: var(--color-match);
    border-left: 2px solid var(--color-match);
    padding-left: 0.5rem;
  }

  .prompt-textbook-visual .ln.query {
    color: var(--color-query);
    font-weight: 500;
  }

  ol {
    margin-left: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .inline-annotation {
    border: 0;
    background: transparent;
    padding: 0;
    font: inherit;
  }

  li {
    padding-left: 0.25rem;
  }
</style>
