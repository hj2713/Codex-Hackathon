<script lang="ts">
  import { queryTokens, queryVector, isSearching, hoveredToken, hoveredTokenDims } from '../../stores/store';

  // Helper to calculate background color based on vector value
  function getCellColor(val: number): string {
    const normalized = Math.max(0, Math.min(1, (val + 1) / 2)); // map to 0-1
    return `rgba(59, 130, 246, ${0.1 + normalized * 0.9})`;
  }

  // Active hover states inside the vector
  let hoveredDim: number | null = null;
  let hoveredValue: number | null = null;
</script>

<div class="premium-panel embedding-panel resize-watch">
  <div class="column-header">
    <h3 class="column-title">
      <span class="step-num">2</span> Vector Embedding
    </h3>
    <p class="column-desc">Tokenizes the query and maps it to a 16-dimensional dense vector.</p>
  </div>

  <!-- Tokens List -->
  <div class="tokens-container">
    <div class="section-label">Tokens:</div>
    <div class="tokens-list">
      {#if $queryTokens.length === 0}
        <span class="token-placeholder">No input text yet</span>
      {:else}
        {#each $queryTokens as token, idx}
          <!-- svelte-ignore a11y-mouse-events-have-key-events -->
          <span
            class="token-badge"
            role="button"
            tabindex="0"
            class:searching={$isSearching}
            class:hovered={$hoveredToken === token}
            style="animation-delay: {idx * 50}ms"
            on:mouseenter={() => hoveredToken.set(token)}
            on:mouseleave={() => hoveredToken.set(null)}
            on:focus={() => hoveredToken.set(token)}
            on:blur={() => hoveredToken.set(null)}
          >
            "{token}"
          </span>
        {/each}
      {/if}
    </div>
  </div>

  <!-- Vector Column -->
  <div class="vector-section">
    <div class="section-header-row">
      <span class="section-label">Query Vector:</span>
      {#if hoveredDim !== null && hoveredValue !== null}
        <span class="vector-tooltip-inline font-mono">
          d[{hoveredDim}]: <span class="tooltip-val">{hoveredValue.toFixed(4)}</span>
        </span>
      {:else if $hoveredToken !== null && $hoveredTokenDims.length > 0}
        <span class="vector-tooltip-inline font-mono highlighted">
          "{$hoveredToken}" active dimensions
        </span>
      {:else}
        <span class="vector-tooltip-inline prompt font-mono">Hover tokens or cells</span>
      {/if}
    </div>

    <div class="vector-display-row">
      <div class="vector-column-wrapper source-vector-column">
        <!-- 16-dimensional vertical column -->
        {#each $queryVector as val, idx}
          <!-- svelte-ignore a11y-mouse-events-have-key-events -->
          <div
            class="vector-cell-vertical query-vector-cell dimmable"
            role="button"
            tabindex="0"
            aria-label="Vector dimension {idx}, value {val.toFixed(4)}"
            class:dimmed={$isSearching || ($hoveredToken !== null && !$hoveredTokenDims.includes(idx))}
            class:hovered={hoveredDim === idx || ($hoveredToken !== null && $hoveredTokenDims.includes(idx))}
            style="background-color: {getCellColor(val)};"
            data-index={idx}
            on:mouseenter={() => { hoveredDim = idx; hoveredValue = val; }}
            on:mouseleave={() => { hoveredDim = null; hoveredValue = null; }}
            on:focus={() => { hoveredDim = idx; hoveredValue = val; }}
            on:blur={() => { hoveredDim = null; hoveredValue = null; }}
          >
            <span class="cell-index">{idx}</span>
          </div>
        {/each}
      </div>

      <div class="vector-legend">
        <div class="legend-item font-mono"><span class="legend-dot high"></span>High (+1)</div>
        <div class="legend-item font-mono"><span class="legend-dot mid"></span>Mid (0)</div>
        <div class="legend-item font-mono"><span class="legend-dot low"></span>Low (-1)</div>
      </div>
    </div>

    <div class="vector-labels">
      <span>Dimension 0</span>
      <span>Dimension 15</span>
    </div>
  </div>
</div>

<style>
  .embedding-panel {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: relative;
  }

  .step-num {
    background-color: var(--color-query);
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

  .section-label {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.4rem;
  }

  .section-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.4rem;
    min-height: 20px;
  }

  .vector-tooltip-inline {
    font-size: 0.75rem;
    font-weight: 500;
  }

  .vector-tooltip-inline.prompt {
    color: var(--color-text-tertiary);
  }

  .vector-tooltip-inline.highlighted {
    color: var(--color-query);
    font-weight: 600;
  }

  .tooltip-val {
    color: var(--color-query);
    font-weight: 700;
  }

  .tokens-container {
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    border-radius: 0.5rem;
    padding: 0.75rem;
    min-height: 80px;
  }

  .tokens-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .token-placeholder {
    font-size: 0.8rem;
    color: var(--color-text-tertiary);
    font-style: italic;
  }

  .token-badge {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    color: var(--color-query);
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
    animation: fadeIn 0.3s ease forwards;
    opacity: 0;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
  }

  .token-badge.searching {
    animation: pulse 1s infinite alternate;
  }

  .token-badge:hover, .token-badge.hovered {
    border-color: var(--color-query);
    color: white;
    background-color: var(--color-query);
    box-shadow: 0 0 8px rgba(59, 130, 246, 0.25);
    transform: translateY(-1px);
  }

  @keyframes fadeIn {
    to { opacity: 1; }
  }

  @keyframes pulse {
    0% { transform: scale(1); opacity: 0.7; }
    100% { transform: scale(1.05); opacity: 1; }
  }

  .vector-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .vector-display-row {
    display: flex;
    gap: 1.5rem;
    align-items: center;
  }

  .vector-column-wrapper {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 60px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    padding: 3px;
    background: var(--bg-main);
  }

  .vector-cell-vertical {
    height: 16px;
    width: 100%;
    border-radius: 2px;
    cursor: crosshair;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.15s ease;
  }

  .vector-cell-vertical.hovered {
    transform: scaleX(1.18);
    z-index: 10;
    box-shadow: 0 0 8px rgba(59, 130, 246, 0.35);
  }

  .cell-index {
    font-family: var(--font-mono);
    font-size: 0.55rem;
    color: rgba(255, 255, 255, 0.7);
    pointer-events: none;
    font-weight: 700;
  }

  .vector-legend {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .legend-item {
    font-size: 0.7rem;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--color-text-secondary);
  }

  .legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }

  .legend-dot.high {
    background-color: rgba(59, 130, 246, 1);
  }

  .legend-dot.mid {
    background-color: rgba(59, 130, 246, 0.5);
  }

  .legend-dot.low {
    background-color: rgba(59, 130, 246, 0.1);
  }

  .vector-labels {
    display: flex;
    justify-content: space-between;
    font-size: 0.65rem;
    color: var(--color-text-tertiary);
  }
</style>
