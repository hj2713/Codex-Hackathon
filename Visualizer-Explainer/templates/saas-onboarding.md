# Template: SaaS Onboarding Experience

## 1. Information Flow
1.  **Welcome Intro:** Displays product value proposition and layout skeleton.
2.  **Profile Integration:** Collects user setup information (workspace details).
3.  **Active Feature Walkthrough:** Guides user focus to structural feature blocks.
4.  **Sandbox Action:** User executes an action (e.g. creating a test asset).
5.  **Completion Lock:** Confirms setup, unlocking the full dashboard.

---

## 2. Visual Flow
```text
[Main App Dashboard Skeleton (Dimmed to 0.15)]
              │
    [Active Highlight Bounds] ◄── [Onboarding Card (Narrative step)]
              │
              ▼
[User Action Input Highlight]
```

*   **Connections:** A floating guide path links the Onboarding Card with the dashboard component being explained.
*   **Colors:** Grayscale skeleton background, Saturated Blue borders and pointer arrows, Green success buttons.

---

## 3. Interaction Flow
*   **Narrative Stepper:** Standard Next/Back steps with Svelte fade transitions.
*   **Guided Action Binding:** On step 3, the "Next" button is disabled until the user clicks the target sandbox element, enforcing interactive learning.

---

## 4. Motion & Animation Recommendations
*   **Focus Ring Sweep:** Highlight borders sweep into view using path drawing animations, and backdrop dims fade out surrounding grid elements.
*   **Success Confetti Cascade:** Scaled elements bounce in upon step completion.

---

## 5. Component Structure
```text
SaaSOnboarding/
├── OnboardingOverlay.svelte   # Backdrop dim + border highlighter
├── GuideCard.svelte           # Stepper card with text content
└── tutorialSteps.ts           # Configuration mapping steps to selectors
```
