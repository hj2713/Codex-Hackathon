<script lang="ts">
  import BasicRagExplainer from './lib/components/basic/BasicRagExplainer.svelte';
  import AgenticRagExplainer from './lib/components/agentic/AgenticRagExplainer.svelte';
  import LiveIngestion from './lib/components/basic/LiveIngestion.svelte';
  import { explainerMode } from './lib/stores/agenticStore';
</script>

<header class="app-header">
  <div class="brand">
    <span class="brand-mark">R</span>
    <div>
      <h1>Interactive RAG Explainer</h1>
      <p>Build a mental model from vector retrieval to evidence-aware agent loops.</p>
    </div>
  </div>

  <div class="mode-switch" role="group" aria-label="Select RAG explainer mode">
    <button class:active={$explainerMode === 'basic'} on:click={() => explainerMode.set('basic')}>
      <span>Basic RAG</span>
      <small>Linear retrieval pipeline</small>
    </button>
    <button class:active={$explainerMode === 'agentic'} on:click={() => explainerMode.set('agentic')}>
      <span>Agentic RAG</span>
      <small>Adaptive reasoning loop</small>
    </button>
    <button class:active={$explainerMode === 'ingestion'} on:click={() => explainerMode.set('ingestion')}>
      <span>Live Ingestion</span>
      <small>Document parsing & chunking</small>
    </button>
  </div>
</header>

{#if $explainerMode === 'basic'}
  <BasicRagExplainer />
{:else if $explainerMode === 'agentic'}
  <AgenticRagExplainer />
{:else}
  <LiveIngestion />
{/if}

<style>
  :global(#app) {
    width: 100%;
    min-height: 100vh;
    text-align: left;
  }

  .app-header {
    position: sticky;
    top: 0;
    z-index: 120;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    padding: 0.85rem 2rem;
    border-bottom: 1px solid rgba(226,232,240,0.9);
    background: rgba(255,255,255,0.92);
    backdrop-filter: blur(16px);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border-radius: 0.75rem;
    background: linear-gradient(135deg, var(--color-query), var(--color-agent));
    color: white;
    font-weight: 800;
  }

  h1 {
    font-size: 1.02rem;
    letter-spacing: -0.025em;
  }

  .brand p {
    margin-top: 0.15rem;
    color: var(--color-text-tertiary);
    font-size: 0.7rem;
  }

  .mode-switch {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 0.3rem;
    padding: 0.28rem;
    border: 1px solid var(--border-color);
    border-radius: 0.75rem;
    background: var(--bg-main);
  }

  .mode-switch button {
    min-width: 150px;
    display: grid;
    gap: 0.1rem;
    border: 0;
    border-radius: 0.55rem;
    background: transparent;
    padding: 0.48rem 0.7rem;
    color: var(--color-text-secondary);
    text-align: left;
    cursor: pointer;
    transition: 160ms ease;
  }

  .mode-switch button.active {
    background: white;
    color: var(--color-text-primary);
    box-shadow: var(--shadow-sm);
  }

  .mode-switch button span {
    font: 750 0.74rem var(--font-sans);
  }

  .mode-switch button small {
    color: var(--color-text-tertiary);
    font-size: 0.58rem;
  }

  @media (max-width: 760px) {
    .app-header {
      position: static;
      flex-direction: column;
      align-items: stretch;
      padding: 0.85rem 1rem;
    }
    .mode-switch button { min-width: 0; }
    .brand p { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .mode-switch button {
      transition: none;
    }
  }
</style>
