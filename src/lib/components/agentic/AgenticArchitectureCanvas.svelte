<script lang="ts">
  import { createEventDispatcher, onMount, tick } from 'svelte';
  import { gsap } from 'gsap';
  import {
    activeAgentPhase,
    agentCoordinateUpdateTrigger,
    agentIteration,
    agentQuery,
    selectedScenario,
    type AgentPhase
  } from '../../stores/agenticStore';

  interface FlowDefinition {
    id: string;
    source: string;
    target: string;
    phases: AgentPhase[];
    kind: 'main' | 'branch' | 'feedback' | 'support';
  }

  interface FlowPath extends FlowDefinition {
    d: string;
    active: boolean;
    complete: boolean;
  }

  const dispatch = createEventDispatcher<{ selectphase: AgentPhase }>();

  const phaseRank: AgentPhase[] = [
    'understand',
    'plan',
    'transform',
    'retrieve',
    'rerank',
    'build-context',
    'generate',
    'verify',
    'reflect',
    'complete'
  ];

  const flowDefinitions: FlowDefinition[] = [
    { id: 'query-understand', source: 'user', target: 'understand', phases: ['understand'], kind: 'main' },
    { id: 'understand-plan', source: 'understand', target: 'plan', phases: ['plan'], kind: 'main' },
    { id: 'plan-transform', source: 'plan', target: 'transform', phases: ['transform'], kind: 'main' },
    { id: 'transform-dense', source: 'transform', target: 'dense', phases: ['retrieve'], kind: 'branch' },
    { id: 'transform-keyword', source: 'transform', target: 'keyword', phases: ['retrieve'], kind: 'branch' },
    { id: 'transform-graph', source: 'transform', target: 'graph', phases: ['retrieve'], kind: 'branch' },
    { id: 'transform-structured', source: 'transform', target: 'structured', phases: ['retrieve'], kind: 'branch' },
    { id: 'dense-rerank', source: 'dense', target: 'rerank', phases: ['rerank'], kind: 'branch' },
    { id: 'keyword-rerank', source: 'keyword', target: 'rerank', phases: ['rerank'], kind: 'branch' },
    { id: 'graph-rerank', source: 'graph', target: 'rerank', phases: ['rerank'], kind: 'branch' },
    { id: 'structured-rerank', source: 'structured', target: 'rerank', phases: ['rerank'], kind: 'branch' },
    { id: 'rerank-context', source: 'rerank', target: 'context', phases: ['build-context'], kind: 'main' },
    { id: 'context-generate', source: 'context', target: 'generate', phases: ['generate'], kind: 'main' },
    { id: 'generate-verify', source: 'generate', target: 'verify', phases: ['verify'], kind: 'main' },
    { id: 'verify-response', source: 'verify', target: 'response', phases: ['complete'], kind: 'main' },
    { id: 'verify-reflect', source: 'verify', target: 'reflect', phases: ['reflect'], kind: 'feedback' },
    { id: 'reflect-plan', source: 'reflect', target: 'plan', phases: ['reflect'], kind: 'feedback' },
    { id: 'plan-tools', source: 'plan', target: 'tools', phases: ['plan', 'retrieve', 'reflect'], kind: 'support' },
    { id: 'tools-transform', source: 'tools', target: 'transform', phases: ['retrieve', 'reflect'], kind: 'support' },
    { id: 'memory-understand', source: 'memory', target: 'understand', phases: ['understand', 'plan'], kind: 'support' },
    { id: 'verify-memory', source: 'verify', target: 'memory', phases: ['complete'], kind: 'support' }
  ];

  let canvasElement: HTMLElement;
  let svgElement: SVGSVGElement;
  let resizeObserver: ResizeObserver;
  let flowPaths: FlowPath[] = [];
  let hoveredRow: number | null = null;
  let hoveredColumn: number | null = null;
  let selectedRow: number | null = null;
  let selectedColumn: number | null = null;
  let selectedHead = 0;

  $: currentRank = phaseRank.indexOf($activeAgentPhase);
  $: focusedRow = hoveredRow ?? selectedRow;
  $: focusedColumn = hoveredColumn ?? selectedColumn;
  $: queryVariants = getQueryVariants();
  $: sourceLabels = $selectedScenario.candidates.map((candidate) => candidate.title).slice(0, 4);
  $: while (sourceLabels.length < 4) sourceLabels = [...sourceLabels, ['Knowledge Graph', 'Policy Index', 'Structured Records', 'Current Source'][sourceLabels.length]];
  $: scoreMatrix = queryVariants.map((_, rowIndex) =>
    sourceLabels.map((_, columnIndex) => {
      const candidate = $selectedScenario.candidates[columnIndex];
      if (!candidate) return Math.max(0.12, 0.65 - rowIndex * 0.12 - columnIndex * 0.08);
      const base = selectedHead === 0
        ? (candidate.denseScore + candidate.sparseScore) / 2
        : selectedHead === 1
          ? candidate.authorityScore
          : candidate.freshnessScore;
      return Math.max(0.08, Math.min(0.99, base - rowIndex * 0.055 + ((rowIndex + columnIndex) % 2) * 0.04));
    })
  );

  function getQueryVariants(): string[] {
    const queryLower = $agentQuery.toLowerCase();
    if (/compare|versus|vs|both|rail|air/i.test(queryLower)) {
      return ['rail policy', 'air policy', 'emissions factors'];
    }
    if (/budget|percent|region|exceed|finance/i.test(queryLower)) {
      return ['budget lookup', 'regional grouping', 'variance formula'];
    }
    if (/latest|recent|release|current|this week/i.test(queryLower)) {
      return ['release query', 'date-filtered query', 'web fallback'];
    }
    if (/confidential|draft|acquisition|board/i.test(queryLower)) {
      return ['approved records', 'public filings', 'provenance check'];
    }
    return ['original query', 'semantic expansion', 'metadata filter'];
  }

  function selectPhase(phase: AgentPhase) {
    dispatch('selectphase', phase);
  }

  function isNodeActive(phases: AgentPhase[]): boolean {
    return phases.includes($activeAgentPhase);
  }

  function isNodeComplete(phase: AgentPhase): boolean {
    return phaseRank.indexOf(phase) < currentRank;
  }

  function nodeCenter(id: string) {
    const node = canvasElement.querySelector<HTMLElement>(`[data-viz-node="${id}"]`);
    if (!node) return null;
    const canvasRect = canvasElement.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    return {
      left: rect.left - canvasRect.left + canvasElement.scrollLeft,
      right: rect.right - canvasRect.left + canvasElement.scrollLeft,
      top: rect.top - canvasRect.top + canvasElement.scrollTop,
      bottom: rect.bottom - canvasRect.top + canvasElement.scrollTop,
      x: rect.left + rect.width / 2 - canvasRect.left + canvasElement.scrollLeft,
      y: rect.top + rect.height / 2 - canvasRect.top + canvasElement.scrollTop
    };
  }

  function buildPath(sourceId: string, targetId: string, kind: FlowDefinition['kind']): string {
    const source = nodeCenter(sourceId);
    const target = nodeCenter(targetId);
    if (!source || !target) return '';

    if (kind === 'feedback') {
      const startX = source.left;
      const startY = source.y;
      const endX = target.left;
      const endY = target.y;
      const loopY = Math.max(source.bottom, target.bottom) + 68;
      return `M ${startX} ${startY} C ${startX - 54} ${startY}, ${startX - 54} ${loopY}, ${startX} ${loopY} L ${endX - 30} ${loopY} C ${endX + 20} ${loopY}, ${endX - 45} ${endY}, ${endX} ${endY}`;
    }

    const horizontal = Math.abs(target.x - source.x) >= Math.abs(target.y - source.y);
    if (horizontal) {
      const startX = target.x >= source.x ? source.right : source.left;
      const endX = target.x >= source.x ? target.left : target.right;
      const bend = Math.max(35, Math.abs(endX - startX) * 0.45);
      return `M ${startX} ${source.y} C ${startX + (target.x >= source.x ? bend : -bend)} ${source.y}, ${endX + (target.x >= source.x ? -bend : bend)} ${target.y}, ${endX} ${target.y}`;
    }

    const startY = target.y >= source.y ? source.bottom : source.top;
    const endY = target.y >= source.y ? target.top : target.bottom;
    const bend = Math.max(30, Math.abs(endY - startY) * 0.45);
    return `M ${source.x} ${startY} C ${source.x} ${startY + (target.y >= source.y ? bend : -bend)}, ${target.x} ${endY + (target.y >= source.y ? -bend : bend)}, ${target.x} ${endY}`;
  }

  async function updatePaths() {
    await tick();
    if (!canvasElement || !svgElement) return;
    svgElement.setAttribute('width', canvasElement.scrollWidth.toString());
    svgElement.setAttribute('height', canvasElement.scrollHeight.toString());
    flowPaths = flowDefinitions.map((flow) => ({
      ...flow,
      d: buildPath(flow.source, flow.target, flow.kind),
      active: flow.phases.includes($activeAgentPhase),
      complete: phaseRank.indexOf(flow.phases[0]) < currentRank
    }));
  }

  async function animatePhase() {
    await tick();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const activeNodes = canvasElement?.querySelectorAll('.viz-node.active, .agent-loop-step.active');
    const activeCells = canvasElement?.querySelectorAll('.retrieval-matrix .matrix-cell.active');
    if (activeNodes?.length) {
      gsap.fromTo(activeNodes, { scale: 0.94, opacity: 0.58 }, {
        scale: 1,
        opacity: 1,
        duration: 0.42,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform'
      });
    }
    if (activeCells?.length) {
      gsap.fromTo(activeCells, { scale: 0.35, opacity: 0 }, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        stagger: { grid: 'auto', from: 'start', amount: 0.32 },
        ease: 'back.out(1.5)'
      });
    }
  }

  async function focusActiveRegion() {
    await tick();
    const targetByPhase: Record<AgentPhase, string> = {
      prepare: 'user',
      understand: 'understand',
      plan: 'plan',
      transform: 'transform',
      retrieve: 'dense',
      rerank: 'rerank',
      'build-context': 'context',
      generate: 'generate',
      verify: 'verify',
      reflect: 'reflect',
      complete: 'response'
    };
    const target = canvasElement?.querySelector<HTMLElement>(`[data-viz-node="${targetByPhase[$activeAgentPhase]}"]`);
    const scroller = canvasElement?.parentElement;
    if (!target || !scroller) return;
    const desiredLeft = target.offsetLeft - scroller.clientWidth / 2 + target.offsetWidth / 2;
    scroller.scrollTo({
      left: Math.max(0, desiredLeft),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }

  $: {
    $activeAgentPhase;
    $agentCoordinateUpdateTrigger;
    updatePaths();
    animatePhase();
    focusActiveRegion();
  }

  onMount(() => {
    setTimeout(updatePaths, 120);
    resizeObserver = new ResizeObserver(() => requestAnimationFrame(updatePaths));
    resizeObserver.observe(canvasElement);
    canvasElement.querySelectorAll('.resize-watch').forEach((element) => resizeObserver.observe(element));
    window.addEventListener('resize', updatePaths);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  });
</script>

<section class="architecture-frame">
  <div class="canvas-header">
    <div>
      <span class="font-mono">LIVE ARCHITECTURE CANVAS</span>
      <h3>Agentic retrieval and verification loop</h3>
      <p>Click any stage to inspect it. Animated packets show the route selected for this scenario.</p>
    </div>
    <div class="canvas-legend">
      <span><i class="solid"></i> Active execution</span>
      <span><i class="dashed"></i> Available route</span>
      <span><i class="feedback"></i> Corrective loop</span>
    </div>
  </div>

  <div class="architecture-scroll">
    <div bind:this={canvasElement} class="architecture-canvas resize-watch">
      <svg bind:this={svgElement} class="flow-overlay" aria-hidden="true">
        <defs>
          <linearGradient id="active-stream" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#4f46e5" />
            <stop offset="45%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#0d9488" />
          </linearGradient>
          <linearGradient id="feedback-stream" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ef4444" />
            <stop offset="100%" stop-color="#f59e0b" />
          </linearGradient>
          <filter id="packet-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <marker id="arrow-muted" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="#cbd5e1" />
          </marker>
        </defs>

        {#each flowPaths as flow (flow.id)}
          <path
            id={`flow-${flow.id}`}
            d={flow.d}
            class="flow-line"
            class:active={flow.active}
            class:complete={flow.complete}
            class:feedback={flow.kind === 'feedback'}
            class:support={flow.kind === 'support'}
            stroke={flow.active ? (flow.kind === 'feedback' ? 'url(#feedback-stream)' : 'url(#active-stream)') : '#cbd5e1'}
            marker-end={!flow.active ? 'url(#arrow-muted)' : undefined}
          />
          {#if flow.active && flow.d}
            <circle class="data-packet" r={flow.kind === 'branch' ? 4 : 5} filter="url(#packet-glow)">
              <animateMotion dur={flow.kind === 'branch' ? '0.9s' : '1.15s'} repeatCount="indefinite" path={flow.d} />
            </circle>
            {#if flow.kind === 'branch' || flow.kind === 'feedback'}
              <circle class="data-packet secondary" r="3.2">
                <animateMotion begin="0.36s" dur={flow.kind === 'feedback' ? '1.4s' : '0.9s'} repeatCount="indefinite" path={flow.d} />
              </circle>
            {/if}
          {/if}
        {/each}
      </svg>

      <button
        class="viz-node user-node"
        class:active={$activeAgentPhase === 'understand'}
        data-viz-node="user"
        on:click={() => selectPhase('understand')}
      >
        <span class="node-kicker font-mono">USER</span>
        <strong>Complex request</strong>
        <p>{$agentQuery}</p>
        <div class="token-strip">
          {#each $agentQuery.split(/\s+/).slice(0, 7) as token}<i>{token.slice(0, 7)}</i>{/each}
        </div>
      </button>

      <button
        class="viz-node understanding-node"
        class:active={$activeAgentPhase === 'understand'}
        class:complete={isNodeComplete('understand')}
        data-viz-node="understand"
        on:click={() => selectPhase('understand')}
      >
        <span class="node-kicker font-mono">GOAL MODEL</span>
        <strong>Query understanding</strong>
        <div class="feature-stack">
          <span>Intent <b>{$selectedScenario.id === 'structured' ? 'analysis' : 'knowledge'}</b></span>
          <span>Complexity <b>{$selectedScenario.route === 'single-retrieval' ? 'low' : 'high'}</b></span>
          <span>Freshness <b>{$selectedScenario.id === 'current' ? 'required' : 'stable'}</b></span>
        </div>
      </button>

      <div
        class="viz-node agent-core"
        class:active={isNodeActive(['plan', 'reflect'])}
        data-viz-node="plan"
      >
        <div class="core-heading">
          <span class="node-kicker font-mono">ORCHESTRATOR</span>
          <strong>Agent controller</strong>
          <span class="iteration-pill">loop {$agentIteration}/2</span>
        </div>
        <div class="agent-loop">
          <button class="agent-loop-step plan" class:active={$activeAgentPhase === 'plan'} on:click={() => selectPhase('plan')}>
            <span>01</span><strong>Plan</strong><small>choose route</small>
          </button>
          <button class="agent-loop-step act" class:active={isNodeActive(['transform', 'retrieve'])} on:click={() => selectPhase('transform')}>
            <span>02</span><strong>Act</strong><small>retrieve / use tool</small>
          </button>
          <button class="agent-loop-step observe" class:active={isNodeActive(['rerank', 'build-context'])} on:click={() => selectPhase('rerank')}>
            <span>03</span><strong>Observe</strong><small>inspect evidence</small>
          </button>
          <button class="agent-loop-step reflect" class:active={$activeAgentPhase === 'reflect'} on:click={() => selectPhase('reflect')}>
            <span>04</span><strong>Reflect</strong><small>adjust strategy</small>
          </button>
          <svg class="loop-arrows" viewBox="0 0 240 160" aria-hidden="true">
            <path d="M 105 24 C 175 12 217 52 211 92" />
            <path d="M 207 100 C 191 146 134 153 95 137" />
            <path d="M 85 135 C 30 129 16 77 38 48" />
            <path d="M 45 40 C 62 20 82 18 105 24" />
          </svg>
        </div>
        <div class="route-decision">
          <span class="font-mono">SELECTED ROUTE</span>
          <strong>{$selectedScenario.route}</strong>
        </div>
      </div>

      <button
        class="viz-node transform-node"
        class:active={$activeAgentPhase === 'transform'}
        class:complete={isNodeComplete('transform')}
        data-viz-node="transform"
        on:click={() => selectPhase('transform')}
      >
        <span class="node-kicker font-mono">QUERY ROUTER</span>
        <strong>Rewrite & decompose</strong>
        <div class="query-fan">
          {#each queryVariants as variant, index}
            <span class:highlighted={focusedRow === index}><i>{index + 1}</i>{variant}</span>
          {/each}
        </div>
      </button>

      <div class="retrieval-layer">
        <div class="layer-heading">
          <span class="font-mono">RETRIEVAL & KNOWLEDGE LAYER</span>
          <strong>Parallel evidence channels</strong>
        </div>
        <button class="source-node dense" class:active={$activeAgentPhase === 'retrieve'} data-viz-node="dense" on:click={() => selectPhase('retrieve')}>
          <span class="source-icon">V</span><strong>Dense vectors</strong><small>semantic similarity</small>
          <div class="mini-vector">{#each Array(12) as _, i}<i style="opacity: {0.2 + ((i * 7) % 8) / 10}"></i>{/each}</div>
        </button>
        <button class="source-node keyword" class:active={$activeAgentPhase === 'retrieve'} data-viz-node="keyword" on:click={() => selectPhase('retrieve')}>
          <span class="source-icon">K</span><strong>Keyword index</strong><small>BM25 exact terms</small>
          <div class="term-bars">{#each [82, 61, 45, 28] as width}<i style="--term-width:{width}%"></i>{/each}</div>
        </button>
        <button class="source-node graph" class:active={$activeAgentPhase === 'retrieve'} data-viz-node="graph" on:click={() => selectPhase('retrieve')}>
          <span class="source-icon">G</span><strong>Knowledge graph</strong><small>entities & relations</small>
          <svg viewBox="0 0 90 34" aria-hidden="true"><path d="M12 17 L35 7 L58 17 L78 8 M35 7 L42 28 L58 17" /><circle cx="12" cy="17" r="4" /><circle cx="35" cy="7" r="4" /><circle cx="42" cy="28" r="4" /><circle cx="58" cy="17" r="4" /><circle cx="78" cy="8" r="4" /></svg>
        </button>
        <button class="source-node structured" class:active={$activeAgentPhase === 'retrieve'} data-viz-node="structured" on:click={() => selectPhase('retrieve')}>
          <span class="source-icon">S</span><strong>Structured DB</strong><small>tables & records</small>
          <div class="table-grid">{#each Array(12) as _}<i></i>{/each}</div>
        </button>
      </div>

      <div
        class="viz-node rerank-node"
        class:active={$activeAgentPhase === 'rerank'}
        class:complete={isNodeComplete('rerank')}
        data-viz-node="rerank"
      >
        <div class="matrix-heading">
          <button class="matrix-title" on:click={() => selectPhase('rerank')}>
            <span class="node-kicker font-mono">CROSS-ENCODER</span>
            <strong>Retrieval score matrix</strong>
          </button>
          <div class="head-selector">
            <button on:click={() => selectedHead = (selectedHead + 2) % 3} aria-label="Previous scoring view">‹</button>
            <span>{['Relevance', 'Authority', 'Freshness'][selectedHead]}</span>
            <button on:click={() => selectedHead = (selectedHead + 1) % 3} aria-label="Next scoring view">›</button>
          </div>
        </div>
        <div class="matrix-layout">
          <div class="matrix-corner"></div>
          {#each sourceLabels as source, column}
            <span class="column-label" class:highlighted={focusedColumn === column}>{source.split(' ').slice(0, 2).join(' ')}</span>
          {/each}
          {#each scoreMatrix as row, rowIndex}
            <span class="row-label" class:highlighted={focusedRow === rowIndex}>{queryVariants[rowIndex]}</span>
            {#each row as score, columnIndex}
              <button
                class="matrix-cell"
                class:active={$activeAgentPhase === 'rerank'}
                class:selected={focusedRow === rowIndex && focusedColumn === columnIndex}
                class:dimmed={focusedRow !== null && (focusedRow !== rowIndex || focusedColumn !== columnIndex)}
                style="--cell-score:{score}"
                aria-label="{queryVariants[rowIndex]} to {sourceLabels[columnIndex]} score {score.toFixed(2)}"
                on:mouseenter={() => { hoveredRow = rowIndex; hoveredColumn = columnIndex; }}
                on:mouseleave={() => { hoveredRow = null; hoveredColumn = null; }}
                on:focus={() => { hoveredRow = rowIndex; hoveredColumn = columnIndex; }}
                on:blur={() => { hoveredRow = null; hoveredColumn = null; }}
                on:click={() => {
                  const isSelected = selectedRow === rowIndex && selectedColumn === columnIndex;
                  selectedRow = isSelected ? null : rowIndex;
                  selectedColumn = isSelected ? null : columnIndex;
                }}
              >
                {score.toFixed(2)}
              </button>
            {/each}
          {/each}
        </div>
        <div class="matrix-readout">
          {#if focusedRow !== null && focusedColumn !== null}
            <span><b>{queryVariants[focusedRow]}</b> → <b>{sourceLabels[focusedColumn]}</b></span>
            <strong>{scoreMatrix[focusedRow][focusedColumn].toFixed(3)}</strong>
          {:else}
            <span>Hover a cell to inspect the query-source relationship.</span>
          {/if}
        </div>
      </div>

      <button
        class="viz-node context-node"
        class:active={$activeAgentPhase === 'build-context'}
        class:complete={isNodeComplete('build-context')}
        data-viz-node="context"
        on:click={() => selectPhase('build-context')}
      >
        <span class="node-kicker font-mono">CONTEXT BUILDER</span>
        <strong>Compress & assemble</strong>
        <div class="context-stack">
          {#each $selectedScenario.candidates.slice(0, 3) as candidate, index}
            <span class:selected={candidate.selected} style="--stack-shift:{index * 5}px">
              <i>{index + 1}</i>{candidate.title.slice(0, 24)}
            </span>
          {/each}
        </div>
        <small>Token budget: 640 / 1200</small>
      </button>

      <button
        class="viz-node generation-node"
        class:active={$activeAgentPhase === 'generate'}
        class:complete={isNodeComplete('generate')}
        data-viz-node="generate"
        on:click={() => selectPhase('generate')}
      >
        <span class="node-kicker font-mono">GENERATOR</span>
        <strong>Grounded draft</strong>
        <div class="typing-lines">
          <i></i><i></i><i></i><i></i>
        </div>
        <span class="citation-chip">[1]</span><span class="citation-chip">[2]</span>
      </button>

      <button
        class="viz-node verify-node"
        class:active={$activeAgentPhase === 'verify'}
        class:complete={isNodeComplete('verify')}
        data-viz-node="verify"
        on:click={() => selectPhase('verify')}
      >
        <span class="node-kicker font-mono">EVALUATOR</span>
        <strong>Verify every claim</strong>
        <div class="verification-rings">
          <span style="--ring-score:{ $selectedScenario.id === 'insufficient' ? 18 : 96 }"><b>G</b><i>grounding</i></span>
          <span style="--ring-score:{ $selectedScenario.reflectionRequired ? 42 : 94 }"><b>C</b><i>coverage</i></span>
          <span style="--ring-score:{ $selectedScenario.id === 'insufficient' ? 34 : 91 }"><b>S</b><i>sources</i></span>
        </div>
      </button>

      <button
        class="viz-node reflect-node"
        class:active={$activeAgentPhase === 'reflect'}
        data-viz-node="reflect"
        on:click={() => selectPhase('reflect')}
      >
        <span class="node-kicker font-mono">CORRECTIVE LOOP</span>
        <strong>Reflect & retry</strong>
        <svg viewBox="0 0 70 36" aria-hidden="true"><path d="M55 12 A22 14 0 1 0 56 25" /><path d="M53 5 L57 13 L48 12" /></svg>
        <small>{$selectedScenario.reflectionRequired ? 'Change source strategy' : 'No retry required'}</small>
      </button>

      <button
        class="viz-node response-node"
        class:active={$activeAgentPhase === 'complete'}
        data-viz-node="response"
        on:click={() => selectPhase('complete')}
      >
        <span class="node-kicker font-mono">RESPONSE</span>
        <strong>Answer with evidence</strong>
        <p>{$selectedScenario.answer.slice(0, 150)}{$selectedScenario.answer.length > 150 ? '…' : ''}</p>
        <div class="answer-footer"><span>{$selectedScenario.citations.length} citations</span><b>{$selectedScenario.id === 'insufficient' ? 'Abstain' : 'High confidence'}</b></div>
      </button>

      <button
        class="viz-node tools-node"
        class:active={isNodeActive(['retrieve', 'reflect']) && $selectedScenario.route === 'tool-assisted'}
        data-viz-node="tools"
        on:click={() => selectPhase($selectedScenario.reflectionRequired ? 'reflect' : 'retrieve')}
      >
        <span class="node-kicker font-mono">TOOLS</span>
        <strong>Action deck</strong>
        <div class="tool-deck">
          {#each ['WEB', 'SQL', 'CALC', 'FILE', 'API'] as tool, index}
            <span class:active={$selectedScenario.route === 'tool-assisted' && (index === 0 || ($selectedScenario.id === 'structured' && [1,2].includes(index)))}>{tool}</span>
          {/each}
        </div>
      </button>

      <button
        class="viz-node memory-node"
        class:active={isNodeActive(['understand', 'plan', 'complete'])}
        data-viz-node="memory"
        on:click={() => selectPhase('understand')}
      >
        <span class="node-kicker font-mono">MEMORY</span>
        <strong>Working state</strong>
        <div class="memory-stack"><span>conversation</span><span>task state</span><span>agent notes</span></div>
      </button>
    </div>
  </div>
</section>

<style>
  .architecture-frame {
    width: 100%;
    border: 1px solid var(--border-color);
    border-radius: 1rem;
    background: white;
    box-shadow: var(--shadow-md);
    overflow: hidden;
  }

  .canvas-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    padding: 1rem 1.2rem;
    border-bottom: 1px solid var(--border-color);
    background: rgba(248,250,252,0.85);
  }
  .canvas-header > div:first-child > span { color: var(--color-agent); font-size: 0.6rem; font-weight: 800; }
  .canvas-header h3 { margin-top: 0.2rem; font-size: 1rem; }
  .canvas-header p { margin-top: 0.15rem; color: var(--color-text-tertiary); font-size: 0.68rem; }
  .canvas-legend { display: flex; flex-wrap: wrap; gap: 0.8rem; color: var(--color-text-tertiary); font-size: 0.61rem; }
  .canvas-legend span { display: flex; align-items: center; gap: 0.3rem; }
  .canvas-legend i { display: block; width: 22px; height: 2px; background: var(--color-agent); }
  .canvas-legend i.dashed { background: repeating-linear-gradient(90deg,#94a3b8 0 4px,transparent 4px 7px); }
  .canvas-legend i.feedback { background: #ef4444; }

  .architecture-scroll { overflow: auto; background:
    linear-gradient(rgba(255,255,255,0.86), rgba(255,255,255,0.86)),
    radial-gradient(circle at 50% 40%, rgba(79,70,229,0.1), transparent 35%),
    linear-gradient(#e2e8f0 1px, transparent 1px),
    linear-gradient(90deg, #e2e8f0 1px, transparent 1px);
    background-size: auto, auto, 24px 24px, 24px 24px;
  }

  .architecture-canvas {
    position: relative;
    min-width: 1420px;
    min-height: 1120px;
    padding: 34px;
    display: grid;
    grid-template-columns: 210px 250px 330px 300px 220px;
    grid-template-rows: 140px 190px 235px 170px 170px;
    gap: 30px 36px;
    grid-template-areas:
      "user understand core transform retrieval"
      "memory understand core transform retrieval"
      "tools tools core rerank rerank"
      "reflect reflect context context context"
      ". . generate verify response";
    align-items: stretch;
  }

  .flow-overlay { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: visible; }
  .flow-line { fill: none; stroke-width: 1.3; stroke-dasharray: 4 7; opacity: 0.35; transition: opacity 180ms ease, stroke-width 180ms ease; }
  .flow-line.complete { stroke-dasharray: none; opacity: 0.55; }
  .flow-line.support { opacity: 0.22; }
  .flow-line.feedback { stroke-dasharray: 7 6; }
  .flow-line.active { opacity: 1; stroke-width: 3.2; stroke-dasharray: 12 8; animation: streamDash 900ms linear infinite; }
  .data-packet { fill: #38bdf8; }
  .data-packet.secondary { fill: #4f46e5; opacity: 0.8; }
  .flow-line.feedback + .data-packet { fill: #f59e0b; }

  @keyframes streamDash { to { stroke-dashoffset: -40; } }

  .viz-node, .retrieval-layer {
    position: relative;
    z-index: 3;
    border: 1px solid var(--border-color);
    border-radius: 0.75rem;
    background: rgba(255,255,255,0.96);
    box-shadow: var(--shadow-sm);
    color: var(--color-text-primary);
    text-align: left;
    transition: opacity 160ms ease, border-color 160ms ease, box-shadow 160ms ease, filter 160ms ease;
  }
  button.viz-node { padding: 0.85rem; cursor: pointer; }
  .viz-node:hover { border-color: #94a3b8; box-shadow: var(--shadow-md); }
  .viz-node.active, .retrieval-layer:has(.source-node.active) {
    border-color: var(--color-agent);
    box-shadow: 0 0 0 3px var(--color-agent-light), var(--shadow-md);
  }
  .viz-node.complete { border-color: rgba(34,197,94,0.34); }
  .node-kicker { display: block; color: var(--color-agent); font-size: 0.56rem; font-weight: 800; letter-spacing: 0.08em; }
  .viz-node > strong { display: block; margin-top: 0.28rem; font-size: 0.8rem; }
  .viz-node > p { margin-top: 0.4rem; color: var(--color-text-secondary); font-size: 0.64rem; line-height: 1.4; }

  .user-node { grid-area: user; border-left: 3px solid var(--color-query); }
  .token-strip { display: flex; gap: 3px; margin-top: 0.55rem; overflow: hidden; }
  .token-strip i { padding: 0.15rem 0.25rem; background: var(--color-query-light); color: var(--color-query); border-radius: 0.25rem; font: normal 0.5rem var(--font-mono); }

  .understanding-node { grid-area: understand; }
  .feature-stack { margin-top: 0.55rem; display: grid; gap: 0.28rem; }
  .feature-stack span { display: flex; justify-content: space-between; padding: 0.28rem 0.35rem; border-radius: 0.35rem; background: var(--bg-main); color: var(--color-text-tertiary); font-size: 0.56rem; }
  .feature-stack b { color: var(--color-agent); }

  .agent-core { grid-area: core; padding: 1rem; border-color: rgba(79,70,229,0.25); background: linear-gradient(145deg,rgba(238,242,255,0.96),rgba(255,255,255,0.98)); }
  .core-heading { display: flex; align-items: center; gap: 0.5rem; }
  .core-heading strong { font-size: 0.9rem; }
  .core-heading .node-kicker { margin-right: auto; }
  .iteration-pill { padding: 0.2rem 0.4rem; border-radius: 99px; background: white; color: var(--color-agent); font: 700 0.55rem var(--font-mono); border: 1px solid rgba(79,70,229,0.18); }
  .agent-loop { position: relative; height: 330px; margin-top: 0.8rem; }
  .agent-loop-step { position: absolute; z-index: 2; width: 92px; min-height: 70px; border: 1px solid #c7d2fe; border-radius: 0.65rem; background: white; color: var(--color-text-primary); display: grid; place-items: center; padding: 0.45rem; cursor: pointer; box-shadow: var(--shadow-sm); }
  .agent-loop-step span { color: var(--color-agent); font: 800 0.52rem var(--font-mono); }
  .agent-loop-step strong { font-size: 0.72rem; }
  .agent-loop-step small { color: var(--color-text-tertiary); font-size: 0.52rem; }
  .agent-loop-step.active { background: var(--color-agent); color: white; box-shadow: 0 0 22px rgba(79,70,229,0.25); }
  .agent-loop-step.active span, .agent-loop-step.active small { color: rgba(255,255,255,0.82); }
  .agent-loop-step.plan { left: 50%; top: 0; transform: translateX(-50%); }
  .agent-loop-step.act { right: 0; top: 115px; }
  .agent-loop-step.observe { left: 50%; bottom: 0; transform: translateX(-50%); }
  .agent-loop-step.reflect { left: 0; top: 115px; }
  .loop-arrows { position: absolute; inset: 30px 20px 25px; width: calc(100% - 40px); height: calc(100% - 55px); z-index: 1; overflow: visible; }
  .loop-arrows path { fill: none; stroke: #a5b4fc; stroke-width: 2; stroke-dasharray: 5 5; marker-end: url(#arrow-muted); animation: streamDash 1.4s linear infinite; }
  .route-decision { margin-top: 0.7rem; padding: 0.6rem; border-radius: 0.55rem; background: white; border: 1px solid #e0e7ff; display: flex; justify-content: space-between; align-items: center; }
  .route-decision span { color: var(--color-text-tertiary); font-size: 0.52rem; }
  .route-decision strong { color: var(--color-agent); font-size: 0.68rem; }

  .transform-node { grid-area: transform; align-self: center; min-height: 230px; }
  .query-fan { margin-top: 0.7rem; display: grid; gap: 0.45rem; }
  .query-fan span { display: flex; align-items: center; gap: 0.4rem; padding: 0.42rem; border: 1px solid var(--border-color); border-radius: 0.45rem; background: var(--bg-main); color: var(--color-text-secondary); font-size: 0.6rem; transition: 150ms ease; }
  .query-fan span.highlighted { color: var(--color-agent); border-color: var(--color-agent); background: var(--color-agent-light); }
  .query-fan i { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: white; color: var(--color-agent); font: normal 0.52rem var(--font-mono); }

  .retrieval-layer { grid-area: retrieval; padding: 0.8rem; border-color: rgba(13,148,136,0.24); background: linear-gradient(180deg,rgba(240,253,250,0.95),white); display: grid; grid-template-columns: 1fr 1fr; gap: 0.55rem; align-content: start; }
  .layer-heading { grid-column: 1 / -1; display: grid; gap: 0.18rem; margin-bottom: 0.2rem; }
  .layer-heading span { color: var(--color-retrieval); font-size: 0.54rem; font-weight: 800; }
  .layer-heading strong { font-size: 0.76rem; }
  .source-node { border: 1px solid #ccfbf1; border-radius: 0.55rem; background: white; min-height: 142px; padding: 0.55rem; display: flex; flex-direction: column; align-items: flex-start; color: var(--color-text-primary); text-align: left; cursor: pointer; transition: 150ms ease; }
  .source-node.active { border-color: var(--color-retrieval); box-shadow: 0 0 0 2px var(--color-retrieval-light); }
  .source-icon { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 0.4rem; background: var(--color-retrieval-light); color: var(--color-retrieval); font: 800 0.58rem var(--font-mono); }
  .source-node strong { margin-top: 0.4rem; font-size: 0.63rem; }
  .source-node small { color: var(--color-text-tertiary); font-size: 0.52rem; }
  .mini-vector { margin-top: auto; display: grid; grid-template-columns: repeat(6,1fr); gap: 2px; width: 100%; }
  .mini-vector i { height: 8px; border-radius: 2px; background: var(--color-retrieval); }
  .term-bars { margin-top: auto; width: 100%; display: grid; gap: 3px; }
  .term-bars i { display: block; width: var(--term-width); height: 4px; border-radius: 99px; background: var(--color-retrieval); }
  .source-node svg { margin-top: auto; width: 100%; }
  .source-node svg path { fill: none; stroke: var(--color-retrieval); stroke-width: 1.5; }
  .source-node svg circle { fill: white; stroke: var(--color-retrieval); stroke-width: 1.5; }
  .table-grid { margin-top: auto; width: 100%; display: grid; grid-template-columns: repeat(4,1fr); gap: 2px; }
  .table-grid i { height: 9px; border: 1px solid #99f6e4; background: #f0fdfa; }

  .rerank-node { grid-area: rerank; padding: 0.85rem; }
  .matrix-heading { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .matrix-title { border: 0; background: transparent; text-align: left; cursor: pointer; }
  .matrix-title strong { display: block; margin-top: 0.2rem; color: var(--color-text-primary); font-size: 0.78rem; }
  .head-selector { display: flex; align-items: center; gap: 0.35rem; padding: 0.25rem; border: 1px solid var(--border-color); border-radius: 0.45rem; }
  .head-selector button { border: 0; background: var(--bg-main); width: 22px; height: 22px; border-radius: 0.3rem; cursor: pointer; }
  .head-selector span { min-width: 60px; text-align: center; color: var(--color-text-secondary); font-size: 0.55rem; }
  .matrix-layout { margin-top: 0.7rem; display: grid; grid-template-columns: 84px repeat(4,1fr); gap: 3px; align-items: center; }
  .column-label, .row-label { overflow: hidden; color: var(--color-text-tertiary); font-size: 0.48rem; line-height: 1.1; transition: 150ms ease; }
  .column-label { text-align: center; }
  .row-label { padding-right: 0.3rem; }
  .column-label.highlighted, .row-label.highlighted { color: var(--color-agent); font-weight: 800; }
  .matrix-cell { aspect-ratio: 1.45; min-height: 35px; border: 1px solid rgba(255,255,255,0.6); border-radius: 0.28rem; background: color-mix(in srgb, var(--color-agent) calc(var(--cell-score) * 100%), #f1f5f9); color: color-mix(in srgb, white calc(var(--cell-score) * 115%), #334155); font: 700 0.52rem var(--font-mono); cursor: crosshair; transition: 150ms ease; }
  .matrix-cell.selected { transform: scale(1.12); z-index: 2; outline: 2px solid white; box-shadow: 0 0 0 3px var(--color-agent); }
  .matrix-cell.dimmed { opacity: 0.16; }
  .matrix-readout { margin-top: 0.55rem; min-height: 30px; display: flex; justify-content: space-between; align-items: center; padding: 0.4rem 0.55rem; border-radius: 0.4rem; background: var(--bg-main); color: var(--color-text-tertiary); font-size: 0.54rem; }
  .matrix-readout strong { color: var(--color-agent); font: 800 0.72rem var(--font-mono); }

  .context-node { grid-area: context; z-index: 4; }
  .context-stack { margin-top: 0.6rem; display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; }
  .context-stack span { padding: 0.55rem; border-radius: 0.4rem; background: white; border: 1px solid var(--border-color); box-shadow: var(--shadow-sm); color: var(--color-text-secondary); font-size: 0.56rem; white-space: nowrap; overflow: hidden; }
  .context-stack span.selected { border-left: 3px solid var(--color-match); }
  .context-stack i { margin-right: 0.35rem; color: var(--color-match); font: normal 0.5rem var(--font-mono); }
  .context-node > small { color: var(--color-text-tertiary); font-size: 0.52rem; }

  .generation-node { grid-area: generate; border-top: 3px solid var(--color-agent); }
  .typing-lines { margin: 0.7rem 0 0.5rem; display: grid; gap: 0.35rem; }
  .typing-lines i { display: block; height: 5px; border-radius: 99px; background: linear-gradient(90deg,#c7d2fe 0 78%,#eef2ff 78%); animation: typePulse 1.1s ease-in-out infinite alternate; }
  .typing-lines i:nth-child(2) { width: 88%; animation-delay: .12s; }
  .typing-lines i:nth-child(3) { width: 95%; animation-delay: .24s; }
  .typing-lines i:nth-child(4) { width: 68%; animation-delay: .36s; }
  .citation-chip { display: inline-block; margin-right: 0.25rem; padding: 0.18rem 0.3rem; border-radius: 0.3rem; background: var(--color-retrieval-light); color: var(--color-retrieval); font: 700 0.5rem var(--font-mono); }
  @keyframes typePulse { to { opacity: 0.45; } }

  .verify-node { grid-area: verify; }
  .verification-rings { margin-top: 0.7rem; display: flex; justify-content: space-between; }
  .verification-rings span { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: conic-gradient(var(--color-verification) calc(var(--ring-score) * 1%), #e2e8f0 0); position: relative; }
  .verification-rings span::after { content:''; position:absolute; inset:5px; border-radius:50%; background:white; }
  .verification-rings b, .verification-rings i { position: relative; z-index: 1; }
  .verification-rings b { color: var(--color-verification); font: 800 0.65rem var(--font-mono); }
  .verification-rings i { font: normal 0.43rem var(--font-sans); color: var(--color-text-tertiary); }

  .reflect-node { grid-area: reflect; border-color: rgba(239,68,68,0.25); }
  .reflect-node svg { width: 66px; margin: 0.55rem auto 0; display: block; }
  .reflect-node svg path { fill:none; stroke:#ef4444; stroke-width:2; }
  .reflect-node small { display:block; text-align:center; color:var(--color-text-tertiary); font-size:0.52rem; }
  .reflect-node.active { border-color:#ef4444; box-shadow:0 0 0 3px rgba(239,68,68,0.09),var(--shadow-md); }

  .response-node { grid-area: response; border-top: 3px solid var(--color-match); }
  .response-node p { max-height: 72px; overflow: hidden; }
  .answer-footer { margin-top: 0.55rem; display: flex; justify-content: space-between; align-items: center; }
  .answer-footer span { color: var(--color-retrieval); font-size: 0.52rem; }
  .answer-footer b { color: var(--color-match); font-size: 0.52rem; }

  .tools-node { grid-area: tools; }
  .tool-deck { margin-top: 0.65rem; display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .tool-deck span { padding: 0.28rem 0.35rem; border: 1px solid var(--border-color); border-radius: 0.35rem; color: var(--color-text-tertiary); font: 700 0.48rem var(--font-mono); }
  .tool-deck span.active { background: var(--color-tool); border-color: var(--color-tool); color: white; animation: toolPulse 900ms ease-in-out infinite alternate; }
  @keyframes toolPulse { to { box-shadow: 0 0 14px rgba(217,119,6,0.35); } }

  .memory-node { grid-area: memory; }
  .memory-stack { margin-top: 0.6rem; display: grid; gap: 0.25rem; }
  .memory-stack span { padding: 0.28rem 0.4rem; border-radius: 0.35rem; background: var(--color-memory-light); color: var(--color-memory); font-size: 0.52rem; transform: translateX(calc(var(--memory-index, 0) * 4px)); }

  @media (max-width: 900px) {
    .canvas-header { align-items: flex-start; flex-direction: column; gap: 0.7rem; }
    .architecture-canvas { min-width: 1180px; transform-origin: top left; }
  }

  @media (prefers-reduced-motion: reduce) {
    .flow-line.active, .loop-arrows path, .typing-lines i, .tool-deck span.active { animation: none; }
  }
</style>
