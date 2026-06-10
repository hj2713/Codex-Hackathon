<script lang="ts">
  import { onMount } from 'svelte';
  import { generateEmbedding } from '../../stores/store';

  // Ingestion Presets
  const PRESETS = [
    {
      title: 'Company Remote Work Policy excerpt',
      text: 'Section 4.1: Home Office Setup Allowance. Employees are entitled to a remote work stipend. Each employee can claim up to $500 for ergonomics. This includes chairs, monitors, and desks. Section 4.2: Equipment Approval. Purchases must be approved by direct managers prior to invoicing. Stale claims older than 60 days will be rejected automatically.'
    },
    {
      title: 'Oceanography hydrothermal vents summary',
      text: 'Hydrothermal vents form along volcanic active ocean trenches. Superheated water rich in mineral sulfides spews into freezing benthic zones. Specialized ocean creatures like giant tube worms thrive here without sunlight. These localized vent ecosystems rely entirely on chemosynthesis rather than photosynthesis.'
    },
    {
      title: 'Brief coffee cultivation timeline',
      text: 'Coffee beans were originally harvested in the forests of Ethiopia. Cultivation spread to Arabia where coffee beans were roasted and brewed for the first time. By the 17th century, coffee reached Europe, sparking the creation of coffee houses. Today, Arabica and Robusta are traded globally as major agricultural commodities.'
    }
  ];

  // Ingestion settings
  let sourceText = PRESETS[0].text;
  let strategy: 'fixed' | 'sentence' | 'paragraph' = 'fixed';
  let chunkSize = 120; // characters
  let chunkOverlap = 30; // characters

  // States
  let hoveredChunkIdx: number | null = null;
  let activeChunkIdx: number | null = null;
  let isIndexing = false;
  let indexProgress = 0;
  let isIndexed = false;
  let indexingDatabase: Array<{ id: string; text: string; vector: number[] }> = [];

  interface ChunkSegment {
    id: string;
    text: string;
    coreText: string;
    overlapBefore: string;
    overlapAfter: string;
    vector: number[];
    charCount: number;
    wordCount: number;
  }

  // Reactive chunk calculation
  let chunks: ChunkSegment[] = [];

  $: {
    if (strategy === 'fixed') {
      chunks = computeFixedChunks(sourceText, chunkSize, chunkOverlap);
    } else if (strategy === 'sentence') {
      chunks = computeSentenceChunks(sourceText, chunkSize, chunkOverlap);
    } else {
      chunks = computeParagraphChunks(sourceText);
    }
    // Reset selection if out of bounds
    if (activeChunkIdx !== null && activeChunkIdx >= chunks.length) {
      activeChunkIdx = null;
    }
  }

  // Sliding window characters chunking helper
  function computeFixedChunks(text: string, size: number, overlap: number): ChunkSegment[] {
    const result: ChunkSegment[] = [];
    if (!text) return result;
    
    // Safety checks
    const effectiveOverlap = Math.min(overlap, Math.floor(size / 2));
    const step = Math.max(1, size - effectiveOverlap);
    
    let index = 0;
    while (index < text.length) {
      const start = index;
      const end = Math.min(text.length, start + size);
      
      const chunkText = text.slice(start, end);
      
      // Calculate overlap boundaries visually
      const overlapBefore = start > 0 ? text.slice(start, start + effectiveOverlap) : '';
      const overlapAfter = end < text.length ? text.slice(end - effectiveOverlap, end) : '';
      const coreText = chunkText.slice(
        start > 0 ? effectiveOverlap : 0, 
        end < text.length ? chunkText.length - effectiveOverlap : chunkText.length
      );

      const embed = generateEmbedding(chunkText);

      result.push({
        id: `chunk-fixed-${result.length}`,
        text: chunkText,
        coreText,
        overlapBefore,
        overlapAfter,
        vector: embed.vector,
        charCount: chunkText.length,
        wordCount: chunkText.split(/\s+/).filter(Boolean).length
      });

      if (end >= text.length) break;
      index += step;
    }
    return result;
  }

  // Sentence-based grouping helper
  function computeSentenceChunks(text: string, maxChars: number, overlapChars: number): ChunkSegment[] {
    const result: ChunkSegment[] = [];
    if (!text) return result;

    // Simple sentence splitter
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    let currentChunkSentences: string[] = [];
    let currentLength = 0;

    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim();
      if (!sentence) continue;

      if (currentLength + sentence.length > maxChars && currentChunkSentences.length > 0) {
        // Build the chunk
        const chunkText = currentChunkSentences.join(' ');
        const embed = generateEmbedding(chunkText);
        result.push({
          id: `chunk-sent-${result.length}`,
          text: chunkText,
          coreText: chunkText,
          overlapBefore: '',
          overlapAfter: '',
          vector: embed.vector,
          charCount: chunkText.length,
          wordCount: chunkText.split(/\s+/).filter(Boolean).length
        });

        // Simple sentence overlap (retain last 1 sentence if overlap enabled)
        if (overlapChars > 0 && currentChunkSentences.length > 1) {
          const lastSentence = currentChunkSentences[currentChunkSentences.length - 1];
          currentChunkSentences = [lastSentence, sentence];
          currentLength = lastSentence.length + 1 + sentence.length;
        } else {
          currentChunkSentences = [sentence];
          currentLength = sentence.length;
        }
      } else {
        currentChunkSentences.push(sentence);
        currentLength += (currentLength > 0 ? 1 : 0) + sentence.length;
      }
    }

    if (currentChunkSentences.length > 0) {
      const chunkText = currentChunkSentences.join(' ');
      const embed = generateEmbedding(chunkText);
      result.push({
        id: `chunk-sent-${result.length}`,
        text: chunkText,
        coreText: chunkText,
        overlapBefore: '',
        overlapAfter: '',
        vector: embed.vector,
        charCount: chunkText.length,
        wordCount: chunkText.split(/\s+/).filter(Boolean).length
      });
    }

    return result;
  }

  // Paragraph-based grouping helper
  function computeParagraphChunks(text: string): ChunkSegment[] {
    const result: ChunkSegment[] = [];
    if (!text) return result;

    const paragraphs = text.split(/\n+/).filter(p => p.trim().length > 0);
    for (let i = 0; i < paragraphs.length; i++) {
      const pText = paragraphs[i].trim();
      const embed = generateEmbedding(pText);
      result.push({
        id: `chunk-para-${result.length}`,
        text: pText,
        coreText: pText,
        overlapBefore: '',
        overlapAfter: '',
        vector: embed.vector,
        charCount: pText.length,
        wordCount: pText.split(/\s+/).filter(Boolean).length
      });
    }
    return result;
  }

  function handlePreset(presetText: string) {
    sourceText = presetText;
    isIndexed = false;
  }

  function loadFile(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          sourceText = e.target.result as string;
          isIndexed = false;
        }
      };
      reader.readAsText(input.files[0]);
    }
  }

  function triggerIndexing() {
    isIndexing = true;
    indexProgress = 0;
    const interval = setInterval(() => {
      indexProgress += 10;
      if (indexProgress >= 100) {
        clearInterval(interval);
        isIndexing = false;
        isIndexed = true;
        indexingDatabase = chunks.map((c, i) => ({
          id: `db-item-${i}`,
          text: c.text,
          vector: c.vector
        }));
      }
    }, 120);
  }

  // Helper to color active vectors
  function getCellColor(val: number): string {
    const normalized = Math.max(0, Math.min(1, (val + 1) / 2));
    return `rgba(139, 92, 246, ${0.1 + normalized * 0.9})`; // Purple heatmap
  }
</script>

<section class="mode-intro">
  <div>
    <span class="eyebrow font-mono">INGESTION & PIPELINE</span>
    <h2>Visualize the Live Ingestion & Chunking Process</h2>
    <p>Upload files or paste text, select chunking rules, and inspect how overlapping sliding windows split raw documents into clean vector database payloads.</p>
  </div>
  <div class="mode-note">
    <span class="note-label font-mono">Process stage</span>
    <strong>Document Ingestion</strong>
    <span>Offline parsing, token-sizing, vector database mapping.</span>
  </div>
</section>

<div class="ingestion-layout">
  <!-- Left Side: Controls & Input -->
  <main class="pipeline-column config-column">
    <div class="premium-panel">
      <div class="column-header">
        <h3 class="column-title">1. Document Settings</h3>
        <p class="column-desc">Choose a test document preset or upload a custom file.</p>
      </div>

      <div class="presets-row">
        {#each PRESETS as preset, idx}
          <button class="preset-btn font-mono" class:active={sourceText === preset.text} on:click={() => handlePreset(preset.text)}>
            Preset 0{idx + 1}
          </button>
        {/each}
        <label class="file-upload-btn font-mono">
          Upload TXT
          <input type="file" accept=".txt" on:change={loadFile} style="display: none;" />
        </label>
      </div>

      <textarea bind:value={sourceText} rows="8" placeholder="Paste custom document text here..." aria-label="Ingestion source document"></textarea>

      <div class="divider"></div>

      <div class="column-header">
        <h3 class="column-title">2. Chunking Parameters</h3>
        <p class="column-desc">Tune character bounds, overlaps, and grouping strategies.</p>
      </div>

      <div class="strategy-selector">
        <button class:active={strategy === 'fixed'} on:click={() => strategy = 'fixed'}>
          Fixed Sliding
        </button>
        <button class:active={strategy === 'sentence'} on:click={() => strategy = 'sentence'}>
          Sentence Boundary
        </button>
        <button class:active={strategy === 'paragraph'} on:click={() => strategy = 'paragraph'}>
          Paragraph Boundary
        </button>
      </div>

      {#if strategy !== 'paragraph'}
        <div class="range-group">
          <div class="range-labels">
            <span>Max Chunk Size</span>
            <span class="font-mono">{chunkSize} chars</span>
          </div>
          <input type="range" min="40" max="600" step="10" bind:value={chunkSize} class="custom-range" />
        </div>
      {/if}

      {#if strategy === 'fixed'}
        <div class="range-group">
          <div class="range-labels">
            <span>Overlap Size</span>
            <span class="font-mono">{chunkOverlap} chars</span>
          </div>
          <input type="range" min="0" max="150" step="5" bind:value={chunkOverlap} class="custom-range" />
        </div>
      {/if}

      <div class="stats-row">
        <div class="stat-card">
          <span>Total Chunks</span>
          <strong>{chunks.length}</strong>
        </div>
        <div class="stat-card">
          <span>Source Length</span>
          <strong>{sourceText.length} chars</strong>
        </div>
      </div>

      <button class="custom-button index-btn" on:click={triggerIndexing} disabled={isIndexing || chunks.length === 0}>
        {#if isIndexing}
          Indexing ({indexProgress}%)
        {:else if isIndexed}
          Re-Index Chunks
        {:else}
          Index Into Vector DB
        {/if}
      </button>
    </div>
  </main>

  <!-- Right Side: Visualization -->
  <section class="pipeline-column viz-column">
    <!-- Chunk List Stack -->
    <div class="premium-panel chunks-panel">
      <div class="panel-heading">
        <div>
          <span class="section-label">CHUNKING PREVIEW</span>
          <h3>Ingestion payload segments</h3>
        </div>
        {#if strategy === 'fixed' && chunkOverlap > 0}
          <div class="legend-badge">
            <span class="legend-square"></span> Overlap regions
          </div>
        {/if}
      </div>

      <div class="chunks-scroll-list">
        {#if chunks.length === 0}
          <div class="empty-state">
            <span>No chunks generated.</span>
            <small>Type or paste text in the configuration editor.</small>
          </div>
        {:else}
          {#each chunks as chunk, idx}
            <!-- svelte-ignore a11y-mouse-events-have-key-events -->
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
            <article 
              class="chunk-card"
              role="presentation"
              class:hovered={hoveredChunkIdx === idx}
              class:active={activeChunkIdx === idx}
              on:mouseenter={() => hoveredChunkIdx = idx}
              on:mouseleave={() => hoveredChunkIdx = null}
              on:click={() => activeChunkIdx = idx}
            >
              <div class="chunk-card-header">
                <span class="chunk-badge font-mono">CHUNK #{idx + 1}</span>
                <span class="chunk-meta-info font-mono">{chunk.charCount} Chars · {chunk.wordCount} Words</span>
              </div>
              <p class="chunk-content-text">
                {#if strategy === 'fixed' && chunkOverlap > 0}
                  {#if chunk.overlapBefore}
                    <span class="overlap-text before">{chunk.overlapBefore}</span>
                  {/if}
                  <span>{chunk.coreText}</span>
                  {#if chunk.overlapAfter}
                    <span class="overlap-text after">{chunk.overlapAfter}</span>
                  {/if}
                {:else}
                  {chunk.text}
                {/if}
              </p>
            </article>
          {/each}
        {/if}
      </div>
    </div>

    <!-- Active Chunk Inspector -->
    <div class="premium-panel inspector-panel">
      <h3 class="column-title">Chunk Inspector & Embedder</h3>
      {#if activeChunkIdx !== null && chunks[activeChunkIdx]}
        {@const selectedChunk = chunks[activeChunkIdx]}
        <div class="inspector-card">
          <div class="inspector-meta">
            <div>
              <span>Chunk Index</span>
              <strong>#{activeChunkIdx + 1}</strong>
            </div>
            <div>
              <span>Vocabulary Vectors</span>
              <strong>16 Dimensions</strong>
            </div>
          </div>
          
          <div class="chunk-vector-view">
            <div class="section-label">Generated Dense Embedding:</div>
            <div class="vector-strip">
              {#each selectedChunk.vector as val, dIdx}
                <div 
                  class="vector-cell-mini" 
                  style="background-color: {getCellColor(val)}" 
                  title="Dim {dIdx}: {val.toFixed(4)}"
                >
                  <span class="val-idx">{dIdx}</span>
                </div>
              {/each}
            </div>
            <div class="vector-labels">
              <span>Dim 0</span>
              <span>Dim 15</span>
            </div>
          </div>

          <div class="chunk-text-inspector">
            <span class="section-label">Raw Chunk Text:</span>
            <p>"{selectedChunk.text}"</p>
          </div>
        </div>
      {:else}
        <div class="empty-state select-prompt">
          <span>Select any chunk card above to inspect its 16-D embedding.</span>
        </div>
      {/if}
    </div>
  </section>

  <!-- Vector DB Simulation -->
  <section class="pipeline-column db-column">
    <div class="premium-panel database-panel">
      <div class="column-header">
        <h3 class="column-title">Vector Database Status</h3>
        <p class="column-desc">State of indexed namespace after ingestion run.</p>
      </div>

      {#if isIndexed}
        <div class="db-status-active">
          <div class="status-indicator">
            <span class="pulse-ring"></span> Live Index
          </div>
          <div class="db-stats-grid">
            <div class="db-stat-box">
              <span>Stored Records</span>
              <strong>{indexingDatabase.length} vectors</strong>
            </div>
            <div class="db-stat-box">
              <span>Metric Space</span>
              <strong>Cosine Similarity</strong>
            </div>
            <div class="db-stat-box">
              <span>Index Strategy</span>
              <strong>Flat / HNSW Mock</strong>
            </div>
          </div>

          <div class="db-visual-grid">
            {#each indexingDatabase as dbItem}
              <div class="db-cell-cube" title="Payload ID: {dbItem.id}">
                {#each dbItem.vector.slice(0, 4) as val}
                  <i style="background-color: {getCellColor(val)}"></i>
                {/each}
              </div>
            {/each}
          </div>
        </div>
      {:else}
        <div class="empty-state index-prompt">
          <span>Click "Index Into Vector DB" to populate the vector store.</span>
        </div>
      {/if}
    </div>
  </section>
</div>

<style>
  .ingestion-layout {
    display: grid;
    grid-template-columns: 340px 1fr 280px;
    gap: 1rem;
    padding: 1rem 2rem 3rem;
    width: 100%;
    align-items: start;
  }

  .presets-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .preset-btn, .file-upload-btn {
    border: 1px solid var(--border-color);
    background: var(--bg-main);
    color: var(--color-text-secondary);
    border-radius: 0.5rem;
    padding: 0.38rem 0.6rem;
    font-size: 0.66rem;
    font-weight: 700;
    cursor: pointer;
    text-align: center;
    user-select: none;
    transition: 150ms ease;
  }

  .preset-btn.active, .preset-btn:hover, .file-upload-btn:hover {
    border-color: var(--color-db);
    color: var(--color-db);
    background: var(--color-db-light);
  }

  textarea {
    width: 100%;
    resize: vertical;
    border: 1px solid var(--border-color);
    border-radius: 0.6rem;
    padding: 0.7rem;
    font: 500 0.82rem var(--font-sans);
    color: var(--color-text-primary);
  }

  .divider {
    height: 1px;
    background: var(--border-color);
    margin: 0.2rem 0;
  }

  .strategy-selector {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.3rem;
  }

  .strategy-selector button {
    border: 1px solid var(--border-color);
    background: var(--bg-main);
    color: var(--color-text-secondary);
    padding: 0.55rem;
    border-radius: 0.55rem;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    text-align: left;
    transition: 150ms ease;
  }

  .strategy-selector button.active {
    background: var(--color-db-light);
    border-color: var(--color-db);
    color: var(--color-db);
  }

  .range-group {
    display: grid;
    gap: 0.3rem;
  }

  .range-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.74rem;
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .stats-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .stat-card {
    padding: 0.65rem;
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    border-radius: 0.6rem;
    display: grid;
    gap: 0.15rem;
  }

  .stat-card span {
    font-size: 0.64rem;
    color: var(--color-text-tertiary);
  }

  .stat-card strong {
    font-size: 0.95rem;
    color: var(--color-text-primary);
  }

  .index-btn {
    width: 100%;
    margin-top: 0.3rem;
    background: var(--color-db);
  }

  .index-btn:hover {
    background: #7c3aed;
  }

  /* Viz Column */
  .chunks-panel {
    min-height: 380px;
  }

  .panel-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .section-label {
    font-size: 0.64rem;
    font-weight: 800;
    color: var(--color-db);
    letter-spacing: 0.08em;
  }

  .panel-heading h3 {
    font-size: 0.92rem;
    margin-top: 0.15rem;
  }

  .legend-badge {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.66rem;
    color: var(--color-text-secondary);
  }

  .legend-square {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    background: rgba(245, 158, 11, 0.12);
    border: 1px dashed #f59e0b;
  }

  .chunks-scroll-list {
    display: grid;
    gap: 0.6rem;
    max-height: 330px;
    overflow-y: auto;
    padding-right: 0.2rem;
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 transparent;
  }

  .chunks-scroll-list::-webkit-scrollbar {
    width: 5px;
  }
  
  .chunks-scroll-list::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 99px;
  }

  .chunk-card {
    border: 1px solid var(--border-color);
    background: var(--bg-main);
    border-radius: 0.65rem;
    padding: 0.8rem;
    cursor: pointer;
    transition: 150ms ease;
  }

  .chunk-card.hovered, .chunk-card:hover {
    border-color: #cbd5e1;
  }

  .chunk-card.active {
    border-color: var(--color-db);
    background: var(--bg-card);
    box-shadow: 0 0 12px rgba(139, 92, 246, 0.08);
  }

  .chunk-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.45rem;
  }

  .chunk-badge {
    font-size: 0.65rem;
    font-weight: 800;
    color: var(--color-db);
  }

  .chunk-meta-info {
    font-size: 0.64rem;
    color: var(--color-text-tertiary);
  }

  .chunk-content-text {
    font-size: 0.76rem;
    line-height: 1.5;
    color: var(--color-text-secondary);
  }

  .overlap-text {
    background: rgba(245, 158, 11, 0.1);
    border: 1px dashed rgba(245, 158, 11, 0.4);
    color: #b45309;
    border-radius: 3px;
    padding: 0 2px;
  }

  /* Inspector Panel */
  .inspector-panel {
    min-height: 250px;
  }

  .inspector-card {
    display: grid;
    gap: 0.95rem;
  }

  .inspector-meta {
    display: flex;
    gap: 2rem;
  }

  .inspector-meta div {
    display: grid;
    gap: 0.1rem;
  }

  .inspector-meta span {
    font-size: 0.65rem;
    color: var(--color-text-tertiary);
  }

  .inspector-meta strong {
    font-size: 0.88rem;
    color: var(--color-text-primary);
  }

  .vector-strip {
    display: grid;
    grid-template-columns: repeat(16, 1fr);
    gap: 3px;
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    padding: 4px;
    border-radius: 6px;
    margin-top: 0.35rem;
  }

  .vector-cell-mini {
    aspect-ratio: 1;
    border-radius: 2px;
    display: grid;
    place-items: center;
    cursor: crosshair;
  }

  .val-idx {
    font-size: 0.48rem;
    font-family: var(--font-mono);
    color: rgba(255, 255, 255, 0.7);
    font-weight: 700;
  }

  .chunk-text-inspector p {
    margin-top: 0.35rem;
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    padding: 0.75rem;
    border-radius: 0.65rem;
    font-size: 0.76rem;
    font-style: italic;
    line-height: 1.5;
    color: var(--color-text-secondary);
  }

  /* Vector DB Panel */
  .database-panel {
    align-self: stretch;
  }

  .db-status-active {
    display: grid;
    gap: 0.9rem;
  }

  .status-indicator {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--color-match);
  }

  .pulse-ring {
    width: 8px;
    height: 8px;
    background: var(--color-match);
    border-radius: 50%;
    display: inline-block;
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
  }

  .db-stats-grid {
    display: grid;
    gap: 0.45rem;
  }

  .db-stat-box {
    padding: 0.55rem;
    background: var(--bg-main);
    border-radius: 0.5rem;
    border: 1px dashed var(--border-color);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .db-stat-box span {
    font-size: 0.65rem;
    color: var(--color-text-tertiary);
  }

  .db-stat-box strong {
    font-size: 0.72rem;
    color: var(--color-text-secondary);
  }

  .db-visual-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 4px;
    max-height: 180px;
    overflow-y: auto;
  }

  .db-cell-cube {
    aspect-ratio: 1.5;
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 2px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1px;
    cursor: help;
  }

  .db-cell-cube i {
    border-radius: 1px;
  }

  /* Empty state layouts */
  .empty-state {
    min-height: 140px;
    display: grid;
    place-content: center;
    text-align: center;
    color: var(--color-text-tertiary);
    font-size: 0.76rem;
  }

  .empty-state.select-prompt {
    min-height: 160px;
  }

  @media (max-width: 1200px) {
    .ingestion-layout {
      grid-template-columns: 320px 1fr;
    }
    .db-column {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 900px) {
    .ingestion-layout {
      grid-template-columns: 1fr;
      padding: 0.5rem 1rem 2rem;
    }
  }
</style>
