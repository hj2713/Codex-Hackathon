<script lang="ts">
  import { 
    dbCorpusWithScores, 
    searchScores, 
    retrievedDocs, 
    hoveredDocId, 
    isSearching, 
    expandedDocId, 
    queryVector, 
    coordinateUpdateTrigger 
  } from '../../stores/store';
  import { slide } from 'svelte/transition';

  // Helper to color vector cells for documents (purple channel)
  function getCellColor(val: number, isHighlighted: boolean): string {
    const normalized = Math.max(0, Math.min(1, (val + 1) / 2));
    if (isHighlighted) {
      // Saturated purple for highlighted/retrieved documents
      return `rgba(139, 92, 246, ${0.15 + normalized * 0.85})`;
    } else {
      // Muted purple-gray for standard database cells
      return `rgba(156, 163, 175, ${0.1 + normalized * 0.5})`;
    }
  }

  // Find the rank index of the document in retrieved list
  function getRank(docId: string, currentTopK: any[]): number {
    return currentTopK.findIndex(d => d.id === docId) + 1;
  }

  function toggleExpand(e: MouseEvent, docId: string) {
    if ($isSearching) return;
    
    // If user clicked inside detail view, don't collapse card
    const target = e.target as HTMLElement;
    if (target.closest('.vector-detail-view')) return;

    expandedDocId.update(id => id === docId ? null : docId);
    
    // Broadcast layout shifted coordinates changes
    setTimeout(() => {
      coordinateUpdateTrigger.update(n => n + 1);
    }, 250);
  }
</script>

<div class="premium-panel db-grid-panel resize-watch">
  <div class="column-header">
    <h3 class="column-title">
      <span class="step-num">3</span> Vector Search Database
    </h3>
    <p class="column-desc">Computes cosine similarity between query and documents. Click a card to compare vectors.</p>
  </div>

  <div class="db-grid">
    {#each $dbCorpusWithScores as doc (doc.id)}
      {@const rank = getRank(doc.id, $retrievedDocs)}
      {@const retrieved = rank > 0}
      {@const isHighlighted = retrieved || $hoveredDocId === doc.id || $expandedDocId === doc.id}
      <!-- svelte-ignore a11y-mouse-events-have-key-events -->
      <!-- svelte-ignore a11y-click-events-have-key-events -->
      <!-- svelte-ignore a11y-no-static-element-interactions -->
      <div
        id={doc.id}
        class="db-card dimmable target-vector-node"
        class:retrieved={retrieved}
        class:hovered={$hoveredDocId === doc.id}
        class:expanded={$expandedDocId === doc.id}
        class:dimmed={$isSearching || ($hoveredDocId !== null && $hoveredDocId !== doc.id)}
        on:mouseenter={() => hoveredDocId.set(doc.id)}
        on:mouseleave={() => hoveredDocId.set(null)}
        on:click={(e) => toggleExpand(e, doc.id)}
      >
        {#if retrieved}
          <div class="rank-badge" style="animation-delay: {rank * 100}ms">Rank {rank}</div>
        {/if}

        <div class="db-card-header">
          <span class="db-card-category font-mono" class:active={isHighlighted}>{doc.category}</span>
          <span 
            class="score-badge font-mono" 
            class:match={retrieved}
            class:hovered={$hoveredDocId === doc.id}
            class:db={!retrieved && $hoveredDocId !== doc.id}
          >
            Sim: {doc.similarity.toFixed(3)}
          </span>
        </div>

        <div class="db-card-title" class:active={isHighlighted}>{doc.title}</div>
        <p class="db-card-snippet">{doc.text}</p>

        <!-- Mini Vector Heatmap -->
        <div class="db-mini-vector">
          <div class="vector-heatmap-row">
            {#each doc.vector as val, idx}
              <div 
                class="vector-cell mini" 
                class:active={isHighlighted}
                style="background-color: {getCellColor(val, isHighlighted)};"
                title="dim[{idx}]: {val.toFixed(3)}"
              ></div>
            {/each}
          </div>
        </div>

        <!-- Progressive Disclosure: Side-by-side coordinate match decomposition -->
        {#if $expandedDocId === doc.id}
          <div class="vector-detail-view" transition:slide={{ duration: 220 }}>
            <div class="detail-header font-mono">Vector Overlap Decomposition (Q &bull; D)</div>
            <p class="detail-desc">Below is the contribution of each dimension to the final dot product score:</p>
            
            <div class="dimension-table">
              <div class="table-header font-mono">
                <span>DIM</span>
                <span>QUERY (Q)</span>
                <span>DOC (D)</span>
                <span>PRODUCT</span>
              </div>
              {#each doc.vector as val, idx}
                {@const queryVal = $queryVector[idx] || 0}
                {@const product = queryVal * val}
                <div class="table-row font-mono" class:high-match={product > 0.08}>
                  <span>d[{idx}]</span>
                  <span class="q-val" style="opacity: {0.45 + Math.abs(queryVal)*0.55}">{queryVal.toFixed(3)}</span>
                  <span class="d-val" style="opacity: {0.45 + Math.abs(val)*0.55}">{val.toFixed(3)}</span>
                  <span class="prod-val">{product > 0 ? '+' : ''}{product.toFixed(4)}</span>
                </div>
              {/each}
            </div>
            
            <div class="close-expansion-tip font-mono">Click card header to collapse</div>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .db-grid-panel {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: relative;
    max-height: calc(100vh - 120px);
    overflow-y: auto;
  }

  /* Custom scrollbar for database grid */
  .db-grid-panel::-webkit-scrollbar {
    width: 6px;
  }
  .db-grid-panel::-webkit-scrollbar-track {
    background: transparent;
  }
  .db-grid-panel::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 3px;
  }
  .db-grid-panel::-webkit-scrollbar-thumb:hover {
    background: var(--color-text-tertiary);
  }

  .step-num {
    background-color: var(--color-db);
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

  .db-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }

  @media (max-width: 1024px) {
    .db-grid {
      grid-template-columns: 1fr;
    }
  }

  /* Design Restraint Grayscale baseline */
  .db-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 0.5rem;
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    position: relative;
    transition: all 0.2s cubic-bezier(0.215, 0.61, 0.355, 1);
    cursor: pointer;
  }

  .db-card:hover {
    transform: translateY(-2px);
  }

  /* Highlight states (Design Saturated Focus) */
  .db-card.hovered {
    border-color: var(--color-db);
    box-shadow: 0 8px 20px rgba(139, 92, 246, 0.08);
  }

  .db-card.retrieved {
    border-color: var(--color-match);
    background-color: rgba(34, 197, 94, 0.005);
    box-shadow: 0 4px 12px rgba(34, 197, 94, 0.03);
  }

  .db-card.retrieved:hover {
    box-shadow: 0 8px 18px rgba(34, 197, 94, 0.06);
  }

  .db-card.expanded {
    grid-column: span 2;
    cursor: default;
    border-color: var(--color-db);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.04);
  }

  @media (max-width: 1024px) {
    .db-card.expanded {
      grid-column: span 1;
    }
  }

  .rank-badge {
    position: absolute;
    top: -8px;
    left: 8px;
    background: var(--color-match);
    color: white;
    font-size: 0.65rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 9999px;
    box-shadow: 0 2px 4px rgba(34, 197, 94, 0.2);
    animation: bounceIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    z-index: 2;
  }

  @keyframes bounceIn {
    0% { transform: scale(0.3); opacity: 0; }
    50% { transform: scale(1.1); }
    100% { transform: scale(1); opacity: 1; }
  }

  .db-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .db-card-category {
    font-size: 0.65rem;
    color: var(--color-text-tertiary);
    text-transform: uppercase;
    font-weight: 600;
    letter-spacing: 0.05em;
    transition: color 0.2s;
  }

  .db-card-category.active {
    color: var(--color-db);
  }

  .db-card-title {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--color-text-primary);
    line-height: 1.25;
    transition: color 0.2s;
  }

  .db-card-title.active {
    color: var(--color-text-primary);
  }

  .db-card-snippet {
    font-size: 0.7rem;
    color: var(--color-text-secondary);
    line-height: 1.4;
    flex-grow: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
  }

  .db-mini-vector {
    margin-top: 0.4rem;
    padding-top: 0.4rem;
    border-top: 1px solid rgba(229, 231, 235, 0.4);
  }

  .vector-cell.mini {
    height: 6px;
    border-radius: 1px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .vector-cell.mini.active {
    height: 7px;
  }

  /* Micro-feedback badges color interpolation */
  .score-badge {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 2px 6px;
    border-radius: 4px;
    transition: all 0.2s;
  }

  /* Muted grayscale score badge (baseline) */
  .score-badge.db {
    background-color: #f3f4f6;
    color: #6b7280;
  }

  /* Saturated blue on card hover */
  .score-badge.hovered {
    background-color: var(--color-db-light);
    color: var(--color-db);
  }

  /* Saturated green on match retrieve */
  .score-badge.match {
    background-color: var(--color-match-light);
    color: var(--color-match);
  }

  /* Progressive Disclosure Style rules */
  .vector-detail-view {
    background: #f9fafb;
    border: 1px solid var(--border-color);
    border-radius: 0.5rem;
    padding: 0.75rem;
    margin-top: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    cursor: default;
  }

  .detail-header {
    font-size: 0.7rem;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .detail-desc {
    font-size: 0.65rem;
    color: var(--color-text-secondary);
    line-height: 1.3;
  }

  .dimension-table {
    display: flex;
    flex-direction: column;
    gap: 1px;
    background-color: var(--border-color);
    border-radius: 4px;
    overflow: hidden;
    margin: 0.25rem 0;
  }

  .table-header, .table-row {
    display: grid;
    grid-template-columns: 50px 1fr 1fr 1fr;
    padding: 4px 8px;
    font-size: 0.65rem;
    text-align: right;
  }

  .table-header {
    background-color: #f3f4f6;
    color: var(--color-text-secondary);
    font-weight: 700;
  }

  .table-row {
    background-color: white;
    color: var(--color-text-primary);
  }

  .table-row:nth-child(even) {
    background-color: #f9fafb;
  }

  .table-header span:first-child, .table-row span:first-child {
    text-align: left;
    color: var(--color-text-secondary);
    font-weight: 600;
  }

  .table-row.high-match {
    background-color: var(--color-match-light);
  }

  .table-row.high-match .prod-val {
    color: var(--color-match);
    font-weight: 700;
  }

  .q-val {
    color: var(--color-query);
  }

  .d-val {
    color: var(--color-db);
  }

  .close-expansion-tip {
    font-size: 0.6rem;
    color: var(--color-text-tertiary);
    text-align: center;
    margin-top: 0.25rem;
  }
</style>
