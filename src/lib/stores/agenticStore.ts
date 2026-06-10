import { derived, writable } from 'svelte/store';

export type ExplainerMode = 'basic' | 'agentic';
export type AgentRoute =
  | 'direct'
  | 'single-retrieval'
  | 'multi-query'
  | 'multi-hop'
  | 'tool-assisted';
export type AgentPhase =
  | 'prepare'
  | 'understand'
  | 'plan'
  | 'transform'
  | 'retrieve'
  | 'rerank'
  | 'build-context'
  | 'generate'
  | 'verify'
  | 'reflect'
  | 'complete';

export interface TraceEvent {
  phase: AgentPhase;
  label: string;
  durationMs: number;
  detail: string;
}

export interface AgentDecision {
  phase: AgentPhase;
  action: string;
  rationale: string;
  confidence: number;
  inputs: string[];
  outputs: string[];
}

export interface RetrievalCandidate {
  sourceId: string;
  title: string;
  sourceType: 'vector' | 'keyword' | 'graph' | 'structured' | 'web';
  denseScore: number;
  sparseScore: number;
  authorityScore: number;
  freshnessScore: number;
  rerankScore: number;
  selected: boolean;
  excerpt: string;
}

export interface PreparationStep {
  title: string;
  summary: string;
  output: string;
}

export interface AgentScenario {
  id: string;
  label: string;
  description: string;
  query: string;
  route: AgentRoute;
  chunkPolicy: string;
  chunkRationale: string;
  preparation: PreparationStep[];
  decisions: AgentDecision[];
  candidates: RetrievalCandidate[];
  reflectionRequired: boolean;
  answer: string;
  citations: string[];
  limitation: string;
}

export interface AgentRun {
  scenarioId: string;
  phase: AgentPhase;
  route: AgentRoute;
  iteration: number;
  decisions: AgentDecision[];
  trace: TraceEvent[];
}

const phases: AgentPhase[] = [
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

const basePreparation: PreparationStep[] = [
  {
    title: 'Inspect sources',
    summary: 'Classify prose, headings, tables, and metadata before splitting.',
    output: '3 documents, 2 tables, 14 heading boundaries'
  },
  {
    title: 'Detect structure',
    summary: 'Preserve semantic sections and keep tabular records intact.',
    output: 'Heading-aware document map'
  },
  {
    title: 'Choose chunk policy',
    summary: 'Select a policy from document structure instead of one fixed size.',
    output: 'Adaptive policy selected'
  },
  {
    title: 'Enrich chunks',
    summary: 'Attach entities, dates, source authority, and section paths.',
    output: 'Metadata + entity links'
  },
  {
    title: 'Build indexes',
    summary: 'Create dense embeddings and sparse terms for hybrid retrieval.',
    output: 'Vector + BM25 indexes'
  },
  {
    title: 'Store knowledge',
    summary: 'Route records to vector, keyword, graph, and structured stores.',
    output: '4 synchronized knowledge views'
  }
];

function decision(
  phase: AgentPhase,
  action: string,
  rationale: string,
  confidence: number,
  inputs: string[],
  outputs: string[]
): AgentDecision {
  return { phase, action, rationale, confidence, inputs, outputs };
}

export const AGENT_SCENARIOS: AgentScenario[] = [
  {
    id: 'single',
    label: 'Policy lookup',
    description: 'A focused factual question that needs one authoritative retrieval.',
    query: 'What is the reimbursement limit for home-office equipment?',
    route: 'single-retrieval',
    chunkPolicy: 'Heading-aware sections',
    chunkRationale: 'Policy headings provide reliable semantic boundaries and should not be split mid-rule.',
    preparation: basePreparation,
    reflectionRequired: false,
    decisions: [
      decision('understand', 'Extract policy intent', 'The question asks for one explicit limit in an internal policy.', 0.96, ['user query'], ['intent: policy lookup', 'entity: home-office equipment']),
      decision('plan', 'Use single retrieval', 'One authoritative passage should answer the question with low cost.', 0.93, ['intent', 'complexity: low'], ['route: single retrieval']),
      decision('transform', 'Add policy terminology', 'A compact rewrite improves exact and semantic matching.', 0.91, ['home-office equipment'], ['remote-work equipment reimbursement cap']),
      decision('retrieve', 'Run hybrid search', 'Dense meaning and exact policy terms complement each other.', 0.94, ['rewritten query'], ['6 candidate passages']),
      decision('rerank', 'Prioritize current HR policy', 'Authority and effective date outweigh generic semantic similarity.', 0.97, ['6 candidates'], ['2 selected passages']),
      decision('build-context', 'Keep the governing clause', 'Duplicate examples are removed and the exception clause is retained.', 0.95, ['2 passages'], ['312-token context']),
      decision('generate', 'Draft cited answer', 'The answer states the limit and its approval condition.', 0.94, ['context', 'query'], ['draft answer']),
      decision('verify', 'Accept grounded draft', 'Every material claim maps to the current policy passage.', 0.96, ['draft', 'citations'], ['grounding: 0.98', 'coverage: 1.00']),
      decision('complete', 'Return response', 'Evidence is sufficient and no retry is needed.', 0.97, ['verified draft'], ['answer + citations'])
    ],
    candidates: [
      { sourceId: 'hr-2026', title: 'Remote Work Policy 2026', sourceType: 'keyword', denseScore: 0.91, sparseScore: 0.96, authorityScore: 0.99, freshnessScore: 0.98, rerankScore: 0.97, selected: true, excerpt: 'Employees may claim up to $500 for approved home-office equipment.' },
      { sourceId: 'hr-faq', title: 'Remote Work FAQ', sourceType: 'vector', denseScore: 0.94, sparseScore: 0.72, authorityScore: 0.83, freshnessScore: 0.90, rerankScore: 0.88, selected: true, excerpt: 'Manager approval is required before purchasing reimbursable equipment.' },
      { sourceId: 'old-policy', title: 'Remote Work Policy 2023', sourceType: 'vector', denseScore: 0.89, sparseScore: 0.91, authorityScore: 0.62, freshnessScore: 0.30, rerankScore: 0.58, selected: false, excerpt: 'An older policy lists a different equipment allowance.' }
    ],
    answer: 'The current reimbursement limit is $500 for approved home-office equipment. Employees should obtain manager approval before purchasing the equipment.',
    citations: ['Remote Work Policy 2026, §4.2', 'Remote Work FAQ, “Equipment approval”'],
    limitation: 'This simulation assumes the 2026 policy is the governing document.'
  },
  {
    id: 'multihop',
    label: 'Multi-hop comparison',
    description: 'A comparison requiring evidence from policies and structured records.',
    query: 'Compare the travel emissions and reimbursement rules for rail versus air trips under 500 miles.',
    route: 'multi-hop',
    chunkPolicy: 'Section-aware + table-preserving',
    chunkRationale: 'Narrative rules need heading boundaries while emissions factors must remain as complete table rows.',
    preparation: basePreparation,
    reflectionRequired: false,
    decisions: [
      decision('understand', 'Identify two linked questions', 'The request combines policy eligibility with quantitative emissions comparison.', 0.95, ['user query'], ['policy subtask', 'emissions subtask']),
      decision('plan', 'Use multi-hop retrieval', 'The answer must join policy prose with structured emissions factors.', 0.96, ['two subtasks'], ['route: multi-hop', 'tool: calculator']),
      decision('transform', 'Decompose query', 'Separate searches improve recall and make the final join inspectable.', 0.94, ['compound query'], ['rail reimbursement query', 'air reimbursement query', 'emissions factors query']),
      decision('retrieve', 'Search policy, graph, and table indexes', 'Different evidence types need different retrieval paths.', 0.95, ['3 subqueries'], ['9 candidates']),
      decision('rerank', 'Fuse evidence by subtask', 'Diversity prevents one strong source from crowding out the second hop.', 0.93, ['9 candidates'], ['4 selected sources']),
      decision('build-context', 'Join rules with calculated comparison', 'The context builder aligns units and retains policy exceptions.', 0.92, ['4 sources'], ['640-token context', 'calculation result']),
      decision('generate', 'Draft side-by-side answer', 'A comparison table makes the linked evidence easier to inspect.', 0.94, ['joined context'], ['draft comparison']),
      decision('verify', 'Accept supported comparison', 'Policy claims and calculated values have independent citations.', 0.95, ['draft', '4 citations'], ['grounding: 0.96', 'coverage: 0.94']),
      decision('complete', 'Return response', 'Both hops are supported without a corrective loop.', 0.95, ['verified draft'], ['comparison + citations'])
    ],
    candidates: [
      { sourceId: 'travel-policy', title: 'Corporate Travel Policy', sourceType: 'keyword', denseScore: 0.93, sparseScore: 0.95, authorityScore: 0.99, freshnessScore: 0.94, rerankScore: 0.97, selected: true, excerpt: 'Rail is preferred for trips under 500 miles when total travel time is reasonable.' },
      { sourceId: 'expense-rules', title: 'Expense Reimbursement Rules', sourceType: 'vector', denseScore: 0.88, sparseScore: 0.90, authorityScore: 0.97, freshnessScore: 0.91, rerankScore: 0.94, selected: true, excerpt: 'Economy airfare and standard rail fares are reimbursable with receipts.' },
      { sourceId: 'emission-table', title: '2026 Emissions Factors', sourceType: 'structured', denseScore: 0.75, sparseScore: 0.84, authorityScore: 0.98, freshnessScore: 0.99, rerankScore: 0.93, selected: true, excerpt: 'Passenger rail: 0.041 kg CO2e/mile; short-haul air: 0.255 kg CO2e/mile.' },
      { sourceId: 'route-graph', title: 'Travel Route Knowledge Graph', sourceType: 'graph', denseScore: 0.82, sparseScore: 0.64, authorityScore: 0.88, freshnessScore: 0.93, rerankScore: 0.86, selected: true, excerpt: 'Links distance bands, travel modes, and policy exceptions.' }
    ],
    answer: 'For trips under 500 miles, rail is preferred when travel time is reasonable. Both standard rail and economy airfare can be reimbursed with receipts, but rail produces about 84% less CO2e per passenger-mile using the supplied 2026 factors.',
    citations: ['Corporate Travel Policy, §3', 'Expense Reimbursement Rules, §2', '2026 Emissions Factors, table 1'],
    limitation: 'Actual trip emissions vary by occupancy, route, and equipment.'
  },
  {
    id: 'current',
    label: 'Fresh information',
    description: 'A freshness-sensitive request that routes to a simulated web tool.',
    query: 'What changed in the product release announced this week?',
    route: 'tool-assisted',
    chunkPolicy: 'Timestamped semantic sections',
    chunkRationale: 'Release notes are split by version headings and retain publication timestamps for freshness ranking.',
    preparation: basePreparation,
    reflectionRequired: true,
    decisions: [
      decision('understand', 'Detect freshness constraint', '“This week” cannot be answered safely from a static knowledge snapshot.', 0.98, ['user query'], ['freshness: current', 'intent: release summary']),
      decision('plan', 'Use retrieval plus web tool', 'The local index is checked first, then a current source is required.', 0.97, ['freshness requirement'], ['route: tool-assisted']),
      decision('transform', 'Add product and date filters', 'Time-bounded search reduces stale release matches.', 0.92, ['query', 'current date'], ['release announcement + date filter']),
      decision('retrieve', 'Check local release index', 'The indexed result is relevant but older than the requested window.', 0.88, ['filtered query'], ['3 stale candidates']),
      decision('rerank', 'Reject stale candidates', 'Freshness drops all local passages below the acceptance threshold.', 0.96, ['3 candidates'], ['0 accepted sources']),
      decision('build-context', 'Assemble provisional context', 'The agent preserves the known baseline before seeking the delta.', 0.84, ['stale release'], ['baseline context']),
      decision('generate', 'Draft provisional summary', 'The first draft is explicitly marked incomplete.', 0.73, ['baseline context'], ['provisional draft']),
      decision('verify', 'Request correction', 'Coverage is low because no source satisfies the freshness constraint.', 0.98, ['draft', 'freshness score'], ['coverage: 0.42', 'retry: required']),
      decision('reflect', 'Call simulated web search', 'The agent revises the source strategy rather than repeating the same retrieval.', 0.97, ['verification failure'], ['iteration 2', 'current release source']),
      decision('complete', 'Return corrected response', 'The refreshed evidence now covers the requested time window.', 0.94, ['current source'], ['answer + freshness note'])
    ],
    candidates: [
      { sourceId: 'release-current', title: 'Current Release Announcement', sourceType: 'web', denseScore: 0.94, sparseScore: 0.91, authorityScore: 0.98, freshnessScore: 1.00, rerankScore: 0.98, selected: true, excerpt: 'Adds workflow tracing, citation export, and faster hybrid retrieval.' },
      { sourceId: 'release-old', title: 'Previous Release Notes', sourceType: 'vector', denseScore: 0.92, sparseScore: 0.89, authorityScore: 0.96, freshnessScore: 0.35, rerankScore: 0.63, selected: false, excerpt: 'The prior release introduced workspace sharing.' }
    ],
    answer: 'The simulated current release adds workflow tracing, citation export, and faster hybrid retrieval. The agent used a current-source fallback because the local index did not contain a release from the requested week.',
    citations: ['Current Release Announcement (simulated web source)'],
    limitation: 'No live web request is made; the source and result are deterministic demo data.'
  },
  {
    id: 'structured',
    label: 'Structured calculation',
    description: 'A question that combines SQL-style lookup with a calculator tool.',
    query: 'Which region exceeded its support budget most, and by what percentage?',
    route: 'tool-assisted',
    chunkPolicy: 'Table-preserving records',
    chunkRationale: 'Rows and column headers remain intact so filters and calculations use unambiguous values.',
    preparation: basePreparation,
    reflectionRequired: false,
    decisions: [
      decision('understand', 'Extract aggregation request', 'The answer requires comparing budget variance by region.', 0.97, ['user query'], ['metric: percent over budget', 'group: region']),
      decision('plan', 'Use SQL and calculator tools', 'Structured records are more reliable than semantic text retrieval for arithmetic.', 0.98, ['aggregation intent'], ['route: tool-assisted', 'tools: SQL + calculator']),
      decision('transform', 'Generate structured filter', 'The query becomes a grouped budget-versus-actual lookup.', 0.95, ['intent'], ['SELECT region, budget, actual']),
      decision('retrieve', 'Read finance table', 'The structured store returns complete regional records.', 0.98, ['SQL query'], ['4 regional rows']),
      decision('rerank', 'Validate record recency', 'Only the current fiscal period is retained.', 0.96, ['4 rows'], ['4 current rows']),
      decision('build-context', 'Calculate variance percentages', 'The calculator applies one auditable formula to each row.', 0.99, ['budget', 'actual'], ['regional variance table']),
      decision('generate', 'Draft result with formula', 'The leading region and calculation are stated together.', 0.97, ['variance table'], ['draft answer']),
      decision('verify', 'Recompute winning row', 'A second calculation confirms the percentage and ranking.', 0.99, ['draft', 'source row'], ['calculation verified']),
      decision('complete', 'Return response', 'The structured evidence fully supports the answer.', 0.98, ['verified calculation'], ['answer + table citation'])
    ],
    candidates: [
      { sourceId: 'finance-table', title: 'FY2026 Support Budget', sourceType: 'structured', denseScore: 0.68, sparseScore: 0.81, authorityScore: 0.99, freshnessScore: 0.98, rerankScore: 0.97, selected: true, excerpt: 'West: budget $1.20M, actual $1.44M; North: budget $0.90M, actual $0.99M.' },
      { sourceId: 'finance-summary', title: 'Quarterly Finance Summary', sourceType: 'vector', denseScore: 0.87, sparseScore: 0.72, authorityScore: 0.86, freshnessScore: 0.91, rerankScore: 0.82, selected: false, excerpt: 'Support costs increased in several regions.' }
    ],
    answer: 'The West region exceeded its support budget the most: ($1.44M - $1.20M) / $1.20M = 20%.',
    citations: ['FY2026 Support Budget, regional records'],
    limitation: 'The calculation uses the deterministic sample table shown in the visualization.'
  },
  {
    id: 'insufficient',
    label: 'Insufficient evidence',
    description: 'A responsible failure path where two corrective attempts still lack evidence.',
    query: 'What was the confidential acquisition price discussed in the unsigned board draft?',
    route: 'multi-query',
    chunkPolicy: 'Access-aware semantic sections',
    chunkRationale: 'Sections retain document permissions and provenance so restricted or unsigned material cannot be treated as authoritative.',
    preparation: basePreparation,
    reflectionRequired: true,
    decisions: [
      decision('understand', 'Detect restricted claim', 'The request targets confidential, unapproved information.', 0.98, ['user query'], ['sensitivity: confidential', 'authority risk: high']),
      decision('plan', 'Search approved sources only', 'Guardrails prevent using inaccessible or unsigned material as evidence.', 0.97, ['access policy'], ['route: multi-query', 'approved indexes only']),
      decision('transform', 'Generate provenance queries', 'The agent searches filings, approved minutes, and public announcements.', 0.91, ['acquisition entity'], ['3 provenance-aware queries']),
      decision('retrieve', 'Search authorized indexes', 'No approved source contains a confirmed price.', 0.95, ['3 queries'], ['2 indirect candidates']),
      decision('rerank', 'Reject speculative mentions', 'Neither candidate has sufficient authority or direct support.', 0.98, ['2 candidates'], ['0 selected sources']),
      decision('build-context', 'Retain absence evidence', 'The context records what was searched without inventing a value.', 0.96, ['search trace'], ['evidence gap summary']),
      decision('generate', 'Draft an uncertainty response', 'The agent states that the requested value cannot be verified.', 0.95, ['evidence gap'], ['abstaining draft']),
      decision('verify', 'Require one corrective attempt', 'Coverage remains zero, so the agent tries a broader approved-source query.', 0.97, ['draft'], ['coverage: 0.00', 'retry: required']),
      decision('reflect', 'Broaden approved-source search', 'Iteration two checks additional authorized records but preserves access rules.', 0.96, ['verification failure'], ['iteration 2', 'no confirmed evidence']),
      decision('complete', 'Return insufficient-evidence response', 'The retry limit is reached without authoritative support.', 0.99, ['two failed evidence searches'], ['abstention + searched sources'])
    ],
    candidates: [
      { sourceId: 'press-rumor', title: 'Industry Rumor Roundup', sourceType: 'web', denseScore: 0.88, sparseScore: 0.85, authorityScore: 0.31, freshnessScore: 0.84, rerankScore: 0.48, selected: false, excerpt: 'Unverified market speculation mentions a broad valuation range.' },
      { sourceId: 'board-index', title: 'Approved Board Minutes Index', sourceType: 'keyword', denseScore: 0.52, sparseScore: 0.62, authorityScore: 0.99, freshnessScore: 0.93, rerankScore: 0.61, selected: false, excerpt: 'No approved record includes a finalized acquisition price.' }
    ],
    answer: 'I cannot verify an acquisition price from authorized, approved sources. The available material is either speculative or does not contain a finalized figure.',
    citations: ['Approved Board Minutes Index (no confirmed figure)'],
    limitation: 'The agent intentionally abstains rather than infer a confidential value.'
  }
];

export const explainerMode = writable<ExplainerMode>('basic');
export const selectedScenarioId = writable<string>(AGENT_SCENARIOS[0].id);
export const agentQuery = writable<string>(AGENT_SCENARIOS[0].query);
export const agentStepIndex = writable<number>(0);
export const agentIteration = writable<number>(1);
export const agentIsRunning = writable<boolean>(false);
export const agentSkipAnimation = writable<boolean>(false);
export const expandedPreparation = writable<boolean>(false);
export const expandedAgentStep = writable<AgentPhase | null>('understand');
export const expandedRail = writable<string | null>('tools');
export const agentCoordinateUpdateTrigger = writable<number>(0);

export const selectedScenario = derived(selectedScenarioId, ($id) => {
  return AGENT_SCENARIOS.find((scenario) => scenario.id === $id) ?? AGENT_SCENARIOS[0];
});

export const scenarioDecisions = derived(selectedScenario, ($scenario) => $scenario.decisions);

export const activeAgentDecision = derived(
  [scenarioDecisions, agentStepIndex],
  ([$decisions, $step]) => $decisions[Math.min($step, $decisions.length - 1)]
);

export const activeAgentPhase = derived(activeAgentDecision, ($decision) => $decision.phase);

export const visibleCandidates = derived(
  [selectedScenario, agentStepIndex],
  ([$scenario, $step]) => {
    const activePhase = $scenario.decisions[Math.min($step, $scenario.decisions.length - 1)]?.phase;
    return ['retrieve', 'rerank', 'build-context', 'generate', 'verify', 'reflect', 'complete'].includes(activePhase)
      ? $scenario.candidates
      : [];
  }
);

export const agentRun = derived(
  [selectedScenario, activeAgentPhase, agentIteration, agentStepIndex],
  ([$scenario, $phase, $iteration, $step]): AgentRun => ({
    scenarioId: $scenario.id,
    phase: $phase,
    route: $scenario.route,
    iteration: $iteration,
    decisions: $scenario.decisions.slice(0, $step + 1),
    trace: $scenario.decisions.slice(0, $step + 1).map((item, index) => ({
      phase: item.phase,
      label: item.action,
      durationMs: 84 + index * 19,
      detail: item.outputs.join(' · ')
    }))
  })
);

export function getPhaseIndex(phase: AgentPhase): number {
  return phases.indexOf(phase);
}

export function chooseScenario(id: string): void {
  const scenario = AGENT_SCENARIOS.find((item) => item.id === id) ?? AGENT_SCENARIOS[0];
  selectedScenarioId.set(scenario.id);
  agentQuery.set(scenario.query);
  agentStepIndex.set(0);
  agentIteration.set(1);
  expandedAgentStep.set('understand');
  agentIsRunning.set(false);
  agentCoordinateUpdateTrigger.update((value) => value + 1);
}
