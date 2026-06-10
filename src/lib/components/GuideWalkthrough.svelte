<script lang="ts">
  import { currentGuideStep, coordinateUpdateTrigger, isSearching } from '../store';
  import { fade } from 'svelte/transition';

  interface Step {
    title: string;
    column: string;
    text: string;
  }

  const STEPS: Step[] = [
    {
      title: "1. Query Tokenization",
      column: "col-query",
      text: "The pipeline starts with your input. Type a custom prompt or select a preset query tag. The RAG system breaks the text down into word tokens. Hover over individual token tags to see which vector features they represent!"
    },
    {
      title: "2. Vector Embedding Heatmap",
      column: "col-embedding",
      text: "The tokens are mapped into a 16-dimensional dense vector. Saturated blue represents a high positive weight on a semantic feature axis. Hover over vector cells to inspect their precise numerical coordinates."
    },
    {
      title: "3. Cosine Similarity Vector Search",
      column: "col-database",
      text: "The Query Vector is scanned against the Vector Database. The engine computes the Cosine Similarity (dot product) with each document. Hover over document cards to reveal the arithmetic expansion in the floating formula popover!"
    },
    {
      title: "4. Progressive Vector Disclosure",
      column: "col-database",
      text: "Click on any document card in the database to expand it! This reveals its full 16-dimensional vector column side-by-side with your Query Vector, letting you see exactly which features match."
    },
    {
      title: "5. Top-K Chunk Retrieval",
      column: "col-retrieval",
      text: "Adjust the retrieve parameter k using the slider. The top-k closest matching document chunks are fetched and automatically injected into the Prompt Builder template context (green lines)."
    },
    {
      title: "6. LLM Response Generation",
      column: "col-generator",
      text: "The compiled prompt (System prompt + Chunks + Query) is sent to the LLM. Click 'Simulate LLM Generation' to watch the model write a context-grounded response using the retrieved facts!"
    }
  ];

  function nextStep() {
    if ($isSearching) return;
    currentGuideStep.update(s => (s !== null && s < STEPS.length - 1) ? s + 1 : s);
    coordinateUpdateTrigger.update(n => n + 1);
  }

  function prevStep() {
    if ($isSearching) return;
    currentGuideStep.update(s => (s !== null && s > 0) ? s - 1 : s);
    coordinateUpdateTrigger.update(n => n + 1);
  }

  function skipWalkthrough() {
    currentGuideStep.set(null);
    coordinateUpdateTrigger.update(n => n + 1);
  }

  function restartWalkthrough() {
    currentGuideStep.set(0);
    coordinateUpdateTrigger.update(n => n + 1);
  }
</script>

{#if $currentGuideStep !== null}
  {@const step = STEPS[$currentGuideStep]}
  <div class="walkthrough-docked-panel" transition:fade={{ duration: 150 }}>
    <div class="walkthrough-header">
      <div class="walkthrough-title-row">
        <span class="active-badge font-mono">Tutorial Mode</span>
        <h4 class="step-title font-sans">{step.title}</h4>
      </div>
      <button class="skip-btn font-mono" on:click={skipWalkthrough}>Skip &times;</button>
    </div>
    
    <p class="step-text font-sans">{step.text}</p>
    
    <div class="walkthrough-controls">
      <!-- Progress Indicator Dots -->
      <div class="progress-dots">
        {#each STEPS as _, idx}
          <div 
            class="dot" 
            class:active={$currentGuideStep === idx}
            on:click={() => !$isSearching && currentGuideStep.set(idx)}
            on:keydown={(e) => e.key === 'Enter' && !$isSearching && currentGuideStep.set(idx)}
            role="button"
            tabindex="0"
            aria-label="Go to step {idx + 1}"
          ></div>
        {/each}
      </div>

      <div class="btn-group">
        <button 
          class="nav-btn prev font-mono" 
          disabled={$currentGuideStep === 0 || $isSearching}
          on:click={prevStep}
        >
          &larr; Back
        </button>
        <button 
          class="nav-btn next font-mono"
          on:click={$currentGuideStep === STEPS.length - 1 ? skipWalkthrough : nextStep}
          disabled={$isSearching}
        >
          {#if $currentGuideStep === STEPS.length - 1}
            Finish
          {:else}
            Next &rarr;
          {/if}
        </button>
      </div>
    </div>
  </div>
{:else}
  <!-- Re-enable tutorial button -->
  <button class="re-enable-tutorial-btn font-mono" on:click={restartWalkthrough}>
    &bull; Open Interactive Guide
  </button>
{/if}

<style>
  .walkthrough-docked-panel {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    width: 600px;
    max-width: calc(100% - 48px);
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(8px);
    border: 1px solid var(--border-color);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    border-radius: 0.75rem;
    padding: 1.25rem;
    z-index: var(--z-popover);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    text-align: left;
    border-left: 4px solid var(--color-query);
  }

  .walkthrough-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .walkthrough-title-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .active-badge {
    background-color: var(--color-query-light);
    color: var(--color-query);
    font-size: 0.6rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .step-title {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .skip-btn {
    background: transparent;
    border: none;
    color: var(--color-text-tertiary);
    font-size: 0.8rem;
    cursor: pointer;
    transition: color 0.2s;
  }

  .skip-btn:hover {
    color: var(--color-text-primary);
  }

  .step-text {
    font-size: 0.85rem;
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .walkthrough-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.25rem;
  }

  .progress-dots {
    display: flex;
    gap: 0.35rem;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: var(--border-color);
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .dot.active {
    background-color: var(--color-query);
  }

  .btn-group {
    display: flex;
    gap: 0.5rem;
  }

  .nav-btn {
    font-size: 0.75rem;
    font-weight: 600;
    background: white;
    border: 1px solid var(--border-color);
    color: var(--color-text-secondary);
    padding: 0.4rem 0.8rem;
    border-radius: 0.35rem;
    cursor: pointer;
    transition: all 0.2s;
  }

  .nav-btn:not(:disabled):hover {
    border-color: var(--color-text-secondary);
    color: var(--color-text-primary);
    background-color: var(--bg-main);
  }

  .nav-btn.next {
    background-color: var(--color-query);
    color: white;
    border-color: var(--color-query);
  }

  .nav-btn.next:not(:disabled):hover {
    background-color: #2563eb;
    border-color: #2563eb;
  }

  .nav-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .re-enable-tutorial-btn {
    position: fixed;
    bottom: 24px;
    right: 24px;
    background: white;
    border: 1px solid var(--border-color);
    padding: 0.45rem 1rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    cursor: pointer;
    box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    z-index: var(--z-popover);
    transition: all 0.2s;
  }

  .re-enable-tutorial-btn:hover {
    border-color: var(--color-query);
    color: var(--color-query);
    box-shadow: 0 6px 12px rgba(59, 130, 246, 0.1);
  }
</style>
