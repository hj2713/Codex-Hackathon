# Template: AI Agent Explainer

## 1. Information Flow
1.  **Objective Input:** User inputs a task (e.g. "Research weather data").
2.  **Planning Layer:** Agent breaks down the goal into sub-steps (Task List).
3.  **Memory Retrieval:** Queries long-term vector memory (Semantic Retrieval).
4.  **Tool Selection:** Selects tools (Search, Code Execution, File Reader).
5.  **Execution Loop:** Evaluates output, updating task states dynamically.
6.  **Synthesized Output:** Generates final answer.

---

## 2. Visual Flow
```text
[Task Input] ──► [Task List (stepped)]
                         │
                         ▼
[Semantic Memory] ──► [Agent Decision Engine] ──► [Tool Selector] ──► [Tool Canvas]
                               ▲                       │
                               └─────(Execution Loop)──┘
```

*   **Connections:** Dash paths connect memory files, selected tools, and task logs.
*   **Colors:** Purple for planning, Blue for memory indexes, Gold for tool activations.

---

## 3. Interaction Flow
*   **Step-by-Step Step controls:** Step forward/backward through agent reasoning iterations.
*   **Memory Injection:** Click to add mock memories and watch agent plans update.
*   **Tool Block Toggle:** Disable specific tools to test agent fallback planning strategies.

---

## 4. Motion & Animation Recommendations
*   **Trace Pipeline:** A pulse traverses the planning stage to memory index, then runs a drawing path to the active Tool.
*   **Task Cross-off:** Completed task items slide right and fade slightly, updating with check-mark scales.

---

## 5. Component Structure
```text
AgentExplainer/
├── +page.svelte              # Main coordinator grid
├── Planner.svelte            # Task status steps
├── MemoryVault.svelte        # Vector similarity grid
└── ToolDeck.svelte           # Sandbox cards representing actions
```
