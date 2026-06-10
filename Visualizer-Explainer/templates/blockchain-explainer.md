# Template: Blockchain Explainer

## 1. Information Flow
1.  **Transaction Entry:** Users submit transaction data (sender, receiver, amount).
2.  **Merkle Tree Generation:** Transactions are combined into hashes, producing the Merkle Root.
3.  **Block Header Assembly:** Merkle Root + Previous Block Hash + Nonce.
4.  **Proof of Work Mining:** The miner increments the Nonce until the Block Hash satisfies the target difficulty.
5.  **Chain Validation:** Valid block is linked to the chain database.

---

## 2. Visual Flow
```text
[Transaction Form] ──► [Merkle Tree Nodes (D3 Tree)]
                                 │
                                 ▼
[Nonce Slider] ────────► [Block Header] ──► [Hashing Engine] ──► [Block Linker]
                                                  │
                                                  ▼
                                       [Blockchain (Block Stack)]
```

*   **Connections:** Dynamic SVG paths link transaction entries to tree levels, and output hashes to block headers.
*   **Colors:** Blue for Transactions, Red for Block Headers, Green for Validated Chain links.

---

## 3. Interaction Flow
*   **Nonce Increment Sandbox:** Manual controls allow users to click and test nonces, observing changes in the resulting hash.
*   **Modify History Attack:** Users edit a transaction in block $n-1$. The visualizer instantly flags subsequent block connections in red, demonstrating validation failure.

---

## 4. Motion & Animation Recommendations
*   **Tree Hash Cascade:** When a transaction is submitted, the hash animation cascades up the Merkle tree branches sequentially.
*   **Mining Loop Spark:** The hashing attempts are represented by a circular spark rotation around the "Hashing Engine" node.

---

## 5. Component Structure
```text
BlockchainExplainer/
├── +page.svelte              # Main grid coordinator
├── MerkleTree.svelte         # D3 tree node visualization
├── BlockCard.svelte          # Header, Nonce, and hash inputs
└── ChainVisualizer.svelte    # Stack list linking blocks
```
