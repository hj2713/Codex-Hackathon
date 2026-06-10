<script lang="ts">
  import { onDestroy, tick } from 'svelte';
  import { gsap } from 'gsap';
  import AgenticArchitectureCanvas from './AgenticArchitectureCanvas.svelte';
  import {
    AGENT_SCENARIOS,
    activeAgentDecision,
    activeAgentPhase,
    agentCoordinateUpdateTrigger,
    agentIsRunning,
    agentIteration,
    agentQuery,
    agentKValue,
    agentRun,
    agentSkipAnimation,
    agentStepIndex,
    chooseScenario,
    expandedPreparation,
    expandedRail,
    getPhaseIndex,
    selectedScenario,
    selectedScenarioId,
    type AgentPhase
  } from '../../stores/agenticStore';

  const phaseOrder: { id: AgentPhase; short: string; title: string; description: string }[] = [
    { id: 'understand', short: 'Understand', title: 'Goal understanding', description: 'Extract intent, entities, constraints, freshness, and complexity.' },
    { id: 'plan', short: 'Route', title: 'Plan and route', description: 'Select the lowest-cost strategy that can answer reliably.' },
    { id: 'transform', short: 'Transform', title: 'Query transformation', description: 'Rewrite, expand, decompose, and create filters.' },
    { id: 'retrieve', short: 'Retrieve', title: 'Hybrid retrieval', description: 'Search dense, sparse, graph, structured, and tool sources.' },
    { id: 'rerank', short: 'Rerank', title: 'Evidence reranking', description: 'Balance relevance, authority, freshness, and diversity.' },
    { id: 'build-context', short: 'Context', title: 'Context building', description: 'Deduplicate, compress, order, and enforce a token budget.' },
    { id: 'generate', short: 'Draft', title: 'Draft generation', description: 'Create a source-linked response from the selected evidence.' },
    { id: 'verify', short: 'Verify', title: 'Evaluation and verification', description: 'Measure grounding, coverage, contradiction risk, and citations.' },
    { id: 'reflect', short: 'Reflect', title: 'Corrective reflection', description: 'Revise the strategy when evidence is stale, weak, or incomplete.' },
    { id: 'complete', short: 'Answer', title: 'Response to user', description: 'Return the answer, citations, confidence, and limitations.' }
  ];

  const rails = [
    { id: 'tools', title: 'Tools & actions', icon: '⌘', detail: 'Web search · Calculator · SQL · File reader · API', phases: ['plan', 'retrieve', 'reflect'] },
    { id: 'memory', title: 'Memory', icon: 'M', detail: 'Conversation · Working · Long-term · Agent notes', phases: ['understand', 'plan', 'complete'] },
    { id: 'guardrails', title: 'Guardrails', icon: 'G', detail: 'Input validation · Access policy · PII · Output moderation', phases: ['understand', 'retrieve', 'complete'] },
    { id: 'observability', title: 'Observability', icon: 'O', detail: 'Trace steps · Retrievals · Latency · Token and cost estimates', phases: phaseOrder.map((phase) => phase.id) },
    { id: 'human', title: 'Human review', icon: 'H', detail: 'Approve · Edit · Reject critical or low-confidence answers', phases: ['verify', 'complete'] },
    { id: 'improvement', title: 'Continuous improvement', icon: '↻', detail: 'Feedback · Re-indexing · Prompt updates · Offline evaluation', phases: ['complete'] }
  ];

  let runTimer: ReturnType<typeof setTimeout> | null = null;

  $: maxStep = $selectedScenario.decisions.length - 1;
  $: currentPhaseIndex = getPhaseIndex($activeAgentPhase);
  $: activeCandidates = ['retrieve', 'rerank', 'build-context', 'generate', 'verify', 'reflect', 'complete'].includes($activeAgentPhase);
  $: if ($activeAgentPhase === 'reflect') agentIteration.set(2);
  $: if ($activeAgentPhase === 'complete' && $selectedScenario.reflectionRequired) agentIteration.set(2);

  let lastQuery = $agentQuery;
  $: if ($agentQuery !== lastQuery) {
    lastQuery = $agentQuery;
    agentStepIndex.set(0);
    agentIteration.set(1);
    agentCoordinateUpdateTrigger.update((value) => value + 1);
  }

  function stepTo(index: number) {
    const next = Math.max(0, Math.min(index, maxStep));
    agentStepIndex.set(next);
    const decision = $selectedScenario.decisions[next];
    agentCoordinateUpdateTrigger.update((value) => value + 1);
    animateActiveNode();
  }

  function nextStep() {
    if ($agentStepIndex >= maxStep) return;
    stepTo($agentStepIndex + 1);
  }

  function previousStep() {
    if ($agentStepIndex <= 0) return;
    stepTo($agentStepIndex - 1);
    if ($agentStepIndex < $selectedScenario.decisions.findIndex((decision) => decision.phase === 'reflect')) {
      agentIteration.set(1);
    }
  }

  function replay() {
    stopRun();
    agentIteration.set(1);
    stepTo(0);
  }

  async function animateActiveNode() {
    await tick();
    if ($agentSkipAnimation || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const node = document.querySelector('.architecture-canvas .viz-node.active, .architecture-canvas .agent-loop-step.active');
    if (node) {
      gsap.fromTo(node, { scale: 0.985 }, { scale: 1, duration: 0.32, ease: 'power2.out', clearProps: 'transform' });
    }
  }

  function scheduleNext() {
    if (!$agentIsRunning) return;
    if ($agentStepIndex >= maxStep) {
      agentIsRunning.set(false);
      return;
    }
    runTimer = setTimeout(() => {
      nextStep();
      scheduleNext();
    }, $agentSkipAnimation ? 80 : 720);
  }

  function runAll() {
    if ($agentStepIndex >= maxStep) replay();
    agentIsRunning.set(true);
    scheduleNext();
  }

  function stopRun() {
    agentIsRunning.set(false);
    if (runTimer) clearTimeout(runTimer);
    runTimer = null;
    gsap.killTweensOf('.architecture-canvas .viz-node, .architecture-canvas .agent-loop-step');
  }

  function selectScenario(event: Event) {
    chooseScenario((event.currentTarget as HTMLSelectElement).value);
  }

  function selectCanvasPhase(event: CustomEvent<AgentPhase>) {
    const step = $selectedScenario.decisions.findIndex((decision) => decision.phase === event.detail);
    if (step >= 0 && !$agentIsRunning) stepTo(step);
  }

  onDestroy(stopRun);
</script>

<section class="agentic-intro">
  <div>
    <span class="eyebrow font-mono">ADAPTIVE, ITERATIVE, EVIDENCE-AWARE</span>
    <h2>Watch an agent decide how to retrieve</h2>
    <p>The agent routes each question, evaluates evidence, uses tools when needed, and corrects weak retrieval before answering.</p>
  </div>
  <div class="scenario-control">
    <label for="agent-scenario" class="font-mono">DEMO SCENARIO</label>
    <select id="agent-scenario" value={$selectedScenarioId} on:change={selectScenario} disabled={$agentIsRunning}>
      {#each AGENT_SCENARIOS as scenario}
        <option value={scenario.id}>{scenario.label}</option>
      {/each}
    </select>
    <span>{$selectedScenario.description}</span>
  </div>
</section>

<nav class="agent-progress" aria-label="Agentic RAG stages">
  {#each phaseOrder as phase, index}
    <button
      class:active={$activeAgentPhase === phase.id}
      class:complete={index < currentPhaseIndex}
      on:click={() => {
        const step = $selectedScenario.decisions.findIndex((decision) => decision.phase === phase.id);
        if (step >= 0) stepTo(step);
      }}
      disabled={$selectedScenario.decisions.findIndex((decision) => decision.phase === phase.id) < 0 || $agentIsRunning}
    >
      <span>{index + 1}</span>
      {phase.short}
    </button>
  {/each}
</nav>

<section class="preparation-lane premium-panel resize-watch" class:expanded={$expandedPreparation}>
  <button class="lane-heading" on:click={() => expandedPreparation.set(!$expandedPreparation)}>
    <span class="lane-icon">01</span>
    <span>
      <strong>Knowledge preparation lane</strong>
      <small>Offline: an ingestion agent selects chunking and index strategies before questions arrive.</small>
    </span>
    <span class="policy-pill">{$selectedScenario.chunkPolicy}</span>
    <span aria-hidden="true">{$expandedPreparation ? '−' : '+'}</span>
  </button>

  {#if $expandedPreparation}
    <div class="preparation-content">
      <div class="preparation-flow">
        {#each $selectedScenario.preparation as step, index}
          <article>
            <span class="prep-index font-mono">0{index + 1}</span>
            <strong>{step.title}</strong>
            <p>{step.summary}</p>
            <code>{step.output}</code>
          </article>
        {/each}
      </div>
      <div class="chunk-decision">
        <div>
          <span class="font-mono">AGENT DECISION</span>
          <strong>{$selectedScenario.chunkPolicy}</strong>
          <p>{$selectedScenario.chunkRationale}</p>
        </div>
        <div class="chunk-preview" aria-label="Example adaptive chunks">
          <span style="--chunk-width: 28%">Heading + clause</span>
          <span style="--chunk-width: 43%">Complete semantic section</span>
          <span style="--chunk-width: 24%">Metadata-linked table</span>
        </div>
      </div>
    </div>
  {/if}
</section>

<section class="agent-workbench">
  <div class="query-and-controls premium-panel">
    <div class="query-copy">
      <span class="font-mono">USER REQUEST</span>
      <textarea bind:value={$agentQuery} rows="2" disabled={$agentIsRunning} aria-label="Agentic RAG query"></textarea>
      <div class="query-meta">
        <span>Route: <strong>{$selectedScenario.route}</strong></span>
        <span>Iteration: <strong>{$agentIteration}/2</strong></span>
        <span class="topk-control">
          Top K:
          <input 
            type="range" 
            min="1" 
            max="5" 
            bind:value={$agentKValue} 
            disabled={$agentIsRunning} 
            class="topk-range" 
          />
          <strong>{$agentKValue}</strong>
        </span>
        <span>Local deterministic demo</span>
      </div>
    </div>
    <div class="run-controls">
      <button class="primary" on:click={$agentIsRunning ? stopRun : runAll}>{$agentIsRunning ? 'Pause' : 'Run'}</button>
      <button on:click={previousStep} disabled={$agentStepIndex === 0 || $agentIsRunning}>Back</button>
      <button on:click={nextStep} disabled={$agentStepIndex >= maxStep || $agentIsRunning}>Step</button>
      <button on:click={replay} disabled={$agentIsRunning}>Replay</button>
      <label class="skip-toggle">
        <input type="checkbox" bind:checked={$agentSkipAnimation} />
        Skip animation
      </label>
    </div>
  </div>

  <AgenticArchitectureCanvas on:selectphase={selectCanvasPhase} />

  <div class="evidence-grid">
    <section class="evidence-panel premium-panel">
      <div class="panel-heading">
        <div>
          <span class="font-mono">EVIDENCE WORKSPACE</span>
          <h3>Hybrid candidates and reranking</h3>
        </div>
        <span class="count-pill">{activeCandidates ? $selectedScenario.candidates.length : 0} candidates</span>
      </div>
      {#if activeCandidates}
        <div class="candidate-list">
          {#each $selectedScenario.candidates as candidate}
            <article class:selected={candidate.selected}>
              <div class="candidate-heading">
                <span class="source-type">{candidate.sourceType}</span>
                <strong>{candidate.title}</strong>
                <span class="score font-mono">{candidate.rerankScore.toFixed(2)}</span>
              </div>
              <p>{candidate.excerpt}</p>
              <div class="score-bars">
                <span style="--score: {candidate.denseScore}">Dense <b>{candidate.denseScore.toFixed(2)}</b></span>
                <span style="--score: {candidate.sparseScore}">Sparse <b>{candidate.sparseScore.toFixed(2)}</b></span>
                <span style="--score: {candidate.authorityScore}">Authority <b>{candidate.authorityScore.toFixed(2)}</b></span>
                <span style="--score: {candidate.freshnessScore}">Freshness <b>{candidate.freshnessScore.toFixed(2)}</b></span>
              </div>
            </article>
          {/each}
        </div>
      {:else}
        <div class="empty-state">
          <span>Evidence appears when the agent reaches retrieval.</span>
          <small>Step forward to see how multiple retrieval channels are fused.</small>
        </div>
      {/if}
    </section>

    <section class="decision-panel premium-panel">
      <div class="panel-heading">
        <div>
          <span class="font-mono">CURRENT DECISION</span>
          <h3>{$activeAgentDecision.action}</h3>
        </div>
        <span class="confidence-large">{Math.round($activeAgentDecision.confidence * 100)}%</span>
      </div>
      <p>{$activeAgentDecision.rationale}</p>

      {#if ['verify', 'reflect', 'complete'].includes($activeAgentPhase)}
        <div class="verification-grid">
          <div><span>Grounding</span><strong>{$selectedScenario.id === 'insufficient' ? '0.18' : '0.96'}</strong></div>
          <div><span>Coverage</span><strong>{$selectedScenario.reflectionRequired && $activeAgentPhase === 'verify' ? '0.42' : $selectedScenario.id === 'insufficient' ? '0.00' : '0.94'}</strong></div>
          <div><span>Citations</span><strong>{$selectedScenario.citations.length}</strong></div>
          <div><span>Risk</span><strong>{$selectedScenario.id === 'insufficient' ? 'High' : 'Low'}</strong></div>
        </div>
      {/if}

      {#if $activeAgentPhase === 'complete'}
        <div class="final-answer">
          <span class="font-mono">VERIFIED RESPONSE</span>
          <p>{$selectedScenario.answer}</p>
          <div class="citations">
            {#each $selectedScenario.citations as citation}<span>{citation}</span>{/each}
          </div>
          <small><strong>Limitation:</strong> {$selectedScenario.limitation}</small>
        </div>
      {:else}
        <div class="next-signal">
          <span class="font-mono">NEXT</span>
          <strong>{$selectedScenario.decisions[Math.min($agentStepIndex + 1, maxStep)].action}</strong>
        </div>
      {/if}
    </section>
  </div>
</section>

<section class="support-section">
  <div class="section-heading">
    <span class="font-mono">PRODUCTION SUPPORT SYSTEMS</span>
    <h2>Architecture around the agent loop</h2>
    <p>These systems are always present, but brighten when the current decision depends on them.</p>
  </div>
  <div class="support-rails">
    {#each rails as rail}
      {@const active = rail.phases.includes($activeAgentPhase)}
      <article class:active class:expanded={$expandedRail === rail.id}>
        <button on:click={() => expandedRail.set($expandedRail === rail.id ? null : rail.id)}>
          <span class="rail-icon">{rail.icon}</span>
          <span><strong>{rail.title}</strong><small>{active ? 'Active now' : 'Monitoring'}</small></span>
          <span aria-hidden="true">{$expandedRail === rail.id ? '−' : '+'}</span>
        </button>
        {#if $expandedRail === rail.id}
          <div class="rail-detail">
            <p>{rail.detail}</p>
            {#if rail.id === 'observability'}
              <div class="trace-list">
                {#each $agentRun.trace.slice(-4) as event}
                  <span><b>{event.label}</b><code>{event.durationMs} ms</code></span>
                {/each}
              </div>
            {:else if rail.id === 'human'}
              <div class="review-buttons"><button>Approve</button><button>Edit</button><button>Reject</button></div>
            {/if}
          </div>
        {/if}
      </article>
    {/each}
  </div>
</section>

<section class="agent-textbook premium-panel">
  <nav>
    <span class="font-mono">AGENTIC RAG FIELD GUIDE</span>
    <a href="#agent-why">Why agentic?</a>
    <a href="#agent-chunking">Adaptive chunking</a>
    <a href="#agent-retrieval">Retrieval decisions</a>
    <a href="#agent-verification">Correction and safety</a>
  </nav>
  <div>
    <section id="agent-why">
      <span class="section-tag font-mono">01. Mental model</span>
      <h2>Basic RAG is a pipeline. Agentic RAG is a controlled loop.</h2>
      <p>Instead of always retrieving a fixed number of chunks, an agent first estimates what the question requires. It can use a direct answer for low-risk requests, decompose complex questions, select specialized stores, call tools, and verify whether the gathered evidence actually supports the draft.</p>
    </section>
    <section id="agent-chunking">
      <span class="section-tag font-mono">02. Knowledge preparation</span>
      <h2>Chunking is a document decision, not a universal number</h2>
      <p>Prose, tables, policies, and source code have different boundaries. The ingestion agent preserves meaningful structures, attaches provenance and access metadata, then builds complementary dense, sparse, graph, and structured indexes.</p>
    </section>
    <section id="agent-retrieval">
      <span class="section-tag font-mono">03. Runtime routing</span>
      <h2>The retriever is selected from the query’s needs</h2>
      <p>Hybrid retrieval improves coverage, but more retrieval is not automatically better. The router balances answer quality, latency, freshness, and cost. Reranking then evaluates candidate evidence rather than trusting the first similarity score.</p>
    </section>
    <section id="agent-verification">
      <span class="section-tag font-mono">04. Corrective behavior</span>
      <h2>Verification can change the next action</h2>
      <p>A grounded system checks claim support, source authority, contradiction risk, coverage, and citation completeness. When those signals fail, it changes strategy. When evidence remains insufficient after the retry budget, it abstains clearly instead of inventing an answer.</p>
    </section>
  </div>
</section>

<style>
  .agentic-intro {
    max-width: 1600px;
    margin: 0 auto;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
  }

  .eyebrow {
    color: var(--color-agent);
    font-size: 0.66rem;
    font-weight: 800;
    letter-spacing: 0.12em;
  }

  h2 { letter-spacing: -0.035em; }
  .agentic-intro h2 { margin-top: 0.35rem; font-size: clamp(1.35rem, 2.4vw, 2rem); }
  .agentic-intro p, .section-heading p { margin-top: 0.35rem; color: var(--color-text-secondary); font-size: 0.9rem; }

  .scenario-control {
    width: min(380px, 100%);
    display: grid;
    gap: 0.35rem;
  }

  .scenario-control label { color: var(--color-agent); font-size: 0.64rem; font-weight: 800; }
  .scenario-control select {
    width: 100%;
    border: 1px solid var(--border-color);
    border-radius: 0.65rem;
    background: var(--bg-card);
    padding: 0.7rem 0.8rem;
    font: 700 0.85rem var(--font-sans);
    color: var(--color-text-primary);
  }
  .scenario-control span { color: var(--color-text-tertiary); font-size: 0.72rem; }

  .agent-progress {
    width: min(1320px, calc(100% - 4rem));
    margin: 0 auto 1rem;
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 0.35rem;
    padding: 0.5rem;
    border: 1px solid var(--border-color);
    border-radius: 0.85rem;
    background: var(--bg-card);
    box-shadow: var(--shadow-sm);
  }

  .agent-progress button {
    border: 0;
    background: transparent;
    color: var(--color-text-tertiary);
    border-radius: 0.55rem;
    padding: 0.55rem 0.2rem;
    font: 700 0.65rem var(--font-sans);
    cursor: pointer;
  }
  .agent-progress button span {
    display: block;
    margin: 0 auto 0.2rem;
    font: 700 0.58rem var(--font-mono);
  }
  .agent-progress button.active { background: var(--color-agent-light); color: var(--color-agent); }
  .agent-progress button.complete { color: var(--color-match); }
  .agent-progress button:disabled { opacity: 0.35; cursor: default; }

  .preparation-lane, .agent-workbench, .support-section, .agent-textbook {
    width: min(1480px, calc(100% - 4rem));
    margin: 0 auto 1rem;
  }
  .preparation-lane { padding: 0; overflow: hidden; border-color: rgba(217, 119, 6, 0.25); }
  .lane-heading {
    width: 100%;
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    align-items: center;
    gap: 0.8rem;
    border: 0;
    background: linear-gradient(90deg, rgba(245,158,11,0.08), transparent);
    padding: 1rem 1.2rem;
    text-align: left;
    color: var(--color-text-primary);
    cursor: pointer;
  }
  .lane-heading > span:nth-child(2) { display: grid; gap: 0.16rem; }
  .lane-heading small { color: var(--color-text-secondary); font-size: 0.72rem; font-weight: 500; }
  .lane-icon { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--color-tool-light); color: var(--color-tool); font: 800 0.72rem var(--font-mono); }
  .policy-pill, .count-pill { border-radius: 99px; padding: 0.3rem 0.6rem; background: var(--color-tool-light); color: var(--color-tool); font-size: 0.68rem; font-weight: 800; }
  .preparation-content { padding: 0 1.2rem 1.2rem; }
  .preparation-flow { display: grid; grid-template-columns: repeat(6, 1fr); gap: 0.6rem; }
  .preparation-flow article { position: relative; min-height: 142px; padding: 0.8rem; border: 1px solid var(--border-color); border-radius: 0.65rem; background: var(--bg-card); display: grid; align-content: start; gap: 0.4rem; }
  .preparation-flow article:not(:last-child)::after { content: '→'; position: absolute; right: -0.57rem; top: 50%; z-index: 2; color: var(--color-tool); font-weight: 800; }
  .prep-index { color: var(--color-tool); font-size: 0.62rem; font-weight: 800; }
  .preparation-flow strong { font-size: 0.76rem; }
  .preparation-flow p { color: var(--color-text-secondary); font-size: 0.68rem; line-height: 1.4; }
  .preparation-flow code { margin-top: auto; color: var(--color-tool); font-size: 0.6rem; }
  .chunk-decision { margin-top: 0.75rem; display: grid; grid-template-columns: 1fr 1.1fr; gap: 1rem; padding: 0.9rem; border-radius: 0.7rem; background: #fffbeb; border: 1px solid #fde68a; }
  .chunk-decision > div:first-child { display: grid; gap: 0.25rem; }
  .chunk-decision span { color: var(--color-tool); font-size: 0.6rem; font-weight: 800; }
  .chunk-decision strong { font-size: 0.82rem; }
  .chunk-decision p { font-size: 0.7rem; color: var(--color-text-secondary); }
  .chunk-preview { display: flex; align-items: stretch; gap: 0.35rem; }
  .chunk-preview span { flex-basis: var(--chunk-width); display: grid; place-items: center; padding: 0.6rem; border-radius: 0.5rem; background: white; border: 1px solid #fcd34d; color: #92400e; text-align: center; font-size: 0.61rem; }

  .agent-workbench { display: grid; gap: 0.8rem; }
  .query-and-controls { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 1rem; padding: 1rem; }
  .query-copy { display: grid; gap: 0.4rem; }
  .query-copy > span { color: var(--color-agent); font-size: 0.62rem; font-weight: 800; }
  textarea { width: 100%; resize: vertical; border: 1px solid var(--border-color); border-radius: 0.6rem; padding: 0.65rem; font: 600 0.86rem var(--font-sans); color: var(--color-text-primary); }
  .query-meta { display: flex; flex-wrap: wrap; gap: 0.5rem; color: var(--color-text-tertiary); font-size: 0.66rem; align-items: center; }
  .query-meta span { padding: 0.22rem 0.45rem; background: var(--bg-main); border-radius: 99px; }
  .topk-control { display: inline-flex; align-items: center; gap: 0.35rem; }
  .topk-range { -webkit-appearance: none; appearance: none; width: 50px; height: 4px; border-radius: 2px; background: var(--border-color); outline: none; cursor: pointer; }
  .topk-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 10px; height: 10px; border-radius: 50%; background: var(--color-agent); cursor: pointer; }
  .run-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 0.4rem; }
  .run-controls button, .review-buttons button {
    border: 1px solid var(--border-color); background: var(--bg-card); color: var(--color-text-secondary);
    border-radius: 0.5rem; padding: 0.55rem 0.75rem; font: 700 0.7rem var(--font-sans); cursor: pointer;
  }
  .run-controls button.primary { background: var(--color-agent); border-color: var(--color-agent); color: white; }
  .run-controls button:disabled { opacity: 0.45; cursor: default; }
  .skip-toggle { display: flex; align-items: center; gap: 0.25rem; color: var(--color-text-tertiary); font-size: 0.64rem; }


  .evidence-grid { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 0.8rem; }
  .evidence-panel, .decision-panel { padding: 1rem; }
  .panel-heading { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .panel-heading span:first-child { color: var(--color-retrieval); font-size: 0.6rem; font-weight: 800; }
  .panel-heading h3 { margin-top: 0.2rem; font-size: 0.92rem; }
  .count-pill { background: var(--color-retrieval-light); color: var(--color-retrieval); }
  .candidate-list { margin-top: 0.8rem; display: grid; gap: 0.55rem; }
  .candidate-list article { padding: 0.7rem; border: 1px solid var(--border-color); border-radius: 0.65rem; background: var(--bg-main); }
  .candidate-list article.selected { border-color: rgba(22,163,74,0.35); background: rgba(240,253,244,0.8); }
  .candidate-heading { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 0.5rem; }
  .source-type { padding: 0.2rem 0.38rem; border-radius: 0.35rem; background: var(--color-retrieval-light); color: var(--color-retrieval); font-size: 0.58rem; font-weight: 800; text-transform: uppercase; }
  .candidate-heading strong { font-size: 0.72rem; }
  .score { color: var(--color-retrieval); font-size: 0.68rem; font-weight: 800; }
  .candidate-list article > p { margin: 0.45rem 0; color: var(--color-text-secondary); font-size: 0.66rem; }
  .score-bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.35rem; }
  .score-bars span { position: relative; overflow: hidden; display: flex; justify-content: space-between; padding: 0.25rem; border-radius: 0.3rem; background: linear-gradient(90deg, rgba(13,148,136,0.12) calc(var(--score) * 100%), white calc(var(--score) * 100%)); color: var(--color-text-tertiary); font-size: 0.54rem; }
  .score-bars b { color: var(--color-text-secondary); }
  .empty-state { min-height: 220px; display: grid; place-content: center; text-align: center; color: var(--color-text-secondary); }
  .empty-state small { margin-top: 0.3rem; color: var(--color-text-tertiary); }
  .confidence-large { color: var(--color-agent); font: 800 1.15rem var(--font-mono); }
  .decision-panel > p { margin: 0.8rem 0; color: var(--color-text-secondary); font-size: 0.76rem; line-height: 1.55; }
  .verification-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.45rem; }
  .verification-grid div { padding: 0.6rem; background: var(--bg-main); border-radius: 0.5rem; display: grid; gap: 0.2rem; }
  .verification-grid span { color: var(--color-text-tertiary); font-size: 0.6rem; }
  .verification-grid strong { font: 800 0.82rem var(--font-mono); color: var(--color-verification); }
  .next-signal, .final-answer { margin-top: 0.8rem; padding: 0.75rem; border-radius: 0.65rem; background: var(--color-agent-light); display: grid; gap: 0.3rem; }
  .next-signal span, .final-answer > span { color: var(--color-agent); font-size: 0.56rem; font-weight: 800; }
  .next-signal strong { font-size: 0.72rem; }
  .final-answer { background: rgba(236,253,245,0.85); }
  .final-answer > span { color: var(--color-match); }
  .final-answer p { font-size: 0.75rem; line-height: 1.5; }
  .citations { display: flex; flex-wrap: wrap; gap: 0.3rem; }
  .citations span { padding: 0.23rem 0.4rem; border-radius: 0.35rem; background: white; color: var(--color-retrieval); font-size: 0.57rem; }
  .final-answer small { color: var(--color-text-secondary); font-size: 0.6rem; }

  .support-section { padding: 1.3rem 0; }
  .section-heading { margin-bottom: 0.8rem; }
  .section-heading > span { color: var(--color-memory); font-size: 0.62rem; font-weight: 800; }
  .section-heading h2 { margin-top: 0.25rem; font-size: 1.25rem; }
  .support-rails { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.65rem; }
  .support-rails article { border: 1px solid var(--border-color); border-radius: 0.7rem; background: rgba(255,255,255,0.7); opacity: 0.5; transition: 180ms ease; }
  .support-rails article.active { opacity: 1; border-color: rgba(124,58,237,0.35); box-shadow: var(--shadow-sm); }
  .support-rails article > button { width: 100%; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 0.6rem; border: 0; background: transparent; padding: 0.75rem; text-align: left; cursor: pointer; color: var(--color-text-primary); }
  .rail-icon { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 0.45rem; background: var(--color-memory-light); color: var(--color-memory); font: 800 0.7rem var(--font-mono); }
  .support-rails button > span:nth-child(2) { display: grid; gap: 0.1rem; }
  .support-rails strong { font-size: 0.73rem; }
  .support-rails small { color: var(--color-text-tertiary); font-size: 0.59rem; }
  .rail-detail { padding: 0 0.75rem 0.75rem 3.95rem; color: var(--color-text-secondary); font-size: 0.66rem; line-height: 1.45; }
  .trace-list { margin-top: 0.5rem; display: grid; gap: 0.25rem; }
  .trace-list span { display: flex; justify-content: space-between; }
  .trace-list code { color: var(--color-memory); }
  .review-buttons { margin-top: 0.5rem; display: flex; gap: 0.3rem; }

  .agent-textbook { display: grid; grid-template-columns: 220px 1fr; gap: 2.5rem; padding: 2rem; margin-top: 1rem; margin-bottom: 3rem; }
  .agent-textbook nav { display: flex; flex-direction: column; gap: 0.45rem; }
  .agent-textbook nav span { margin-bottom: 0.3rem; color: var(--color-agent); font-size: 0.62rem; font-weight: 800; }
  .agent-textbook nav a { color: var(--color-text-secondary); text-decoration: none; font-size: 0.72rem; padding: 0.45rem; border-radius: 0.4rem; }
  .agent-textbook nav a:hover { background: var(--color-agent-light); color: var(--color-agent); }
  .agent-textbook > div { display: grid; gap: 2rem; }
  .agent-textbook section { scroll-margin-top: 1rem; }
  .section-tag { color: var(--color-agent); font-size: 0.62rem; font-weight: 800; }
  .agent-textbook h2 { margin: 0.35rem 0 0.65rem; font-size: 1.25rem; }
  .agent-textbook p { color: var(--color-text-secondary); line-height: 1.7; font-size: 0.84rem; }

  @media (max-width: 1100px) {
    .preparation-flow { grid-template-columns: repeat(3, 1fr); }
    .preparation-flow article:nth-child(3)::after { display: none; }
    .evidence-grid { grid-template-columns: 1fr; }
    .support-rails { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 900px) {
    .agentic-intro { flex-direction: column; align-items: stretch; padding: 1.25rem; }
    .agent-progress { width: calc(100% - 2rem); grid-template-columns: repeat(5, 1fr); }
    .preparation-lane, .agent-workbench, .support-section, .agent-textbook { width: calc(100% - 2rem); }
    .query-and-controls { grid-template-columns: 1fr; }
    .run-controls { justify-content: flex-start; }
    .support-rails { grid-template-columns: 1fr; }
    .agent-textbook { grid-template-columns: 1fr; gap: 1.5rem; padding: 1.25rem; }
    .agent-textbook nav { display: grid; grid-template-columns: 1fr 1fr; }
  }

  @media (max-width: 650px) {
    .preparation-flow { grid-template-columns: 1fr; }
    .preparation-flow article::after { display: none; }
    .chunk-decision { grid-template-columns: 1fr; }
    .lane-heading { grid-template-columns: auto 1fr auto; }
    .policy-pill { display: none; }
    .score-bars { grid-template-columns: 1fr 1fr; }
    .agent-progress { grid-template-columns: repeat(2, 1fr); }
  }

  @media (prefers-reduced-motion: reduce) {
    * { scroll-behavior: auto !important; animation-duration: 0.01ms !important; }
  }
</style>
