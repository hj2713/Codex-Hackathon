<script lang="ts">
  import QueryInput from './lib/components/QueryInput.svelte';
  import EmbeddingStage from './lib/components/EmbeddingStage.svelte';
  import VectorDBGrid from './lib/components/VectorDBGrid.svelte';
  import TopKRetrieval from './lib/components/TopKRetrieval.svelte';
  import LlmGenerationStage from './lib/components/LlmGenerationStage.svelte';
  import SvgOverlays from './lib/components/SvgOverlays.svelte';
  import FormulaCard from './lib/components/FormulaCard.svelte';
  import GuideWalkthrough from './lib/components/GuideWalkthrough.svelte';
  import RagTextbook from './lib/components/RagTextbook.svelte';
  
  import { coordinateUpdateTrigger, currentGuideStep } from './lib/store';
  import { onMount, tick } from 'svelte';

  let coordinatorContainer: HTMLElement;

  // Reactive scroll positioning when step changes
  $: if ($currentGuideStep !== null) {
    scrollToActiveColumn($currentGuideStep);
  }

  async function scrollToActiveColumn(stepIndex: number) {
    await tick();
    if (!coordinatorContainer) return;

    const stepToClassMap = [
      '.col-query',
      '.col-embedding',
      '.col-database',
      '.col-database',
      '.col-retrieval',
      '.col-generator'
    ];

    const targetClass = stepToClassMap[stepIndex];
    if (targetClass) {
      // Find the element within the coordinator
      const el = coordinatorContainer.querySelector(targetClass) as HTMLElement;
      if (el) {
        // Calculate centered left coordinate within the scroll container
        const containerWidth = coordinatorContainer.clientWidth;
        const elWidth = el.offsetWidth;
        const elLeft = el.offsetLeft;
        
        const targetScrollLeft = elLeft - (containerWidth / 2) + (elWidth / 2);

        coordinatorContainer.scrollTo({
          left: Math.max(0, targetScrollLeft),
          behavior: 'smooth'
        });

        // Trigger coordinates redraw after scroll settles
        setTimeout(() => {
          coordinateUpdateTrigger.update(n => n + 1);
        }, 300);
      }
    }
  }

  // Force layout coordinates recalculation when components render/mount
  onMount(() => {
    // Staggered trigger to ensure DOM positions are settled
    setTimeout(() => {
      coordinateUpdateTrigger.update(n => n + 1);
    }, 150);
  });
</script>

<header>
  <h1 class="title-large">Interactive RAG Explainer</h1>
  <p class="subtitle">A visual, step-by-step explainer for Retrieval-Augmented Generation (RAG) vector pipelines.</p>
</header>

<!-- Horizontal scroll coordinator container -->
<main 
  bind:this={coordinatorContainer} 
  class="rag-coordinator" 
>
  <!-- Dynamic SVG connections overlay drawn absolutely between columns -->
  <SvgOverlays />

  <!-- Stage 1: Query Input -->
  <div 
    class="pipeline-column col-query dimmable"
    class:focused={$currentGuideStep === 0}
    class:dimmed={$currentGuideStep !== null && $currentGuideStep !== 0}
  >
    <QueryInput />
  </div>

  <!-- Stage 2: Embedding Stage -->
  <div 
    class="pipeline-column col-embedding dimmable"
    class:focused={$currentGuideStep === 1}
    class:dimmed={$currentGuideStep !== null && $currentGuideStep !== 1}
  >
    <EmbeddingStage />
  </div>

  <!-- Stage 3: Vector DB Grid (Similarity Search) -->
  <div 
    class="pipeline-column col-database dimmable"
    class:focused={$currentGuideStep === 2 || $currentGuideStep === 3}
    class:dimmed={$currentGuideStep !== null && $currentGuideStep !== 2 && $currentGuideStep !== 3}
  >
    <VectorDBGrid />
  </div>

  <!-- Stage 4: Top-K Retrieval & Prompt Construction -->
  <div 
    class="pipeline-column col-retrieval dimmable"
    class:focused={$currentGuideStep === 4}
    class:dimmed={$currentGuideStep !== null && $currentGuideStep !== 4}
  >
    <TopKRetrieval />
  </div>

  <!-- Stage 5: LLM Generation Stage -->
  <div 
    class="pipeline-column col-generator dimmable"
    class:focused={$currentGuideStep === 5}
    class:dimmed={$currentGuideStep !== null && $currentGuideStep !== 5}
  >
    <LlmGenerationStage />
  </div>
</main>

<!-- RAG Reference Textbook Section placed statically at the bottom in the vertical page flow -->
<div class="textbook-wrapper">
  <RagTextbook />
</div>

<!-- Floating Math Formula Card Popover on DB Card Hover -->
<FormulaCard />

<!-- Interactive Guided Walkthrough docked at bottom -->
<GuideWalkthrough />

<style>
  :global(#app) {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    max-width: 100% !important;
    border: none !important;
    min-height: 100vh !important;
    text-align: left !important;
    padding-bottom: 120px; /* Leave space so docked walkthrough panel doesn't block content */
  }

  .rag-coordinator {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    overflow-x: auto;
    scroll-behavior: smooth;
    gap: 4rem; /* Wide spaces for connector curves */
    padding: 3rem 2rem;
    width: 100%;
    box-sizing: border-box;
    flex-grow: 1;
    
    /* Clean custom horizontal scrollbar */
    scrollbar-width: thin;
    scrollbar-color: var(--border-color) transparent;
  }

  .rag-coordinator::-webkit-scrollbar {
    height: 8px;
  }
  .rag-coordinator::-webkit-scrollbar-track {
    background: transparent;
  }
  .rag-coordinator::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 4px;
  }
  .rag-coordinator::-webkit-scrollbar-thumb:hover {
    background: var(--color-text-tertiary);
  }

  .pipeline-column {
    position: relative;
    transition: opacity 0.25s cubic-bezier(0.215, 0.61, 0.355, 1);
    flex-shrink: 0;
  }

  /* Specific column widths for clean proportions */
  .col-query {
    width: 320px;
  }

  .col-embedding {
    width: 340px;
  }

  .col-database {
    width: 680px;
  }

  .col-retrieval {
    width: 440px;
  }

  .col-generator {
    width: 440px;
  }

  /* Textbook wrapper constraints at the bottom */
  .textbook-wrapper {
    width: 100%;
    max-width: 1560px;
    margin: 0 auto;
    padding: 0 2rem 3rem 2rem;
    box-sizing: border-box;
  }

  /* Focus rings around the active column in tutorial mode */
  .pipeline-column.focused::after {
    content: '';
    position: absolute;
    inset: -10px;
    border: 1.5px dashed var(--color-query);
    border-radius: 1rem;
    pointer-events: none;
    animation: glowPulse 2s ease-in-out infinite alternate;
    box-shadow: 0 0 16px rgba(59, 130, 246, 0.12);
    z-index: -1;
  }

  .pipeline-column.col-database.focused::after {
    border-color: var(--color-db);
    box-shadow: 0 0 16px rgba(139, 92, 246, 0.12);
  }

  .pipeline-column.col-retrieval.focused::after,
  .pipeline-column.col-generator.focused::after {
    border-color: var(--color-match);
    box-shadow: 0 0 16px rgba(34, 197, 94, 0.12);
  }

  @keyframes glowPulse {
    0% {
      opacity: 0.5;
    }
    100% {
      opacity: 1.0;
    }
  }
</style>
