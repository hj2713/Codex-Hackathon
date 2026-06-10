<script lang="ts">
  import { retrievedDocs, isSearching } from '../../stores/store';

  // State for mock generation typing effect
  let isGenerating = false;
  let generatedText = "";
  let showResult = false;

  // Mock answers based on category of top retrieved document
  const MOCK_ANSWERS: Record<string, string> = {
    "Oceanography": "Based on oceanography research, creatures living in deep trenches (like the Mariana Trench) adapt to extreme conditions using bioluminescence, pressure-resistant cell structures, and by feeding on 'marine snow' or relying on chemosynthesis near geothermal vents where sunlight cannot reach.",
    "Quantum Computing": "Quantum superposition allows qubits to exist in a linear combination of |0⟩ and |1⟩ states simultaneously. When coupled with entanglement—where qubits become linked and share state information instantly—quantum systems can explore massive computational search spaces in parallel, solving complex problems far quicker.",
    "History / Culture": "Coffee cultivation and brewing trace back to the 15th century in the Sufi monasteries of Yemen. These Yemeni merchants roasted imported Ethiopian coffee beans to brew a dark, stimulating beverage known as 'qahwah' to help stay awake for nocturnal devotions, laying the foundation for modern espresso culture.",
    "Machine Learning": "In artificial neural networks, backpropagation calculates the gradient of the loss function with respect to the network weights. By propagating this error backward through layers, optimization algorithms like SGD adjust weights to minimize prediction error, improving model accuracy.",
    "Space Exploration": "Mars exploration missions by NASA use liquid-propellant rockets (like SLS or Starship) designed to carry heavy payloads. They utilize Hohmann transfer orbits—optimal paths requiring two engine burns—to synchronize Earth and Mars positions, enabling safe interplanetary travel.",
    "History / Archaeology": "The ancient pyramids of Egypt, particularly those in Giza, were built during the Old Kingdom as elaborate tombs for Pharaohs. Combining astronomical alignment and architectural mastery, blocks of limestone and granite weighing several tons were transported and stacked, showcasing high historical engineering ingenuity."
  };

  function triggerMockGeneration() {
    if (isGenerating) return;
    isGenerating = true;
    showResult = true;
    generatedText = "";
    
    // Determine target mock text based on top matching document
    const topDoc = $retrievedDocs[0];
    const category = topDoc ? topDoc.category : "Oceanography";
    const targetText = MOCK_ANSWERS[category] || "The RAG pipeline compiles the retrieved document chunks and your prompt to generate a highly context-aware answer. Try running a search first!";

    let charIndex = 0;
    const typingInterval = setInterval(() => {
      if (charIndex < targetText.length) {
        generatedText += targetText.charAt(charIndex);
        charIndex++;
      } else {
        clearInterval(typingInterval);
        isGenerating = false;
      }
    }, 15);
  }

  // Restart mock generation state if retrieved documents change
  $: if ($retrievedDocs) {
    generatedText = "";
    showResult = false;
    isGenerating = false;
  }
</script>

<div class="premium-panel generation-panel resize-watch">
  <div class="column-header">
    <h3 class="column-title">
      <span class="step-num">5</span> LLM Generation Stage
    </h3>
    <p class="column-desc">Simulates a large language model reading the retrieved context to formulate a response.</p>
  </div>

  <div class="generation-card">
    <p class="explanation-text">
      In a production RAG system, the compiled prompt template is dispatched to a large language model (like Gemini) to formulate a fluent response grounded in facts.
    </p>
    
    {#if !showResult}
      <button 
        class="custom-button generate-btn font-mono" 
        on:click={triggerMockGeneration}
        disabled={$isSearching}
      >
        Simulate LLM Generation &rarr;
      </button>
    {:else}
      <div class="generation-output font-mono">
        <div class="output-header">
          <span>LLM RESPONSE:</span>
          {#if isGenerating}
            <span class="typing-indicator">Typing...</span>
          {:else}
            <span class="done-indicator">Completed</span>
          {/if}
        </div>
        <p class="output-text">{generatedText}</p>
        {#if !isGenerating}
          <button class="reset-mock-btn" on:click={() => showResult = false}>Reset Response</button>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .generation-panel {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: relative;
    height: 100%;
  }

  .step-num {
    background-color: var(--color-match);
    color: white;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .generation-card {
    background: linear-gradient(135deg, #f5f3ff 0%, #fff 100%);
    border: 1.5px dashed var(--color-db);
    border-radius: 0.75rem;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex-grow: 1;
    min-height: 280px;
  }

  .explanation-text {
    font-size: 0.8rem;
    color: var(--color-text-secondary);
    line-height: 1.5;
  }

  .generate-btn {
    align-self: flex-start;
    background-color: var(--color-db);
    font-size: 0.75rem;
    padding: 0.55rem 1rem;
  }

  .generate-btn:hover {
    background-color: #7c3aed;
  }

  .generation-output {
    background: #0f172a;
    border-radius: 0.5rem;
    padding: 0.75rem;
    color: #e2e8f0;
    font-size: 0.7rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    text-align: left;
    border: 1px solid #1e293b;
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.3);
  }

  .output-header {
    display: flex;
    justify-content: space-between;
    font-size: 0.6rem;
    font-weight: 700;
    color: var(--color-text-tertiary);
    border-bottom: 1px solid #334155;
    padding-bottom: 0.25rem;
  }

  .typing-indicator {
    color: var(--color-db);
    animation: blink 0.7s infinite alternate;
  }

  .done-indicator {
    color: var(--color-match);
  }

  @keyframes blink {
    0% { opacity: 0.4; }
    100% { opacity: 1; }
  }

  .output-text {
    line-height: 1.45;
  }

  .reset-mock-btn {
    align-self: flex-end;
    background: transparent;
    border: 1px solid #334155;
    color: #94a3b8;
    padding: 2px 8px;
    font-size: 0.6rem;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .reset-mock-btn:hover {
    color: white;
    background-color: #1e293b;
    border-color: #475569;
  }
</style>
