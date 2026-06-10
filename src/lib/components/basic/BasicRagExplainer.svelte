<script lang="ts">
  import { onMount, tick } from 'svelte';
  import QueryInput from './QueryInput.svelte';
  import EmbeddingStage from './EmbeddingStage.svelte';
  import VectorDBGrid from './VectorDBGrid.svelte';
  import TopKRetrieval from './TopKRetrieval.svelte';
  import LlmGenerationStage from './LlmGenerationStage.svelte';
  import SvgOverlays from './SvgOverlays.svelte';
  import FormulaCard from './FormulaCard.svelte';
  import GuideWalkthrough from './GuideWalkthrough.svelte';
  import RagTextbook from './RagTextbook.svelte';
  import { coordinateUpdateTrigger, currentGuideStep } from '../../stores/store';

  let coordinatorContainer: HTMLElement;

  const stages = [
    { label: 'Query', step: 0 },
    { label: 'Embed', step: 1 },
    { label: 'Search', step: 2 },
    { label: 'Inspect', step: 3 },
    { label: 'Retrieve', step: 4 },
    { label: 'Generate', step: 5 }
  ];

  $: if ($currentGuideStep !== null) {
    scrollToActiveColumn($currentGuideStep);
  }

  async function scrollToActiveColumn(stepIndex: number) {
    await tick();
    if (!coordinatorContainer || window.innerWidth <= 900) return;

    const stepToClassMap = [
      '.col-query',
      '.col-embedding',
      '.col-database',
      '.col-database',
      '.col-retrieval',
      '.col-generator'
    ];
    const el = coordinatorContainer.querySelector(stepToClassMap[stepIndex]) as HTMLElement;
    if (!el) return;

    coordinatorContainer.scrollTo({
      left: Math.max(0, el.offsetLeft - coordinatorContainer.clientWidth / 2 + el.offsetWidth / 2),
      behavior: 'smooth'
    });
    setTimeout(() => coordinateUpdateTrigger.update((value) => value + 1), 300);
  }

  function selectStage(index: number) {
    currentGuideStep.set(index);
    coordinateUpdateTrigger.update((value) => value + 1);
  }

  onMount(() => {
    setTimeout(() => coordinateUpdateTrigger.update((value) => value + 1), 150);
  });
</script>

<section class="mode-intro">
  <div>
    <span class="eyebrow font-mono">FOUNDATIONAL PIPELINE</span>
    <h2>See how retrieval grounds a language model</h2>
    <p>Experiment with the complete path from query tokens to retrieved evidence and a generated answer.</p>
  </div>
  <div class="mode-note">
    <span class="note-label font-mono">Best for</span>
    <strong>Learning the core mechanics</strong>
    <span>Fixed chunking, one retrieval pass, adjustable Top-K.</span>
  </div>
</section>

<nav class="architecture-rail" aria-label="Basic RAG stages">
  {#each stages as stage, index}
    <button
      class:active={$currentGuideStep === stage.step}
      class:complete={$currentGuideStep !== null && $currentGuideStep > stage.step}
      on:click={() => selectStage(stage.step)}
    >
      <span>{index + 1}</span>
      {stage.label}
    </button>
  {/each}
</nav>

<div class="explainer-layout">
  <main bind:this={coordinatorContainer} class="rag-coordinator">
    <SvgOverlays />

    <div class="pipeline-column col-query" class:focused={$currentGuideStep === 0}>
      <QueryInput />
    </div>
    <div class="pipeline-column col-embedding" class:focused={$currentGuideStep === 1}>
      <EmbeddingStage />
    </div>
    <div class="pipeline-column col-database" class:focused={$currentGuideStep === 2 || $currentGuideStep === 3}>
      <VectorDBGrid />
    </div>
    <div class="pipeline-column col-retrieval" class:focused={$currentGuideStep === 4}>
      <TopKRetrieval />
    </div>
    <div class="pipeline-column col-generator" class:focused={$currentGuideStep === 5}>
      <LlmGenerationStage />
    </div>
  </main>

  <aside class="guide-column">
    <GuideWalkthrough />
  </aside>
</div>

<div class="textbook-wrapper">
  <RagTextbook />
</div>

<FormulaCard />

<style>
  .mode-intro {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2rem;
    padding: 1.5rem 2rem;
    max-width: 1600px;
    width: 100%;
    margin: 0 auto;
  }

  .eyebrow, .note-label {
    color: var(--color-query);
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 0.12em;
  }

  h2 {
    margin-top: 0.35rem;
    font-size: clamp(1.35rem, 2.4vw, 2rem);
    letter-spacing: -0.035em;
  }

  .mode-intro p {
    margin-top: 0.35rem;
    color: var(--color-text-secondary);
    font-size: 0.92rem;
  }

  .mode-note {
    min-width: 250px;
    display: grid;
    gap: 0.2rem;
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-color);
    border-radius: 0.75rem;
    background: rgba(255, 255, 255, 0.75);
  }

  .mode-note strong {
    font-size: 0.84rem;
  }

  .mode-note span:last-child {
    color: var(--color-text-tertiary);
    font-size: 0.73rem;
  }

  .architecture-rail {
    display: grid;
    grid-template-columns: repeat(6, minmax(90px, 1fr));
    gap: 0.5rem;
    width: min(1100px, calc(100% - 4rem));
    margin: 0 auto 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--border-color);
    background: var(--bg-card);
    border-radius: 0.8rem;
    box-shadow: var(--shadow-sm);
  }

  .architecture-rail button {
    border: 0;
    background: transparent;
    color: var(--color-text-tertiary);
    font: 700 0.72rem var(--font-sans);
    padding: 0.55rem;
    border-radius: 0.55rem;
    cursor: pointer;
    transition: 180ms ease;
  }

  .architecture-rail button span {
    display: inline-grid;
    place-items: center;
    width: 18px;
    height: 18px;
    margin-right: 0.3rem;
    border-radius: 50%;
    background: var(--bg-main);
    font-size: 0.62rem;
  }

  .architecture-rail button.active {
    color: var(--color-query);
    background: var(--color-query-light);
  }

  .architecture-rail button.complete {
    color: var(--color-match);
  }

  .explainer-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 1rem;
    padding: 1rem 2rem 2rem;
    width: 100%;
  }

  .rag-coordinator {
    position: relative;
    display: flex;
    align-items: flex-start;
    overflow-x: auto;
    scroll-behavior: smooth;
    gap: 3rem;
    padding: 2rem 1.5rem 2.5rem;
    min-height: 660px;
    border: 1px solid var(--border-color);
    border-radius: 1rem;
    background:
      linear-gradient(rgba(255,255,255,0.78), rgba(255,255,255,0.78)),
      radial-gradient(circle at 20% 10%, var(--color-query-light), transparent 32%);
    box-shadow: var(--shadow-sm);
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 transparent;
  }

  .rag-coordinator::-webkit-scrollbar { height: 10px; }
  .rag-coordinator::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }

  .pipeline-column {
    position: relative;
    flex-shrink: 0;
    transition: opacity 180ms ease, filter 180ms ease;
  }

  .col-query { width: 310px; }
  .col-embedding { width: 340px; }
  .col-database { width: 660px; }
  .col-retrieval, .col-generator { width: 420px; }

  .pipeline-column.focused::after {
    content: '';
    position: absolute;
    inset: -10px;
    border: 1.5px dashed var(--color-query);
    border-radius: 1rem;
    pointer-events: none;
    box-shadow: 0 0 18px rgba(59, 130, 246, 0.13);
  }

  .guide-column {
    position: sticky;
    top: 1rem;
    align-self: start;
  }

  .textbook-wrapper {
    width: 100%;
    max-width: 1560px;
    margin: 0 auto;
    padding: 0 2rem 3rem;
  }

  @media (max-width: 1100px) {
    .explainer-layout { grid-template-columns: 1fr; }
    .guide-column { position: static; }
  }

  @media (max-width: 900px) {
    .mode-intro { align-items: stretch; flex-direction: column; padding: 1.25rem; }
    .mode-note { min-width: 0; }
    .architecture-rail {
      width: calc(100% - 2rem);
      grid-template-columns: repeat(3, 1fr);
    }
    .explainer-layout { padding: 0.75rem 1rem 1.5rem; }
    .rag-coordinator {
      display: grid;
      overflow: visible;
      min-height: 0;
      padding: 1rem;
      gap: 1rem;
    }
    .pipeline-column { width: 100%; }
    .textbook-wrapper { padding: 0 1rem 2rem; }
    :global(.overlay-svg) { display: none; }
  }
</style>
