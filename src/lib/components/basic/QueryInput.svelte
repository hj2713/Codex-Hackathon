<script lang="ts">
  import { tick } from 'svelte';
  import { inputText, PRESETS, isSearching, coordinateUpdateTrigger, hasSearched } from '../../stores/store';
  import { gsap } from 'gsap';

  function selectPreset(text: string) {
    if ($isSearching) return;
    inputText.set(text);
    triggerSearch();
  }

  async function triggerSearch() {
    if ($isSearching) return;
    
    isSearching.set(true);
    hasSearched.set(true);
    
    // Wait for Svelte to finish updating DOM elements (new tokens, scores, etc.)
    await tick();
    
    const tl = gsap.timeline({
      onUpdate: () => {
        // Force SVG connectors coordinate recalculation during the animations
        coordinateUpdateTrigger.update(n => n + 1);
      },
      onComplete: () => {
        isSearching.set(false);
        coordinateUpdateTrigger.update(n => n + 1);
      }
    });

    // Query active visual elements
    const tokens = document.querySelectorAll('.token-badge');
    const queryCells = document.querySelectorAll('.query-vector-cell');
    const dbCards = document.querySelectorAll('.db-card');
    const promptLines = document.querySelectorAll('.prompt-line');
    const llmCard = document.querySelector('.generation-placeholder-card');

    // Establish initial hidden state for timeline sweep
    tl.set([tokens, queryCells, dbCards, promptLines], { opacity: 0, scale: 0.94 });
    if (llmCard) tl.set(llmCard, { opacity: 0.3, y: 12 });

    // 1. Tokens slide & scale in
    if (tokens.length > 0) {
      tl.to(tokens, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        stagger: 0.04,
        ease: 'power2.out'
      });
    }

    // 2. Query Vector cells cascade
    if (queryCells.length > 0) {
      tl.to(queryCells, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        stagger: 0.02,
        ease: 'back.out(1.4)'
      }, "-=0.2");
    }

    // 3. Database Sweep (Grid cards reveal in grid-staggered order)
    if (dbCards.length > 0) {
      tl.to(dbCards, {
        opacity: 1,
        scale: 1,
        duration: 0.55,
        stagger: {
          grid: 'auto',
          from: 'start',
          amount: 0.35
        },
        ease: 'power2.out'
      }, "+=0.05");
    }

    // 4. Prompt builder compiles
    if (promptLines.length > 0) {
      tl.to(promptLines, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        stagger: 0.06,
        ease: 'sine.inOut'
      }, "-=0.15");
    }

    // 5. LLM card reveals
    if (llmCard) {
      tl.to(llmCard, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out'
      }, "-=0.08");
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      triggerSearch();
    }
  }
</script>

<div class="premium-panel query-input-panel">
  <div class="column-header">
    <h3 class="column-title">
      <span class="step-num">1</span> Query Input
    </h3>
    <p class="column-desc">Enter a prompt or select a preset to trigger the RAG pipeline.</p>
  </div>

  <div class="input-container">
    <input
      type="text"
      class="custom-input query-text-input"
      placeholder="Ask a question..."
      bind:value={$inputText}
      on:keydown={handleKeyDown}
      disabled={$isSearching}
    />
    <button 
      class="custom-button search-btn"
      on:click={triggerSearch}
      disabled={$isSearching}
    >
      {#if $isSearching}
        <span class="spinner"></span>
      {:else}
        Retrieve
      {/if}
    </button>
  </div>

  <div class="presets-section">
    <span class="presets-title">Quick Presets:</span>
    <div class="presets-grid">
      {#each PRESETS as preset}
        <button
          class="preset-chip"
          class:active={$inputText === preset.text}
          on:click={() => selectPreset(preset.text)}
          disabled={$isSearching}
        >
          {preset.label}
        </button>
      {/each}
    </div>
  </div>
</div>

<style>
  .query-input-panel {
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

  .input-container {
    display: flex;
    gap: 0.5rem;
  }

  .search-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 90px;
  }

  .presets-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .presets-title {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .presets-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .preset-chip {
    font-family: var(--font-sans);
    font-size: 0.75rem;
    background: var(--bg-main);
    border: 1px solid var(--border-color);
    border-radius: 9999px;
    padding: 0.35rem 0.75rem;
    cursor: pointer;
    color: var(--color-text-secondary);
    transition: all 0.2s ease;
    text-align: left;
  }

  .preset-chip:hover {
    border-color: var(--color-query);
    color: var(--color-query);
    background: var(--color-query-light);
  }

  .preset-chip.active {
    border-color: var(--color-query);
    background-color: var(--color-query-light);
    color: var(--color-query);
    font-weight: 500;
  }

  /* Spinner */
  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top: 2px solid white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
</style>
