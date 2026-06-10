<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { activeAgentPhase, agentCoordinateUpdateTrigger, getPhaseIndex } from '../../stores/agenticStore';

  interface PathData {
    id: string;
    d: string;
    active: boolean;
    complete: boolean;
  }

  let svgElement: SVGSVGElement;
  let paths: PathData[] = [];
  let resizeObserver: ResizeObserver;

  async function updatePaths() {
    await tick();
    if (!svgElement) return;

    const container = svgElement.parentElement;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-agent-node]'));
    const activeIndex = getPhaseIndex($activeAgentPhase);

    svgElement.setAttribute('width', container.scrollWidth.toString());
    svgElement.setAttribute('height', container.scrollHeight.toString());

    paths = nodes.slice(0, -1).map((node, index) => {
      const target = nodes[index + 1];
      const sourceRect = node.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const startX = sourceRect.right - containerRect.left + container.scrollLeft;
      const startY = sourceRect.top + sourceRect.height / 2 - containerRect.top + container.scrollTop;
      const endX = targetRect.left - containerRect.left + container.scrollLeft;
      const endY = targetRect.top + targetRect.height / 2 - containerRect.top + container.scrollTop;
      const distance = endX - startX;
      const bend = Math.max(24, Math.min(80, Math.abs(distance) * 0.45));
      const d = `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`;
      return {
        id: `${node.dataset.agentNode}-${target.dataset.agentNode}`,
        d,
        active: index === activeIndex - 1,
        complete: index < activeIndex - 1
      };
    });
  }

  $: {
    $activeAgentPhase;
    $agentCoordinateUpdateTrigger;
    updatePaths();
  }

  onMount(() => {
    setTimeout(updatePaths, 120);
    resizeObserver = new ResizeObserver(() => requestAnimationFrame(updatePaths));
    const container = svgElement.parentElement;
    if (container) {
      resizeObserver.observe(container);
      container.querySelectorAll('.resize-watch').forEach((element) => resizeObserver.observe(element));
    }
    window.addEventListener('resize', updatePaths);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  });
</script>

<svg bind:this={svgElement} class="agent-overlay" aria-hidden="true">
  <defs>
    <linearGradient id="agent-flow-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="var(--color-agent)" />
      <stop offset="100%" stop-color="var(--color-retrieval)" />
    </linearGradient>
    <filter id="agent-path-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
  {#each paths as path (path.id)}
    <path
      d={path.d}
      class:active={path.active}
      class:complete={path.complete}
      stroke={path.active ? 'url(#agent-flow-gradient)' : path.complete ? 'var(--color-agent)' : '#cbd5e1'}
      filter={path.active ? 'url(#agent-path-glow)' : 'none'}
    />
  {/each}
</svg>

<style>
  .agent-overlay {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
    z-index: 1;
  }

  path {
    fill: none;
    stroke-width: 1.5;
    stroke-dasharray: 4 7;
    opacity: 0.45;
    transition: stroke 200ms ease, opacity 200ms ease, stroke-width 200ms ease;
  }

  path.complete {
    opacity: 0.6;
    stroke-dasharray: none;
  }

  path.active {
    opacity: 1;
    stroke-width: 3;
    stroke-dasharray: 10 8;
    animation: activeFlow 850ms linear infinite;
  }

  @keyframes activeFlow {
    to { stroke-dashoffset: -36; }
  }

  @media (max-width: 900px) {
    .agent-overlay { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    path.active { animation: none; }
  }
</style>
