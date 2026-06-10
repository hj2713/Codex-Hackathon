# Skill: Cognitive Storytelling (Ref: Svelte Stepped Guide)

## Purpose
To structure step-by-step interactive narrative paths that guide user focus across complex user interfaces by synchronizing reading state with dynamic DOM visual styling.

## When to Use
*   Complex multi-step application onboarding.
*   Educational tutorials demonstrating data pipeline progressions.
*   Walkthroughs for complex data analytics tools and financial dashboards.
*   Interactive investor and product demos.

## When NOT to Use
*   Simple CRUD forms or configuration screens.
*   Highly standard SaaS layouts where user patterns are already obvious.
*   Single-purpose task landing pages.

## Principles
1.  **Narrative Coherence:** Explanations must match the visual highlight structure exactly.
2.  **Context Focus Preservation:** Elements outside the current narrative context should be dimmed (`opacity: 0.15`), not hidden entirely, keeping spatial context intact.
3.  **Active Pointer Anchoring:** Use visual cursors (e.g. flashing arrows, hand-pointer indicators) to guide the user's eye to interactive elements.

## Patterns Discovered in Repository
*   **The Narrative Manager:** Built using [textbookPages.ts](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/utils/textbookPages.ts), where pages are declared in an array containing `on()` and `out()` lifecycle hooks.
*   **Narrative Canvas Sync:** The guide component ([Textbook.svelte](file:///Users/himanshujhawar/Desktop/Developing/transformer-explainer-main/src/components/textbook/Textbook.svelte)) updates class list modifications directly by querying targeted DOM selectors inside these hooks.
*   **Visual Highlights:** CSS styling (`.textbook-highlight`) applied globally to targets to transition color variables, borders, and box-shadows.

## Implementation Guidance

To replicate this pattern:
1.  Set up a global state store indicating the current narrative page index.
2.  Create a configurations page array mapping indexes to selector target lists.
3.  Implement DOM highlight transition classes in your global styles.

```typescript
// narrativeConfig.ts
export interface NarrativeStep {
  id: string;
  title: string;
  content: string;
  on: () => void;
  out: () => void;
}

export const steps: NarrativeStep[] = [
  {
    id: 'step-1',
    title: 'Initialize Pipeline',
    content: 'This represents the data ingestion stage...',
    on: () => {
      // Add highlight classes to target container
      document.querySelector('.data-ingestion-block')?.classList.add('story-focus');
    },
    out: () => {
      document.querySelector('.data-ingestion-block')?.classList.remove('story-focus');
    }
  }
];
```

## Reusable Checklist
- [ ] Centralized array for all tutorial/walkthrough steps.
- [ ] `on()` and `out()` clean-up hooks on every walkthrough step.
- [ ] CSS transition bindings on highlight targets.
- [ ] Spatial context maintained (non-active components dimmed rather than unmounted).

## Anti-Patterns
*   **The Blind Walk:** Displaying tutorial tooltip boxes that cover the active component being explained.
*   **State Leaks:** Moving to the next step without cleaning up highlights from the previous step.

## Adaptation Example
In a **RAG (Retrieval-Augmented Generation) Explainer**, the guide highlights the search bar during the "User Query" step, fades the focus to the "Vector DB" grid during the "Retrieval" step, and shifts focus to the "LLM Prompt" panel during the final "Response Generation" step.

## AI Instructions
*When generating interactive walkthroughs, configure a narrative array mapping steps to DOM class toggles. Ensure all highlights transition color/box-shadow attributes smoothly and dim background containers.*
