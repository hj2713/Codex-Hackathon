# Template: Diffusion Explainer

## 1. Information Flow
1.  **Text Input:** User enters a description (e.g. "red apple").
2.  **CLIP Embedding:** Converts text into a vector context matrix.
3.  **Noise Initialization:** Visualizes a random noise latent grid (Gaussian Noise).
4.  **U-Net Iteration:** The model predicts noise at step $t$ using the CLIP matrix.
5.  **Denoising Step:** Subtracts predicted noise, outputting a cleaner latent image.
6.  **Decoder Generation:** Decodes the final latent vector into a high-res image.

---

## 2. Visual Flow
```text
[Text Prompt] ──► [CLIP Matrix]
                         │
                         ▼
[Noise Latent] ──► [U-Net Block] ──► [Denoised Latent] ──► [VAE Decoder] ──► [Final Image]
      ▲                                   │
      └───────(Repeat N Times)────────────┘
```

*   **Connections:** Flow paths highlight the U-Net feedback loop, shifting colors as steps progress.
*   **Colors:** Yellow for text, Purple for noise matrices, Blue-to-Green for VAE decoding paths.

---

## 3. Interaction Flow
*   **Hover Pixels:** Reveals latent coordinates and predicted noise values.
*   **Slide Denoiser Steps:** Slider updates total steps ($t$) in real-time, showing intermediate noise frames.
*   **Prompt Weight Tuning:** Dragging prompt weights changes the influence of the text matrix on the latent grid.

---

## 4. Motion & Animation Recommendations
*   **Loop Sweep:** The U-Net loops are visualized using a rotating dashed path surrounding the latent grid container.
*   **Staggered Decouple:** When VAE decode triggers, the latent grid expands and splits into RGB channels using a scale transition.

---

## 5. Component Structure
```text
DiffusionExplainer/
├── +page.svelte              # Page coordinator
├── LatentGrid.svelte         # Denoising canvas
├── UNetPipeline.svelte       # Feedback loop visualizer
└── TextEncoder.svelte        # CLIP tensor display
```
