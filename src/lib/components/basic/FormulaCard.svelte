<script lang="ts">
  import { hoveredDocId, queryVector, searchResults } from '../../stores/store';
  import { onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';

  // State
  let x = 0;
  let y = 0;
  let windowWidth = 1000;
  let windowHeight = 800;

  // Derive the active hovered document
  $: hoveredDoc = $searchResults.find(doc => doc.id === $hoveredDocId);

  // Watch hoveredDocId changes and recalculate static card position
  $: if ($hoveredDocId) {
    calculatePosition();
  }

  async function calculatePosition() {
    if (!$hoveredDocId) return;
    await tick();

    const cardEl = document.getElementById($hoveredDocId);
    if (!cardEl) return;

    const rect = cardEl.getBoundingClientRect();
    const popupWidth = 380;
    const popupHeight = 310;

    // Position to the right of the card by default
    let targetX = rect.right + 15;
    // Align vertically centered to the card
    let targetY = rect.top + rect.height / 2 - popupHeight / 2;

    // Boundary check: if it goes off the right edge of screen, place it on the left of the card
    if (rect.right + 15 + popupWidth > windowWidth) {
      targetX = rect.left - popupWidth - 15;
    }

    // Keep it within vertical viewport bounds
    if (targetY < 15) {
      targetY = 15;
    } else if (targetY + popupHeight > windowHeight - 15) {
      targetY = windowHeight - popupHeight - 15;
    }

    // Add scroll coordinates so it positions absolutely relative to document body
    x = targetX + window.scrollX;
    y = targetY + window.scrollY;
  }

  onMount(() => {
    windowWidth = window.innerWidth;
    windowHeight = window.innerHeight;

    const handleResize = () => {
      windowWidth = window.innerWidth;
      windowHeight = window.innerHeight;
      calculatePosition();
    };

    const coordinator = document.querySelector('.rag-coordinator');

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', calculatePosition);
    if (coordinator) {
      coordinator.addEventListener('scroll', calculatePosition);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', calculatePosition);
      if (coordinator) {
        coordinator.removeEventListener('scroll', calculatePosition);
      }
    };
  });
</script>

{#if hoveredDoc}
  <div 
    class="math-popover-card" 
    style="left: {x}px; top: {y}px;"
    class:visible={!!$hoveredDocId}
    transition:fade={{ duration: 120 }}
  >
    <div class="popover-header">
      <span class="math-title">Cosine Similarity Mathematics</span>
      <span class="category-badge">{hoveredDoc.category}</span>
    </div>

    <div class="formula-section">
      <div class="formula-title">Mathematical Definition:</div>
      <div class="equation-box">
        <div class="fraction">
          <span class="numerator">Q &bull; D</span>
          <span class="denominator">||Q|| &times; ||D||</span>
        </div>
        <span class="eq-sign">=</span>
        <div class="fraction">
          <span class="numerator">&sum; q<sub>i</sub> &bull; d<sub>i</sub></span>
          <span class="denominator">&radic;&sum;q<sub>i</sub><sup>2</sup> &times; &radic;&sum;d<sub>i</sub><sup>2</sup></span>
        </div>
      </div>
    </div>

    <!-- Active values explanation -->
    <div class="values-section">
      <div class="section-subtitle">Active Vector Components:</div>
      <div class="vector-compare-grid">
        <div class="vector-label query font-mono">Q (Query):</div>
        <div class="vector-vals query font-mono">
          [{#each $queryVector.slice(0, 4) as q} {q.toFixed(2)}, {/each} ... ]
        </div>

        <div class="vector-label doc font-mono">D (Doc):</div>
        <div class="vector-vals doc font-mono">
          [{#each hoveredDoc.vector.slice(0, 4) as d} {d.toFixed(2)}, {/each} ... ]
        </div>
      </div>
    </div>

    <!-- Vector length calibration (always 1.0 since we normalize) -->
    <div class="norms-section">
      <div class="norm-item">
        <span class="norm-label font-mono">||Q|| (Query Norm):</span>
        <span class="norm-value font-mono">1.000</span>
      </div>
      <div class="norm-item">
        <span class="norm-label font-mono">||D|| (Doc Norm):</span>
        <span class="norm-value font-mono">1.000</span>
      </div>
    </div>

    <!-- Actual dot product expansion -->
    <div class="calculation-section">
      <div class="section-subtitle">Dot Product Expansion:</div>
      <div class="calc-formula font-mono">
        Sim = ({$queryVector[0].toFixed(2)} &times; {hoveredDoc.vector[0].toFixed(2)}) + 
              ({$queryVector[1].toFixed(2)} &times; {hoveredDoc.vector[1].toFixed(2)}) + 
              ({$queryVector[2].toFixed(2)} &times; {hoveredDoc.vector[2].toFixed(2)}) + &hellip; + 
              ({$queryVector[15].toFixed(2)} &times; {hoveredDoc.vector[15].toFixed(2)})
      </div>
      <div class="calc-result">
        <span class="result-label">Result Similarity:</span>
        <span class="result-val font-mono">{hoveredDoc.similarity.toFixed(4)}</span>
      </div>
    </div>
  </div>
{/if}

<style>
  .math-popover-card {
    position: absolute; /* Changed from fixed to absolute to pin statically next to the card */
    z-index: var(--z-popover);
    width: 380px;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(229, 231, 235, 0.9);
    border-radius: 0.75rem;
    padding: 1.25rem;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    opacity: 0;
    transition: opacity 0.15s ease-out;
  }

  .math-popover-card.visible {
    opacity: 1;
  }

  .popover-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.5rem;
  }

  .math-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .category-badge {
    font-size: 0.65rem;
    font-family: var(--font-mono);
    background: var(--color-db-light);
    color: var(--color-db);
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 600;
  }

  .section-subtitle {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.3rem;
  }

  .formula-title {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.4rem;
  }

  .equation-box {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    padding: 0.5rem 0.75rem;
    background: #f3f4f6;
    border-radius: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-text-primary);
  }

  .fraction {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    vertical-align: middle;
    line-height: 1.1;
  }

  .numerator {
    border-bottom: 1px solid var(--color-text-primary);
    padding-bottom: 2px;
    padding-inline: 4px;
    text-align: center;
  }

  .denominator {
    padding-top: 2px;
    text-align: center;
  }

  .eq-sign {
    font-size: 0.95rem;
    font-weight: 500;
  }

  .vector-compare-grid {
    display: grid;
    grid-template-columns: 75px 1fr;
    gap: 0.25rem;
    font-size: 0.7rem;
  }

  .vector-label.query {
    color: var(--color-query);
    font-weight: 600;
  }

  .vector-label.doc {
    color: var(--color-db);
    font-weight: 600;
  }

  .vector-vals {
    color: var(--color-text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .norms-section {
    display: flex;
    justify-content: space-between;
    background: #f9fafb;
    border: 1px solid var(--border-color);
    border-radius: 0.25rem;
    padding: 0.4rem 0.6rem;
    font-size: 0.65rem;
  }

  .norm-item {
    display: flex;
    gap: 0.25rem;
  }

  .norm-label {
    color: var(--color-text-tertiary);
  }

  .norm-value {
    color: var(--color-text-secondary);
    font-weight: 600;
  }

  .calc-formula {
    font-size: 0.65rem;
    color: var(--color-text-secondary);
    background: #fafafa;
    border: 1px dashed var(--border-color);
    border-radius: 4px;
    padding: 0.4rem;
    line-height: 1.5;
    word-break: break-all;
  }

  .calculation-section {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    border-top: 1px solid var(--border-color);
    padding-top: 0.5rem;
  }

  .calc-result {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.2rem;
  }

  .result-label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .result-val {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--color-match);
    background-color: var(--color-match-light);
    padding: 2px 8px;
    border-radius: 4px;
  }
</style>
