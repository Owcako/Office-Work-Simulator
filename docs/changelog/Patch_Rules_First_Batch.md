# PATCH_RULES — First Batch Patch Boundaries

## Purpose

These rules govern the first V1 patch batch for the office-work typing game.

The patch fixes only three areas:

1. Paper interaction and rendering.
2. Document completion feedback.
3. Upgrade behavior for Auto Correct and Word Prediction.

These rules are binding for this patch. If implementation details conflict with these rules, follow this file unless the existing code makes the rule impossible. If a rule is impossible, stop and document the blocker before choosing a workaround.

---

## Execution Order

Implement in this order:

1. Complete and verify Issue 1 — fake document paper UI.
2. After Issue 1 passes its verification gate, implement Issue 2 and Issue 3.
3. Issue 2 and Issue 3 are independent after Issue 1 is complete.

Do not implement Issue 2 or Issue 3 on top of the old visible-input model.

Reason: Issue 1 changes the input/paper architecture. Animation and upgrade feedback must be rendered through the corrected state-driven paper UI.

---

## Global Architecture Boundary

The game must use this interaction model:

```txt
Browser keydown event
→ update typing/game state
→ render paper text, blank area, errors, prediction, and completion state
```

Do not use this model:

```txt
Visible input element
→ browser-managed typed text
→ overlay fake document UI around it
```

The visible paper must behave like a fake document/game surface controlled by state, not like a normal web form.

---

## Global Non-goals

Do not redesign the full game economy.

Do not change upgrade prices unless required by an existing logic bug.

Do not add new upgrade types.

Do not redesign the full app layout outside the paper, completion feedback, and upgrade behavior.

Do not redefine the existing document-completion condition.

Do not merge this patch with unrelated product changes.

Do not rewrite the whole document-generation architecture unless the current structure makes Issue 1 impossible.

Do not create a new game loop, new progression system, or new document task model for this patch.

---

# Issue 1 Rules — Fake Document Paper UI

## Hard Rule: No Visible Input Element

The paper UI must not contain a visible `<input>` or `<textarea>` element.

Typing must be captured through browser keyboard events, such as `keydown`.

Keyboard input must update game state.

Game state must control what appears on the paper.

The DOM input element must not be the source of truth.

## Allowed Technical Exception

A hidden/focused technical element may only be used if it is required for browser focus or accessibility.

If such an element is used:

- It must not be visible.
- It must not control visual layout.
- It must not contain or render the visible typed document text.
- It must not be styled into the paper UI.
- It must only act as a technical event bridge.

The visible paper UI must still be rendered from game state.

## Paper Rendering Rules

The paper must be rendered as a rectangle/document surface.

The paper should visually feel like a portrait A4-style document.

The paper should be large enough to dominate the center area while remaining fully visible without scrolling.

The document content must be visually constructed from rendered layout elements, such as:

- `div`
- `span`
- rectangle/line elements
- skeleton text blocks
- blank segments

The paper must not be a styled visible input box.

## Fake Text Rules

Fake text must use thin black skeleton lines.

Skeleton text should feel like real document text, not thick UI blocks.

Word-like chunks must have small gaps.

Gaps should preserve a flowing paragraph feeling, not disconnected floating pieces.

Do not use oversized word gaps that make the paper look like scattered UI rectangles.

## Typing Blank Rules

The active typing target must appear as a blank segment or blank line inside the fake document flow.

The blank must appear between prewritten fake text where possible.

The blank must not appear as a giant empty input box.

The player should feel like they are completing a fake document, not filling out a website form.

## Text Flow and Wrapping Rules

Fake document text must wrap at the paper width.

Typed/completed text must append naturally behind the existing document text flow.

The system must not force each completed word onto a new line.

New lines should only happen when the text naturally reaches the paper width.

If the required target is longer than the current line space, the blank may expand according to the document’s wrapping rules.

## Fallback Boundary

If true inline blank wrapping is difficult with the current document generator, do not rewrite the whole document system in this patch.

Use the closest stable version where the blank visually appears inside the document flow.

Only refactor the generator if it is necessary and low-risk.

Even in fallback mode, do not return to a visible input box as the final UI.

## Issue 1 Must Not Do

Do not show a visible input box.

Do not rely on a visible `<input>` or `<textarea>` for the paper typing UI.

Do not patch the current input styling as the final solution.

Do not create a hidden second visual layer that duplicates a visible input.

Do not let browser-native input layout decide the document layout.

Do not make each completed word jump to a separate input line.

Do not rewrite the whole document generator unless the current structure makes the patch impossible.

---

# Issue 2 Rules — Done Stamp and Paper Transition

## Dependency

Do not implement Issue 2 until Issue 1 has been completed and verified.

The completion animation must be built on the corrected state-rendered paper UI, not on the old visible-input model.

## Completion Rule Boundary

This patch changes completion feedback only.

Do not redefine when a document counts as complete.

A document is complete when the existing game logic already says the current document/task is complete.

## Done Stamp Rules

When a document completes, show a Done stamp inside the paper.

The Done stamp must:

- Appear inside the paper area.
- Sit near the lower-right corner of the document.
- Be red.
- Be rotated 45 degrees.
- Feel stamped onto the paper, not floating outside the UI.
- Animate for 1 second before the paper transition takes over.

## Paper Transition Rules

After the Done stamp animation:

1. The completed paper flies/slides out to the right side of the UI.
2. The new paper flies/slides in from the left side of the UI.
3. The new paper entrance starts immediately as the old paper exits.
4. The movement should feel like a busy assembly line.
5. The new paper becomes active only after it has arrived.

The fly-in motion must mirror the fly-out motion.

The transition should feel quick and suitable for a speedrun game.

If the code needs an exact paper-flight duration and no existing project animation constant exists, define a named/tunable constant. Do not scatter magic numbers through components.

## Input During Transition

Keyboard input must be locked during the paper transition.

Do not buffer keyboard input during the transition.

Do not apply transition-time keystrokes to the old document.

Do not apply transition-time keystrokes to the new document before it becomes active.

Typing resumes only after the new document has arrived and become the active document.

## Issue 2 Must Not Do

Do not fade the old or new document.

Do not make the transition a simple content refresh.

Do not make the new paper wait until the old paper fully disappears before entering.

Do not make the transition slow, calm, or cinematic.

Do not change the document-completion logic.

---

# Issue 3 Rules — Upgrade Effects

## Dependency

Do not implement Issue 3 until Issue 1 has been completed and verified.

Upgrade feedback must be rendered through the corrected state-driven paper UI, not through browser-managed input behavior.

## Source of Truth Rule

The upgrade value displayed on the UI is the source of truth.

If the UI shows a value, the game logic must use that exact value.

Do not use hidden hardcoded values that disagree with the UI.

Do not display one number while the game logic secretly uses another number.

## Auto Correct Rules

Auto Correct is a permanent upgrade effect.

Auto Correct must not fix all red errors immediately on purchase.

Auto Correct must automatically fix up to the displayed number of eligible errors per document as the player types.

Example:

> Auto Correct: fixes up to 3 errors per document

For each document:

- The first 3 eligible typing errors are automatically fixed as the player types.
- Any additional eligible errors after the limit remain unfixed.
- The Auto Correct usage counter resets when the next document begins.
- The upgrade remains active permanently after purchase.

## Auto Correct Visual Feedback Rules

When Auto Correct fixes an error, the wrong word/character must remain visibly wrong for 0.5 seconds before being corrected.

Use the current wrong/error visual style that already exists in the game.

After 0.5 seconds, replace the wrong word/character with the corrected version using the current correction/normal visual behavior.

The goal is to make the upgrade feel active while preserving the current visual language and current upgrade UI.

## Auto Correct Must Not Do

Do not fix every error in the document.

Do not treat Auto Correct as a one-time instant cleanup.

Do not silently use a hidden number different from the UI value.

Do not reduce the total generated errors unless that is already how the current system is designed.

Do not make Auto Correct silent or invisible.

Do not invent new colors, flashes, pop effects, sparkles, sounds, or upgrade UI changes.

Do not redesign the current upgrade UI.

## Word Prediction Rules

Word Prediction is a permanent upgrade effect.

Word Prediction must use the prediction length shown on the UI.

Example:

> Predicts 5 characters

The prediction must use 5 characters.

## Word Prediction Must Not Do

Do not use a fixed hardcoded prediction length.

Do not use a hidden value different from the UI value.

Do not make the UI display one value while the actual logic uses another.

Do not redesign the upgrade UI while implementing Word Prediction.

---

# Patch Completion and Document Maintenance Rules

After completing the patch, merge confirmed behavior back into the main project documents if those documents exist in the repo.

Update relevant source documents, such as:

- SPEC
- RULES
- TESTS
- ARCHITECTURE
- TASKS

Do not leave the patch behavior only in this temporary patch file if the main docs are supposed to stay current.

After merging the behavior into the main docs, move the patch file to a changelog/archive location instead of deleting it.

Suggested archive path:

```txt
/docs/changelog/
```

Do not delete the patch file after implementation.

---

# Drift Detection Rules

The patch is drifting if any of these happen:

- A visible input or textarea remains inside the paper UI.
- The implementation spends effort making the old input prettier instead of replacing the visible-input model.
- Animation is implemented before Issue 1 is verified.
- Upgrade behavior is implemented using hidden values instead of UI-displayed values.
- The patch changes upgrade pricing, economy structure, document completion rules, or unrelated layout.
- The patch adds new effects, colors, sounds, or upgrade UI redesigns not requested here.
- The document generator is rewritten without a clear necessity.

If drift is detected, stop and return to these rules before continuing.
