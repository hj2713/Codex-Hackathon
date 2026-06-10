import { writable, derived, get } from 'svelte/store';

// Types
export interface DocumentChunk {
  id: string;
  title: string;
  category: string;
  text: string;
  vector: number[];
}

export interface SearchResult extends DocumentChunk {
  similarity: number;
}

// 1. Preset Queries
export const PRESETS = [
  { label: "Deep ocean marine life", text: "What deep sea creatures live in the trenches of the ocean?" },
  { label: "Quantum superposition", text: "How does quantum superposition and entanglement work in computing?" },
  { label: "Origin of coffee roasting", text: "Where did coffee cultivation and roasting coffee beans originate?" },
  { label: "Deep learning neurons", text: "How do neural networks learn weights using backpropagation?" },
  { label: "Mars rockets and space travel", text: "How are space rockets designed to reach planet Mars?" }
];

// 2. Predefined Keyword Dictionary for dynamic 16-dimensional embedding.
// Dimensions represent semantic axes (simplified):
// 0: Ocean/Marine, 1: Physics/Quantum, 2: Agriculture/Coffee, 3: AI/Neural, 4: Space/Aerospace, 5: History/Archaeology,
// 6-15: Latent features for visual variance.
const KEYWORD_VECTORS: Record<string, number[]> = {
  // Ocean / Marine
  ocean:      [0.9, 0.0, 0.0, 0.0, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1, 0.1, 0.2, 0.0, 0.1, 0.0, 0.0],
  marine:     [0.9, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1, 0.1, 0.0, 0.0, 0.1, 0.1],
  sea:        [0.85, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0],
  trench:     [0.8, 0.1, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.2, 0.0, 0.2, 0.0, 0.1, 0.1, 0.0],
  creature:   [0.75, 0.0, 0.0, 0.1, 0.0, 0.0, 0.2, 0.2, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0, 0.0, 0.1],
  biology:    [0.7, 0.1, 0.0, 0.1, 0.0, 0.0, 0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.0, 0.0, 0.1],
  water:      [0.8, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.1],
  deep:       [0.6, 0.1, 0.0, 0.2, 0.1, 0.0, 0.1, 0.1, 0.1, 0.2, 0.0, 0.1, 0.0, 0.0, 0.1, 0.1],
  
  // Quantum / Physics
  quantum:    [0.0, 0.95, 0.0, 0.1, 0.1, 0.0, 0.1, 0.0, 0.1, 0.0, 0.1, 0.0, 0.2, 0.1, 0.1, 0.0],
  computing:  [0.0, 0.7, 0.0, 0.6, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.0],
  superposition:[0.0, 0.9, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.1, 0.0, 0.2, 0.1, 0.1, 0.1, 0.0, 0.1],
  entanglement:[0.0, 0.9, 0.0, 0.0, 0.0, 0.0, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.2, 0.0, 0.1, 0.0],
  qubit:      [0.0, 0.9, 0.0, 0.3, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0],
  physics:    [0.1, 0.8, 0.0, 0.1, 0.2, 0.0, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0, 0.1],
  algorithm:  [0.0, 0.5, 0.0, 0.8, 0.0, 0.0, 0.1, 0.1, 0.2, 0.1, 0.1, 0.0, 0.0, 0.1, 0.0, 0.1],
  
  // Coffee / Agriculture
  coffee:     [0.0, 0.0, 0.95, 0.0, 0.0, 0.1, 0.1, 0.1, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.0, 0.2],
  cultivation:[0.1, 0.0, 0.85, 0.0, 0.0, 0.2, 0.1, 0.2, 0.1, 0.1, 0.0, 0.0, 0.1, 0.0, 0.1, 0.0],
  roasting:   [0.0, 0.1, 0.9, 0.0, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1],
  beans:      [0.0, 0.0, 0.9, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1],
  arabica:    [0.0, 0.0, 0.9, 0.0, 0.0, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0],
  espresso:   [0.0, 0.0, 0.8, 0.0, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.0, 0.1, 0.1],
  brew:       [0.0, 0.0, 0.85, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0],
  
  // AI / Neural / Deep Learning
  neural:     [0.0, 0.2, 0.0, 0.95, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1],
  network:    [0.0, 0.1, 0.0, 0.9, 0.1, 0.0, 0.1, 0.1, 0.2, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0],
  learning:   [0.0, 0.1, 0.0, 0.85, 0.1, 0.0, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.0, 0.1],
  weights:    [0.0, 0.2, 0.0, 0.85, 0.0, 0.0, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0],
  backpropagation:[0.0, 0.2, 0.0, 0.9, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1, 0.2, 0.1, 0.1, 0.1, 0.0, 0.0],
  neuron:     [0.0, 0.1, 0.0, 0.8, 0.0, 0.0, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0],
  model:      [0.0, 0.1, 0.0, 0.75, 0.1, 0.0, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1],
  intelligence:[0.0, 0.1, 0.0, 0.8, 0.1, 0.0, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.1],

  // Space / Aerospace
  space:      [0.1, 0.1, 0.0, 0.0, 0.95, 0.0, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0],
  rocket:     [0.0, 0.1, 0.0, 0.0, 0.9, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1],
  mars:       [0.0, 0.2, 0.0, 0.0, 0.9, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1],
  planet:     [0.1, 0.2, 0.0, 0.0, 0.85, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0],
  orbit:      [0.0, 0.3, 0.0, 0.0, 0.85, 0.0, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0],
  nasa:       [0.0, 0.1, 0.0, 0.0, 0.9, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1],
  travel:     [0.1, 0.0, 0.1, 0.0, 0.75, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.0, 0.1],

  // History / Pyramids
  pyramid:    [0.0, 0.0, 0.0, 0.0, 0.1, 0.95, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0],
  egypt:      [0.0, 0.0, 0.0, 0.0, 0.0, 0.9, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1],
  history:    [0.0, 0.0, 0.2, 0.0, 0.1, 0.8, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0],
  pharaoh:    [0.0, 0.0, 0.0, 0.0, 0.0, 0.9, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0],
  archaeology:[0.1, 0.0, 0.1, 0.0, 0.1, 0.85, 0.1, 0.2, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1]
};

// 3. Helper to normalize vectors to unit length
export function normalizeVector(vec: number[]): number[] {
  const sumSq = vec.reduce((sum, val) => sum + val * val, 0);
  const norm = Math.sqrt(sumSq);
  if (norm === 0) return Array(vec.length).fill(0);
  return vec.map(val => val / norm);
}

// 4. Hash fallback for unknown words to make vectors deterministic & look realistic
function wordToHashVector(word: string): number[] {
  const cleanWord = word.toLowerCase().trim();
  const vector = Array(16).fill(0);
  for (let i = 0; i < cleanWord.length; i++) {
    const charCode = cleanWord.charCodeAt(i);
    const index = (charCode + i) % 16;
    vector[index] += Math.sin(charCode * (i + 1)) * 0.5 + 0.5;
  }
  return normalizeVector(vector);
}

// 5. Generate embedding from input text
export function generateEmbedding(text: string): { tokens: string[], vector: number[] } {
  const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return { tokens: [], vector: Array(16).fill(0) };
  }

  // Tokenization representation
  const tokens = text.split(/(\s+)/).filter(t => t.trim().length > 0);

  // Compute average vector
  const averageVec = Array(16).fill(0);
  let recognizedCount = 0;

  for (const word of words) {
    let wordVec = KEYWORD_VECTORS[word];
    if (!wordVec) {
      // Check if keyword is part of the word
      const keys = Object.keys(KEYWORD_VECTORS);
      const matchedKey = keys.find(k => word.includes(k));
      if (matchedKey) {
        wordVec = KEYWORD_VECTORS[matchedKey];
      } else {
        wordVec = wordToHashVector(word);
      }
    }
    
    for (let i = 0; i < 16; i++) {
      averageVec[i] += wordVec[i];
    }
    recognizedCount++;
  }

  const finalVec = averageVec.map(v => v / recognizedCount);
  return { tokens, vector: normalizeVector(finalVec) };
}

// 6. Predefined Vector Database Document Corpus (8 documents, 16-dimensional normalized vectors)
export const DB_CORPUS: DocumentChunk[] = [
  {
    id: "doc-ocean-life",
    title: "Deep Sea Marine Life and Trench Ecosystems",
    category: "Oceanography",
    text: "At extreme depths, ocean marine life adapts to immense pressure, freezing water, and total darkness. Benthic creatures in ocean trenches rely on hydrothermal vents for biological energy, creating highly unique localized ecosystems deep beneath the sea.",
    vector: normalizeVector([0.9, 0.0, 0.0, 0.0, 0.0, 0.0, 0.2, 0.1, 0.1, 0.2, 0.0, 0.1, 0.0, 0.0, 0.1, 0.0])
  },
  {
    id: "doc-quantum-superposition",
    title: "Quantum Superposition & Qubits in Computing",
    category: "Quantum Computing",
    text: "In quantum computing, algorithms manipulate qubits which exist in a superposition of states rather than binary 0 or 1. Superposition, combined with quantum entanglement, allows systems to perform highly complex calculations exponentially faster than classical computers.",
    vector: normalizeVector([0.0, 0.95, 0.0, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1])
  },
  {
    id: "doc-coffee-history",
    title: "The Origins and Roasting of Coffee Beans",
    category: "History / Culture",
    text: "Coffee cultivation began in East Africa, where wild coffee beans were first harvested and chewed. The culture evolved in Yemen where roasting coffee beans and brewing hot espresso drink-style beverages first became a global trade commodity.",
    vector: normalizeVector([0.0, 0.0, 0.95, 0.0, 0.0, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0, 0.1, 0.0, 0.1])
  },
  {
    id: "doc-neural-backprop",
    title: "Neural Networks and Backpropagation Weight Updates",
    category: "Machine Learning",
    text: "Artificial neural networks process information through layers of artificial neurons. During deep learning, the backpropagation algorithm calculates gradients to adjust network weights, minimizing prediction error and optimizing overall model intelligence.",
    vector: normalizeVector([0.0, 0.1, 0.0, 0.9, 0.1, 0.0, 0.1, 0.1, 0.2, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.0])
  },
  {
    id: "doc-mars-rockets",
    title: "Space Exploration: Aerospace Rockets & Mars Missions",
    category: "Space Exploration",
    text: "Reaching planet Mars requires massive aerospace engineering breakthroughs in space travel. Rockets launched by NASA utilize specific orbital mechanics to escape Earth's gravity, aiming to establish human colonies on Mars' dry planet surface.",
    vector: normalizeVector([0.1, 0.0, 0.0, 0.0, 0.95, 0.0, 0.1, 0.0, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1, 0.0])
  },
  {
    id: "doc-egyptian-pyramids",
    title: "Archaeology and the Secrets of Ancient Pyramids",
    category: "History / Archaeology",
    text: "Egyptian archaeology studies the architecture of the ancient pyramids of Giza. Built under Old Kingdom pharaohs, these stone structures stand as historical monuments reflecting ancient Egypt's social, spiritual, and astronomical engineering secrets.",
    vector: normalizeVector([0.0, 0.0, 0.0, 0.0, 0.1, 0.95, 0.1, 0.1, 0.0, 0.1, 0.1, 0.1, 0.0, 0.1, 0.0, 0.0])
  },
  {
    id: "doc-ocean-currents",
    title: "Global Ocean Currents and Marine Biology",
    category: "Oceanography",
    text: "Ocean currents distribute thermal energy around the globe, heavily influencing marine biology and water temperatures. High-salinity currents flow across deep sea floors, carrying nutrients that sustain rich ocean life along continental shelves.",
    vector: normalizeVector([0.85, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.0, 0.1, 0.1])
  },
  {
    id: "doc-quantum-superconductors",
    title: "Low Temperature Physics and Superconductors",
    category: "Quantum Physics",
    text: "Superconductivity occurs when certain materials are cooled to near absolute zero temperature, exhibiting zero electrical resistance. Governed by quantum physics principles, superconductors repel magnetic fields, enabling applications like Maglev trains.",
    vector: normalizeVector([0.0, 0.9, 0.0, 0.0, 0.1, 0.0, 0.1, 0.0, 0.1, 0.1, 0.0, 0.1, 0.2, 0.1, 0.0, 0.1])
  }
];

// 7. Base Svelte Stores
export const inputText = writable<string>("What deep sea creatures live in the ocean?");
export const kValue = writable<number>(3);
export const hoveredDocId = writable<string | null>(null);
export const isSearching = writable<boolean>(false);
export const hasSearched = writable<boolean>(true); // initially true to show default state

// 8. Derived Stores for dynamic updates
const embeddingResult = derived(inputText, ($inputText) => {
  return generateEmbedding($inputText);
});

export const queryTokens = derived(embeddingResult, ($res) => $res.tokens);
export const queryVector = derived(embeddingResult, ($res) => $res.vector);

// Calculate cosine similarities (dot products of normalized vectors)
export const searchScores = derived([queryVector], ([$queryVector]) => {
  const scores: Record<string, number> = {};
  for (const doc of DB_CORPUS) {
    let dotProduct = 0;
    for (let i = 0; i < 16; i++) {
      dotProduct += $queryVector[i] * doc.vector[i];
    }
    // Since vectors are normalized, similarity is exactly the dot product, capped between -1 and 1
    scores[doc.id] = Math.max(-1, Math.min(1, dotProduct));
  }
  return scores;
});

// Sorted Search Results
export const searchResults = derived(searchScores, ($searchScores) => {
  return DB_CORPUS.map(doc => ({
    ...doc,
    similarity: $searchScores[doc.id]
  })).sort((a, b) => b.similarity - a.similarity);
});

// Unsorted Database Corpus with dynamic similarity scores (retains original DB order)
export const dbCorpusWithScores = derived(searchScores, ($searchScores) => {
  return DB_CORPUS.map(doc => ({
    ...doc,
    similarity: $searchScores[doc.id]
  }));
});

// Retrieved Top-K Documents
export const retrievedDocs = derived([searchResults, kValue], ([$searchResults, $kValue]) => {
  return $searchResults.slice(0, $kValue);
});

// Staggered trigger animation lock
export const isAnimating = writable<boolean>(false);
export const coordinateUpdateTrigger = writable<number>(0); // increment to force coordinate recalculations

// Hovered Token features integration
export const hoveredToken = writable<string | null>(null);
export const hoveredTokenDims = derived(hoveredToken, ($hoveredToken) => {
  if (!$hoveredToken) return [];
  const cleanWord = $hoveredToken.toLowerCase().replace(/[^\w]/g, '');
  let wordVec = KEYWORD_VECTORS[cleanWord];
  if (!wordVec) {
    const keys = Object.keys(KEYWORD_VECTORS);
    const matchedKey = keys.find(k => cleanWord.includes(k));
    if (matchedKey) {
      wordVec = KEYWORD_VECTORS[matchedKey];
    }
  }
  if (!wordVec) return [];
  const dims: number[] = [];
  for (let i = 0; i < 16; i++) {
    if (wordVec[i] > 0.15) {
      dims.push(i);
    }
  }
  return dims;
});

// Interactive Walkthrough Guide & Progressive Disclosure stores
export const currentGuideStep = writable<number | null>(0); // Starts at step 0
export const expandedDocId = writable<string | null>(null); // Click to expand document details
