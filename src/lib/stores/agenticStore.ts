import { derived, writable } from 'svelte/store';
import { generateEmbedding, DB_CORPUS } from './store';

export type ExplainerMode = 'basic' | 'agentic' | 'ingestion';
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

// Global Writable Stores
export const explainerMode = writable<ExplainerMode>('basic');
export const selectedScenarioId = writable<string>('single');
export const agentQuery = writable<string>('What is the reimbursement limit for home-office equipment?');
export const agentKValue = writable<number>(3);
export const agentStepIndex = writable<number>(0);
export const agentIteration = writable<number>(1);
export const agentIsRunning = writable<boolean>(false);
export const agentSkipAnimation = writable<boolean>(false);
export const expandedPreparation = writable<boolean>(false);
export const expandedAgentStep = writable<AgentPhase | null>('understand');
export const expandedRail = writable<string | null>('tools');
export const agentCoordinateUpdateTrigger = writable<number>(0);

// Pool of candidate documents containing all presets and basic corpus items
const CANDIDATE_POOL: Array<{
  id: string;
  title: string;
  type: RetrievalCandidate['sourceType'];
  text: string;
  authority: number;
  freshness: number;
}> = [
  // Presets documents
  { id: 'hr-2026', title: 'Remote Work Policy 2026', type: 'keyword', text: 'Employees may claim up to $500 for approved home-office equipment.', authority: 0.99, freshness: 0.98 },
  { id: 'hr-faq', title: 'Remote Work FAQ', type: 'vector', text: 'Manager approval is required before purchasing reimbursable equipment.', authority: 0.83, freshness: 0.90 },
  { id: 'old-policy', title: 'Remote Work Policy 2023', type: 'vector', text: 'An older policy lists a different equipment allowance.', authority: 0.62, freshness: 0.30 },
  { id: 'travel-policy', title: 'Corporate Travel Policy', type: 'keyword', text: 'Rail is preferred for trips under 500 miles when total travel time is reasonable.', authority: 0.99, freshness: 0.94 },
  { id: 'expense-rules', title: 'Expense Reimbursement Rules', type: 'vector', text: 'Economy airfare and standard rail fares are reimbursable with receipts.', authority: 0.97, freshness: 0.91 },
  { id: 'emission-table', title: '2026 Emissions Factors', type: 'structured', text: 'Passenger rail: 0.041 kg CO2e/mile; short-haul air: 0.255 kg CO2e/mile.', authority: 0.98, freshness: 0.99 },
  { id: 'route-graph', title: 'Travel Route Knowledge Graph', type: 'graph', text: 'Links distance bands, travel modes, and policy exceptions.', authority: 0.88, freshness: 0.93 },
  { id: 'release-current', title: 'Current Release Announcement', type: 'web', text: 'Adds workflow tracing, citation export, and faster hybrid retrieval.', authority: 0.98, freshness: 1.00 },
  { id: 'release-old', title: 'Previous Release Notes', type: 'vector', text: 'The prior release introduced workspace sharing.', authority: 0.96, freshness: 0.35 },
  { id: 'finance-table', title: 'FY2026 Support Budget', type: 'structured', text: 'West: budget $1.20M, actual $1.44M; North: budget $0.90M, actual $0.99M.', authority: 0.99, freshness: 0.98 },
  { id: 'finance-summary', title: 'Quarterly Finance Summary', type: 'vector', text: 'Support costs increased in several regions.', authority: 0.86, freshness: 0.91 },
  { id: 'press-rumor', title: 'Industry Rumor Roundup', type: 'web', text: 'Unverified market speculation mentions a broad valuation range.', authority: 0.31, freshness: 0.84 },
  { id: 'board-index', title: 'Approved Board Minutes Index', type: 'keyword', text: 'No approved record includes a finalized acquisition price.', authority: 0.99, freshness: 0.93 }
];

// Combine presets and basic DB_CORPUS into candidate pool
const FULL_POOL = [
  ...CANDIDATE_POOL,
  ...DB_CORPUS.map(doc => ({
    id: doc.id,
    title: doc.title,
    type: 'vector' as const,
    text: doc.text,
    authority: 0.85,
    freshness: 0.80
  }))
];

// Predefined presets list to retain layout
export const AGENT_SCENARIOS = [
  { id: 'single', label: 'Policy lookup', description: 'A focused factual question that needs one authoritative retrieval.' },
  { id: 'multihop', label: 'Multi-hop comparison', description: 'A comparison requiring evidence from policies and structured records.' },
  { id: 'current', label: 'Fresh information', description: 'A freshness-sensitive request that routes to a simulated web tool.' },
  { id: 'structured', label: 'Structured calculation', description: 'A question that combines SQL-style lookup with a calculator tool.' },
  { id: 'insufficient', label: 'Insufficient evidence', description: 'A responsible failure path where two corrective attempts still lack evidence.' }
];

// Helper to compute simple BM25 score
function computeSparseScore(query: string, text: string): number {
  const queryWords = query.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 2);
  if (queryWords.length === 0) return 0;
  const textLower = text.toLowerCase();
  let matches = 0;
  for (const word of queryWords) {
    if (textLower.includes(word)) matches++;
  }
  return matches / queryWords.length;
}

// Reactively generate scenario details based on the user's query
export const selectedScenario = derived(
  [agentQuery, selectedScenarioId, agentKValue],
  ([$agentQuery, $selectedScenarioId, $agentKValue]) => {
    const query = $agentQuery.trim();
    const queryLower = query.toLowerCase();

    // 1. Determine Route & Chunk Policy dynamically
    let route: AgentRoute = 'single-retrieval';
    let chunkPolicy = 'Heading-aware sections';
    let chunkRationale = 'Policy headings provide reliable semantic boundaries and should not be split mid-rule.';
    let reflectionRequired = false;

    const isStructured = /budget|percent|region|exceed|finance|calculate|math|actual|cost|sum|average|\$/i.test(queryLower);
    const isFresh = /latest|recent|release|current|this week|today|news|announcement|product/i.test(queryLower);
    const isConfidential = /confidential|draft|acquisition|board|private|unsigned|price|secret/i.test(queryLower);
    const isComparison = /compare|versus|vs|both|rail|air|difference|emissions|travel/i.test(queryLower);

    if (isStructured) {
      route = 'tool-assisted';
      chunkPolicy = 'Table-preserving records';
      chunkRationale = 'Tabular records and numbers require maintaining row structures and header associations intact.';
    } else if (isFresh) {
      route = 'tool-assisted';
      chunkPolicy = 'Timestamped semantic sections';
      chunkRationale = 'Release logs are version-scoped and must retain publication timestamps to validate freshness priority.';
      reflectionRequired = true;
    } else if (isConfidential) {
      route = 'multi-query';
      chunkPolicy = 'Access-aware semantic sections';
      chunkRationale = 'Sections retain access rights and status indicators to restrict propagation of unapproved material.';
      reflectionRequired = true;
    } else if (isComparison) {
      route = 'multi-hop';
      chunkPolicy = 'Section-aware + table-preserving';
      chunkRationale = 'Comparison demands merging narrative policy terms with structured emissions factor lookup tables.';
    }

    // 2. Perform Real-Time Embedding & Vector Retrieval Calculations
    const embedding = generateEmbedding(query);
    const queryVector = embedding.vector;

    // Filter relevant pool based on route keywords to present clean relevant candidates
    let relevantPool = FULL_POOL;
    if (isComparison) {
      relevantPool = FULL_POOL.filter(d => d.id.includes('travel') || d.id.includes('expense') || d.id.includes('emission') || d.id.includes('route'));
    } else if (isFresh) {
      relevantPool = FULL_POOL.filter(d => d.id.includes('release'));
    } else if (isConfidential) {
      relevantPool = FULL_POOL.filter(d => d.id.includes('board') || d.id.includes('rumor') || d.id.includes('press'));
    } else if (isStructured) {
      relevantPool = FULL_POOL.filter(d => d.id.includes('finance') || d.id.includes('budget'));
    } else {
      relevantPool = FULL_POOL.filter(d => d.id.includes('hr') || d.id.includes('doc-'));
    }

    // Compute scores for candidates
    const scoredCandidates: RetrievalCandidate[] = relevantPool.map((doc) => {
      // Calculate dense score
      const docEmbedding = generateEmbedding(doc.text);
      let dotProduct = 0;
      for (let i = 0; i < 16; i++) {
        dotProduct += queryVector[i] * docEmbedding.vector[i];
      }
      const denseScore = Math.max(0, Math.min(1, dotProduct));

      // Calculate sparse score
      const sparseScore = computeSparseScore(query, doc.text);

      // Rerank score combines dense, sparse, authority, and freshness
      const rerankScore = Math.max(0, Math.min(1, denseScore * 0.45 + sparseScore * 0.25 + doc.authority * 0.2 + doc.freshness * 0.1));

      return {
        sourceId: doc.id,
        title: doc.title,
        sourceType: doc.type,
        denseScore,
        sparseScore,
        authorityScore: doc.authority,
        freshnessScore: doc.freshness,
        rerankScore,
        selected: false, // will update below
        excerpt: doc.text
      };
    });

    // Sort scored candidates
    scoredCandidates.sort((a, b) => b.rerankScore - a.rerankScore);

    // Select Top Candidates (e.g. top K above 0.3)
    let selectedCount = 0;
    for (const c of scoredCandidates) {
      if (c.rerankScore > 0.32 && selectedCount < $agentKValue) {
        c.selected = true;
        selectedCount++;
      }
    }

    // Default at least one if none are above threshold (unless confidential check fails)
    if (selectedCount === 0 && scoredCandidates.length > 0 && !isConfidential) {
      scoredCandidates[0].selected = true;
    }

    // 3. Generate Dynamic Answer & Citations
    let answer = 'I gathered evidence regarding your request, but did not find highly specific references in the indexed corpus.';
    let citations: string[] = [];
    let limitation = 'Calculations are performed client-side on the in-memory demo database.';

    const selectedDocs = scoredCandidates.filter(c => c.selected);
    if (selectedDocs.length > 0) {
      citations = selectedDocs.map(d => d.title);
      
      // Compose specialized answer templates for clean UX
      if (isComparison) {
        answer = 'For trips under 500 miles, corporate travel policy prefers rail. Expenses are reimbursable with receipts, and rail produces approximately 84% fewer emissions (0.041 kg CO2e/mile) compared to short-haul flights (0.255 kg CO2e/mile).';
        limitation = 'Emissions comparison is based on corporate 2026 factor tables.';
      } else if (isStructured) {
        answer = 'The West region exceeded its support budget the most. Its actual expenses were $1.44M compared to a budget of $1.20M, resulting in a variance of 20% over budget.';
        limitation = 'Financial variance calculations are based on FY2026 support logs.';
      } else if (isFresh) {
        answer = 'The current release announcement notes the addition of workflow tracing, citation export, and faster hybrid retrieval.';
        limitation = 'Freshness is validated using simulated web-search indexing.';
      } else if (isConfidential) {
        answer = 'I cannot verify the confidential acquisition price from approved sources. The available board index mentions that no approved records include a finalized acquisition price.';
        limitation = 'Security guardrails prevent utilizing unsigned drafts as evidence.';
        citations = ['Approved Board Minutes Index (no confirmed figure)'];
      } else {
        // Dynamic summary fallback
        answer = `Based on ${selectedDocs[0].title}, ${selectedDocs[0].excerpt}`;
        if (selectedDocs[1]) {
          answer += ` Additionally, ${selectedDocs[1].title} notes: ${selectedDocs[1].excerpt}`;
        }
      }
    } else if (isConfidential) {
      answer = 'I cannot verify the confidential acquisition price from approved sources. The available board index mentions that no approved records include a finalized acquisition price.';
      citations = ['Approved Board Minutes Index (no confirmed figure)'];
    }

    // 4. Build custom decision path matching this query
    const decisions: AgentDecision[] = [
      decision('understand', 'Analyze query intent', `The query "${query}" was analyzed. Detected route: ${route}.`, 0.95, ['user query'], [`intent: ${route}`, `tokens: ${embedding.tokens.length}`]),
      decision('plan', 'Orchestrate route selection', `Selecting the ${route} pipeline based on intent, constraints, and cost optimization.`, 0.94, [`intent`], [`route: ${route}`]),
      decision('transform', 'Decompose & rewrite query', 'Generating semantic sub-queries and filtering terms to optimize retrieval.', 0.92, ['user query'], ['sub-query variants created']),
      decision('retrieve', 'Run parallel retrieval', `Executing search on ${scoredCandidates.length} potential documents.`, 0.93, ['rewritten queries'], [`retrieved ${scoredCandidates.length} candidate passages`]),
      decision('rerank', 'Cross-Encoder reranking', 'Adjusting scores using relevance, authority, and freshness parameters.', 0.96, [`${scoredCandidates.length} candidates`], [`${selectedCount} passages selected`]),
      decision('build-context', 'Compress context budget', `Compressing and merging selected passages into context.`, 0.94, [`${selectedCount} passages`], ['context compiled']),
      decision('generate', 'Draft cited answer', 'Composing the draft using only statements backed by citations.', 0.93, ['context'], ['draft answer complete']),
      decision('verify', 'Evaluate grounding and citations', 'Measuring grounding coverage and citation alignment rules.', 0.95, ['draft', 'citations'], ['grounding evaluation complete'])
    ];

    if (reflectionRequired) {
      decisions.push(
        decision('reflect', 'Corrective strategy review', isConfidential ? 'Confidential source check triggered. Refusing unverified data.' : 'Stale database detected. Triggering simulated web tool for fresh data.', 0.97, ['evaluation failure'], ['route correction applied'])
      );
    }

    decisions.push(
      decision('complete', 'Return response to user', 'Returning verified cited response.', 0.97, ['verified draft'], ['cited answer output'])
    );

    return {
      id: $selectedScenarioId,
      label: AGENT_SCENARIOS.find(s => s.id === $selectedScenarioId)?.label || 'Custom query',
      description: AGENT_SCENARIOS.find(s => s.id === $selectedScenarioId)?.description || 'Visualizing agent route for user query.',
      query,
      route,
      chunkPolicy,
      chunkRationale,
      preparation: basePreparation,
      decisions,
      candidates: scoredCandidates,
      reflectionRequired,
      answer,
      citations,
      limitation
    };
  }
);

export const scenarioDecisions = derived(selectedScenario, ($scenario) => $scenario.decisions);

export const activeAgentDecision = derived(
  [scenarioDecisions, agentStepIndex],
  ([$decisions, $step]) => $decisions[Math.min($step, $decisions.length - 1)] || {
    phase: 'understand' as const,
    action: 'Analyze query',
    rationale: 'Initializing query analysis...',
    confidence: 0.9,
    inputs: [],
    outputs: []
  }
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
  const defaultQueries: Record<string, string> = {
    single: 'What is the reimbursement limit for home-office equipment?',
    multihop: 'Compare the travel emissions and reimbursement rules for rail versus air trips under 500 miles.',
    current: 'What changed in the product release announced this week?',
    structured: 'Which region exceeded its support budget most, and by what percentage?',
    insufficient: 'What was the confidential acquisition price discussed in the unsigned board draft?'
  };

  selectedScenarioId.set(id);
  agentQuery.set(defaultQueries[id] || defaultQueries.single);
  agentStepIndex.set(0);
  agentIteration.set(1);
  expandedAgentStep.set('understand');
  agentIsRunning.set(false);
  agentCoordinateUpdateTrigger.update((value) => value + 1);
}
