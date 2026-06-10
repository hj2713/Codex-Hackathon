<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { hoveredDocId, retrievedDocs, searchScores, coordinateUpdateTrigger, isSearching } from '../../stores/store';

  interface PathData {
    d: string;
    id: string;
    isActive: boolean;
    isHovered: boolean;
    color: string;
    opacity: number;
    width: number;
    dashArray?: string;
  }

  let svgElement: SVGElement;
  let queryToDbPaths: PathData[] = [];
  let dbToPromptPaths: PathData[] = [];
  let resizeObserver: ResizeObserver;
  let containerRect = { left: 0, top: 0 };

  // Recalculate all coordinates relative to the scrollable container (scroll-invariant)
  async function updatePaths() {
    await tick();
    if (!svgElement) return;

    const coordinator = svgElement.parentElement;
    if (!coordinator) return;

    // Ensure the SVG canvas matches the full scrollable bounds of the coordinator
    const scrollWidth = coordinator.scrollWidth;
    const scrollHeight = coordinator.scrollHeight;
    svgElement.setAttribute('width', scrollWidth.toString());
    svgElement.setAttribute('height', scrollHeight.toString());

    // Get SVG coordinate space bounds relative to viewport
    containerRect = {
      left: coordinator.getBoundingClientRect().left,
      top: coordinator.getBoundingClientRect().top
    };
    
    const scrollLeft = coordinator.scrollLeft;
    const scrollTop = coordinator.scrollTop;

    const queryCol = document.querySelector('.source-vector-column');
    const dbCards = document.querySelectorAll('.db-card');
    const promptComposer = document.querySelector('.prompt-composer');

    if (!queryCol || dbCards.length === 0 || !promptComposer) return;

    const queryRect = queryCol.getBoundingClientRect();
    const queryX = queryRect.right - containerRect.left + scrollLeft;
    const queryY = queryRect.top + queryRect.height / 2 - containerRect.top + scrollTop;

    // 1. Calculate paths from Query Vector to Database Cards
    const activeTopK = $retrievedDocs;
    const scores = $searchScores;
    const hoveredId = $hoveredDocId;

    queryToDbPaths = Array.from(dbCards).map((cardEl) => {
      const id = cardEl.id;
      const cardRect = cardEl.getBoundingClientRect();
      const cardX = cardRect.left - containerRect.left + scrollLeft;
      const cardY = cardRect.top + cardRect.height / 2 - containerRect.top + scrollTop;

      // Curve control points
      const dx = cardX - queryX;
      const ctrlX1 = queryX + dx * 0.45;
      const ctrlY1 = queryY;
      const ctrlX2 = cardX - dx * 0.45;
      const ctrlY2 = cardY;

      const d = `M ${queryX} ${queryY} C ${ctrlX1} ${ctrlY1}, ${ctrlX2} ${ctrlY2}, ${cardX} ${cardY}`;

      const score = scores[id] || 0;
      const isRetrieved = activeTopK.some(doc => doc.id === id);
      const isHovered = hoveredId === id;
      const isAnyHovered = hoveredId !== null;

      // Premium Color mappings
      let color = 'rgba(156, 163, 175, 0.3)'; // Muted baseline gray
      let opacity = 0.35;
      let width = 1.25;

      if (isHovered) {
        color = 'var(--color-db)'; // Hovered gets main db accent
        opacity = 0.95;
        width = 3;
      } else if (isRetrieved) {
        color = 'var(--color-match)'; // Retrieved gets match green
        opacity = 0.65;
        width = 2;
      } else if (isAnyHovered) {
        opacity = 0.08; // Mute others heavily during focus
      }

      return {
        d,
        id,
        isActive: isRetrieved,
        isHovered,
        color,
        opacity,
        width,
        dashArray: isHovered ? 'none' : isRetrieved ? 'none' : '3, 4'
      };
    });

    // 2. Calculate paths from active Database Cards to Prompt Builder Chunks
    dbToPromptPaths = [];
    if (promptComposer) {
      const composerRect = promptComposer.getBoundingClientRect();
      activeTopK.forEach((doc) => {
        const cardEl = document.getElementById(doc.id);

        if (cardEl) {
          const cardRect = cardEl.getBoundingClientRect();

          const startX = cardRect.right - containerRect.left + scrollLeft;
          const startY = cardRect.top + cardRect.height / 2 - containerRect.top + scrollTop;

          const endX = composerRect.left - containerRect.left - 5 + scrollLeft;
          const endY = composerRect.top + composerRect.height / 2 - containerRect.top + scrollTop;

          const dx = endX - startX;
          const ctrlX1 = startX + dx * 0.45;
          const ctrlY1 = startY;
          const ctrlX2 = endX - dx * 0.45;
          const ctrlY2 = endY;

          const d = `M ${startX} ${startY} C ${ctrlX1} ${ctrlY1}, ${ctrlX2} ${ctrlY2}, ${endX} ${endY}`;
          
          const isHovered = hoveredId === doc.id;
          const isAnyHovered = hoveredId !== null;

          let opacity = 0.7;
          let width = 2;

          if (isHovered) {
            opacity = 1.0;
            width = 3.5;
          } else if (isAnyHovered) {
            opacity = 0.15;
          }

          dbToPromptPaths.push({
            d,
            id: `prompt-${doc.id}`,
            isActive: true,
            isHovered,
            color: 'var(--color-match)',
            opacity,
            width
          });
        }
      });
    }
  }

  // React to store changes that might move things or highlight paths
  $: {
    $hoveredDocId;
    $retrievedDocs;
    $coordinateUpdateTrigger;
    $isSearching;
    updatePaths();
  }

  onMount(() => {
    // Initial coordinate calculation
    setTimeout(updatePaths, 150);

    // Watch layout-shifting containers and the coordinator container
    resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(updatePaths);
    });

    const coordinator = svgElement?.parentElement;
    if (coordinator) {
      resizeObserver.observe(coordinator);
    }

    const watchpoints = document.querySelectorAll('.resize-watch');
    watchpoints.forEach(el => resizeObserver.observe(el));

    // Handle resize events (scroll events are scroll-invariant now!)
    window.addEventListener('resize', updatePaths);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  });
</script>

<!-- Absolutely positioned SVG canvas overlay -->
<svg bind:this={svgElement} class="overlay-svg">
  <defs>
    <!-- Pulse Gradient for searching effect -->
    <linearGradient id="search-pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="var(--color-query)" stop-opacity="1" />
      <stop offset="50%" stop-color="var(--color-db)" stop-opacity="1" />
      <stop offset="100%" stop-color="var(--color-match)" stop-opacity="1" />
    </linearGradient>

    <!-- Glow Filter for premium hover feedback -->
    <filter id="glow-query" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  {#if $isSearching}
    <!-- Staggered sweep indicator lines during searching -->
    {#each queryToDbPaths as path}
      <path
        d={path.d}
        class="overlay-path search-pulse"
        stroke="url(#search-pulse-gradient)"
        stroke-width="3"
        stroke-opacity="0.8"
      />
    {/each}
  {:else}
    <!-- Regular path drawings -->
    <!-- Query -> DB -->
    {#each queryToDbPaths as path (path.id)}
      <path
        d={path.d}
        class="overlay-path"
        stroke={path.color}
        stroke-width={path.width}
        stroke-opacity={path.opacity}
        stroke-dasharray={path.dashArray}
        filter={path.isHovered ? "url(#glow-query)" : "none"}
      />
    {/each}

    <!-- DB -> Prompt -->
    {#each dbToPromptPaths as path (path.id)}
      <path
        d={path.d}
        class="overlay-path prompt-flow-path"
        stroke={path.color}
        stroke-width={path.width}
        stroke-opacity={path.opacity}
        filter={path.isHovered ? "url(#glow-query)" : "none"}
      />
    {/each}
  {/if}
</svg>

<style>
  .overlay-svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: var(--z-canvas);
    overflow: visible;
  }

  .overlay-path {
    fill: none;
    transition: stroke-width 0.25s cubic-bezier(0.215, 0.61, 0.355, 1), 
                stroke-opacity 0.25s cubic-bezier(0.215, 0.61, 0.355, 1), 
                stroke 0.25s cubic-bezier(0.215, 0.61, 0.355, 1);
  }

  /* Sweep animation when searching */
  .search-pulse {
    stroke-dasharray: 15, 15;
    animation: flowPulse 1.8s linear infinite;
  }

  @keyframes flowPulse {
    to {
      stroke-dashoffset: -120;
    }
  }

  /* Flow animation from DB to prompt builder */
  .prompt-flow-path {
    stroke-dasharray: 6, 8;
    animation: flowForward 1.2s linear infinite;
  }

  @keyframes flowForward {
    to {
      stroke-dashoffset: -28;
    }
  }
</style>
