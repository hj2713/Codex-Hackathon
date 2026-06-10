<script lang="ts">
  import { kValue, retrievedDocs, inputText, isSearching } from '../../stores/store';
</script>

<div class="premium-panel retrieval-panel resize-watch">
  <div class="column-header">
    <h3 class="column-title">
      <span class="step-num">4</span> Top-K Retrieval & Prompt Builder
    </h3>
    <p class="column-desc">Selects the top-k document chunks and merges them with the user prompt.</p>
  </div>

  <!-- K Slider Control -->
  <div class="slider-container">
    <div class="slider-labels">
      <span class="slider-title font-mono">Parameter k (Retrieve Count):</span>
      <span class="slider-value font-mono">k = {$kValue}</span>
    </div>
    <input
      type="range"
      min="1"
      max="5"
      step="1"
      class="custom-range"
      bind:value={$kValue}
      disabled={$isSearching}
    />
  </div>

  <!-- Prompt Builder Section -->
  <div class="prompt-builder-section">
    <div class="section-label">Compiled LLM Prompt:</div>
    <div class="prompt-composer font-mono">
      <div class="prompt-line system">
        <span class="prompt-tag system">System</span>
        <span>You are a helpful assistant. Use the following context chunks to answer the user query accurately.</span>
      </div>

      <div class="prompt-line context-header">
        <span class="divider-line">--------------------- CONTEXT CHUNKS ---------------------</span>
      </div>

      {#each $retrievedDocs as doc, idx}
        <div class="prompt-line context-chunk">
          <span class="prompt-tag context">Chunk {idx + 1}</span>
          <span class="chunk-meta">[{doc.title} | Sim: {doc.similarity.toFixed(3)}]</span>
          <p class="chunk-content">"{doc.text}"</p>
        </div>
      {/each}

      <div class="prompt-line query-header">
        <span class="divider-line">---------------------------------------------------------</span>
      </div>

      <div class="prompt-line query-chunk">
        <span class="prompt-tag query">Query</span>
        <span class="query-content">"{$inputText}"</span>
      </div>
    </div>
  </div>
</div>

<style>
  .retrieval-panel {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: relative;
  }

  .step-num {
    background-color: var(--color-match);
    color: white;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .slider-container {
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    border-radius: 0.5rem;
    padding: 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .slider-labels {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .slider-title {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text-secondary);
  }

  .slider-value {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-db);
  }

  .section-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.4rem;
  }

  /* Glassy Light Theme Prompt Composer */
  .prompt-composer {
    background: rgba(255, 255, 255, 0.45);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(229, 231, 235, 0.7);
    border-radius: 0.75rem;
    padding: 1.25rem;
    color: var(--color-text-secondary);
    font-size: 0.7rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-height: 340px;
    overflow-y: auto;
    text-align: left;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.02), 0 4px 6px -1px rgba(0, 0, 0, 0.03);
  }

  .prompt-composer::-webkit-scrollbar {
    width: 6px;
  }
  .prompt-composer::-webkit-scrollbar-track {
    background: transparent;
  }
  .prompt-composer::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 3px;
  }

  .prompt-line {
    line-height: 1.45;
  }

  .prompt-tag {
    font-weight: 700;
    font-size: 0.6rem;
    padding: 2px 6px;
    border-radius: 4px;
    margin-right: 0.4rem;
    text-transform: uppercase;
    display: inline-block;
  }

  .prompt-tag.system {
    background-color: #f3f4f6;
    color: #4b5563;
    border: 1px solid var(--border-color);
  }

  .prompt-tag.context {
    background-color: var(--color-match-light);
    color: var(--color-match);
    border: 1px solid rgba(34, 197, 94, 0.2);
  }

  .prompt-tag.query {
    background-color: var(--color-query-light);
    color: var(--color-query);
    border: 1px solid rgba(59, 130, 246, 0.2);
  }

  .divider-line {
    color: var(--color-text-tertiary);
    font-size: 0.65rem;
    display: block;
    text-align: center;
    user-select: none;
    opacity: 0.4;
  }

  .chunk-meta {
    color: var(--color-text-tertiary);
    font-size: 0.65rem;
    font-weight: 500;
  }

  .chunk-content {
    color: var(--color-text-secondary);
    margin-top: 0.25rem;
    margin-left: 0.5rem;
    border-left: 2.5px solid var(--color-match);
    padding-left: 0.6rem;
  }

  .query-content {
    color: var(--color-query);
    font-weight: 600;
    margin-top: 0.25rem;
    display: block;
    padding-left: 0.6rem;
    border-left: 2.5px solid var(--color-query);
  }
</style>
