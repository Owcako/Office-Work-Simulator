# First Batch Patch Issues

## Patch Boundary

This patch batch is about correcting the current V1 paper interaction, completion feedback, and upgrade behavior.

The main architecture direction is:

```txt
Browser keydown event
→ update typing/game state
→ render paper text, blank area, errors, prediction, and completion state
```

Do not solve the paper UI problem by making the visible input prettier.

The visible paper must behave like a fake document/game surface controlled by state, not like a normal web form.

## Execution Order and Dependencies

Issue 1 must be completed and verified before Issue 2 or Issue 3 starts.

Reason: Issue 1 changes the typing/paper architecture from visible input-based UI to state-rendered paper UI. Issue 2 and Issue 3 should be built on top of that corrected architecture, not on top of the old visible-input model.

After Issue 1 is verified, Issue 2 and Issue 3 are independent of each other and can be completed in either order.

## Locked Design Decisions

The following design decisions are now fixed for this patch batch:

1. Issue 2 — The Done stamp should animate for 1 second before the paper transition takes over.
2. Issue 2 — The completed paper should fly out to the right.
3. Issue 2 — The new paper should fly in from the opposite side as a mirror of the exit motion.
4. Issue 2 — The new paper should enter immediately as the old paper exits, creating a busy assembly-line feeling. Do not wait for the old paper to fully disappear before starting the new paper entrance.
5. Issue 2 — The paper movement should feel quick and suitable for a speedrun game. If an exact millisecond value is needed and no existing project animation constant exists, use a named/tunable constant rather than scattering magic numbers.
6. Issue 2 — Keyboard input is locked during the transition and should only resume when the new document has arrived and become active.
7. Issue 3 — When Auto Correct fixes a mistake, the wrong word/character should remain visibly wrong for 0.5 seconds before correction.
8. Issue 3 — Auto Correct should keep the current wrong/correct visual style and current upgrade UI. Do not redesign the upgrade UI or invent new Auto Correct colors/animations.

## Non-goals for this patch batch

Do not redesign the full game economy.

Do not change upgrade prices unless required by existing logic bugs.

Do not replace the whole document-generation architecture.

Do not add new upgrade types.

Do not redesign the full app layout outside the paper, completion feedback, and upgrade behavior.

Do not redefine the existing document-completion condition. A document is complete when the current game logic already says the task/document is complete.

Do not merge these patch requirements into unrelated product changes.

---

# Issue 1 — Replace the Visible Input Model With a Fake Document Paper UI

## Problem

The current paper UI feels too much like a generic input box instead of a fake office document.

Current problems:

- The input area appears square or box-like.
- The paper behaves like a normal web form.
- Fake text is too thick.
- Word gaps are too large and disconnected.
- The player types in a separate/new-line area instead of inside the document flow.
- Completed typed content is appended after the word finishes instead of flowing naturally behind the existing fake text.
- Styling the current input encourages more patches around the wrong structure.

## Target Behavior

The paper should visually feel like a portrait A4-style document.

It should be scaled large enough to dominate the center area, while still remaining fully visible without scrolling.

The document should look like a mostly prewritten fake office paper with one active blank segment/blank line inside the text flow.

The player should feel like they are completing a fake document, not filling out a website input box.

## Required Technical Direction

The paper UI should not contain any visible `<input>` or `<textarea>` element.

Typing should be captured through browser keyboard events, such as `keydown`.

Keyboard input should update game state.

Game state should control what appears on the paper.

The DOM input element should not be the source of truth.

## Correct Architecture

Use this model:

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

## Paper Rendering Rule

The paper should be rendered as a rectangle/document surface.

The document content should be visually constructed from rendered elements, such as:

- `div`
- `span`
- rectangle/line elements
- skeleton text blocks
- blank segments

The active typing area should appear as a blank segment/blank line inside the fake document flow.

The game should store typed characters in state and render the result visually inside the paper.

## Visual Requirements

Use thin black skeleton text lines.

Skeleton text should feel like real document text, not thick UI blocks.

Word-like chunks should have small gaps.

Gaps should preserve a flowing paragraph feeling, not disconnected floating pieces.

The active typing area should appear between prewritten fake text.

Do not show a giant empty input box.

## Text Flow and Wrapping Requirements

Fake document text should wrap at the paper width.

Typed/completed text should append naturally behind the existing document text flow.

The system should not force each completed word onto a new line.

New lines should only happen when the text naturally reaches the paper width.

If the required target is longer than the current line space, the blank area may expand naturally according to the document’s wrapping rules.

## Fallback Rule

If true inline blank wrapping is hard with the current document generator, do not rewrite the whole document system in this patch.

Implement the closest stable version where the blank visually appears inside the document flow.

Only refactor the generator if necessary and low-risk.

Even in the fallback version, do not return to a visible input box as the final UI.

## Allowed Exception

A hidden/focused technical element may only be used if absolutely required for browser focus or accessibility.

If used, it must not be visible.

It must not control the visual layout.

It must only act as a technical event bridge.

The visible paper UI must still be rendered from game state.

## Restrictions

- Do not show a visible input box.
- Do not rely on a visible `<input>` or `<textarea>` for the paper typing UI.
- Do not patch the current input styling as the final solution.
- Do not create a hidden second visual layer that duplicates a visible input.
- Do not let browser-native input layout decide the document layout.
- Do not make each completed word jump to a separate input line.
- Do not rewrite the whole document generator unless the current structure makes the patch impossible.

## Verification Gate

Before starting Issue 2 or Issue 3, verify that Issue 1 is complete.

Issue 1 is complete only when:

- No visible input or textarea appears inside the paper UI.
- Typing works through keyboard events.
- Typed state is rendered into the fake document visually.
- The paper behaves like a game surface, not a form field.
- The paper looks like a fake A4-style document, not a square input card.
- Fake text is thin, black, and document-like.
- Word gaps feel small and flowing.
- The active typing area appears embedded inside the fake document.
- Typed/completed words continue in the document flow instead of jumping to a new line after every completed word.
- Text flow, blanks, errors, prediction, and completion are rendered from game state.

## Acceptance Criteria

- No visible input or textarea appears inside the paper UI.
- Typing works through keyboard events.
- Typed state is rendered into the fake document visually.
- The paper behaves like a game surface, not a form field.
- The paper looks like a fake A4-style document, not a square input card.
- Fake text is thin, black, and document-like.
- Word gaps feel small and flowing.
- The active typing area appears embedded inside the fake document.
- Typed/completed words continue in the document flow instead of jumping to a new line after every completed word.
- Text flow, blanks, errors, prediction, and completion are rendered from game state.

---

# Issue 2 — Add Done Stamp and Document Transition Animation

## Dependency

Do not implement Issue 2 until Issue 1 has been completed and verified.

This animation should be built on the corrected state-rendered paper UI, not on the old visible-input model.

## Problem

The current completion feedback is too weak and does not create a satisfying “finished document” feeling.

Current problems:

- Done stamp placement is wrong or too detached from the document.
- There is no strong document completion animation.
- The UI does not feel like one completed paper is being replaced by the next paper.

## Target Behavior

When the player completes a document, the game should show a red Done stamp on the paper, then transition to the next document with a paper fly-out/fly-in animation.

This patch should change completion feedback only.

It should not redefine the existing rules for when a document counts as complete.

## Done Stamp Requirements

The Done stamp should:

- Appear inside the paper area.
- Be positioned near the lower-right corner of the document.
- Be red.
- Be rotated 45 degrees.
- Feel like it is stamped on the paper, not floating outside the UI.

## Animation Timing and Flow

The Done stamp should animate for 1 second before the paper transition takes over.

The paper transition should feel quick and suitable for a speedrun game.

The completed paper should fly/slide out to the right side of the UI.

The new paper should fly/slide in from the opposite side using mirrored motion.

The new paper should enter immediately as the old paper exits, creating a busy assembly-line feeling. Do not wait for the old paper to fully disappear before starting the new paper entrance.

If the code needs an exact paper-flight duration and no existing project animation constant exists, define a named/tunable constant instead of scattering magic numbers through the component.

## Animation Requirements

On document completion:

1. Show/animate the red Done stamp for 1 second.
2. The completed document flies/slides out of the right side of the UI.
3. A new document flies/slides in from the opposite side using mirrored motion.
4. The new document entrance begins immediately as the old document exits, like a busy assembly line.
5. The new document becomes the active typing document after it has arrived.

Since the old document exits to the right, the new document should enter from the left.

## Animation Restrictions

- Do not fade the old or new document.
- The document should physically move out of the UI.
- The new document should enter using a matching/symmetrical motion.
- Avoid making the transition feel like a simple content refresh.
- Avoid changing the core document-completion logic.
- Do not make the transition slow, calm, or cinematic; it should feel quick and speedrun-suitable.
- Do not make the new paper wait until the old paper fully disappears before entering.

## Engineering Safety

During the transition, typing input should not corrupt the old or new document state.

## Keyboard Input During Transition

Keyboard input should be locked during the paper transition.

Do not buffer keyboard input during the transition.

Do not apply transition-time keystrokes to the old or new document.

Typing should only resume after the new document has arrived and become the active document.

## Acceptance Criteria

- Completed documents receive a red 45-degree Done stamp inside the paper.
- The Done stamp animates for 1 second before the paper transition takes over.
- The old paper exits to the right.
- The new paper enters from the left using mirrored motion.
- The new paper begins entering immediately as the old paper exits.
- The transition feels quick and suitable for a speedrun game.
- Keyboard input is locked until the new document has arrived and become active.
- The transition makes completion feel physical and satisfying.
- The completion animation does not redefine when a document is considered complete.

---

# Issue 3 — Make Upgrade Effects Match UI Values and Persist Across Documents

## Dependency

Do not implement Issue 3 until Issue 1 has been completed and verified.

Upgrade feedback should be rendered through the corrected state-driven paper UI, not through browser-managed input behavior.

## Problem

Upgrade behavior currently does not match the values shown on the UI.

Current problems:

- Auto Correct fixes all red errors immediately after purchase.
- Word Prediction predicts a fixed hidden length instead of using the displayed upgrade value.
- Upgrade behavior feels like a one-time effect instead of a permanent improvement.

## Core Rule

The upgrade value displayed on the UI is the source of truth.

If the UI says an upgrade has a specific value, the game logic must use that exact value.

Do not use hidden hardcoded values that disagree with the UI.

## Auto Correct Target Behavior

Auto Correct should permanently affect future typing behavior.

It should not fix all red errors immediately on purchase.

Instead, Auto Correct should automatically fix up to the displayed number of errors per document as the player types.

Example:

> Auto Correct: fixes up to 3 errors per document

Then, for each document:

- The first 3 eligible typing errors are automatically fixed as the player types.
- Any additional errors after that remain unfixed.
- When the next document begins, the Auto Correct counter resets for that new document.
- The upgrade remains active permanently after purchase.

## Auto Correct Visual Feedback

When Auto Correct fixes an error, the wrong word/character should remain visibly wrong for 0.5 seconds before being corrected.

Use the current wrong/error visual style that already exists in the game.

After 0.5 seconds, replace the wrong word/character with the corrected version using the current correction/normal visual behavior.

Do not invent new colors, flashes, pop effects, sparkles, sound effects, or upgrade UI changes for this patch.

The goal is to make the upgrade feel active while preserving the current visual language and upgrade UI.

## Auto Correct Restrictions

- Do not fix every error in the document.
- Do not treat Auto Correct as a one-time instant cleanup.
- Do not silently use a hidden number different from the UI value.
- Do not make Auto Correct reduce the total generated errors unless that is already how the current system is designed.
- Do not make Auto Correct silent/invisible.
- Do not invent new color/animation feedback beyond showing the current wrong visual for 0.5 seconds before correction.
- Do not redesign the current upgrade UI.

## Word Prediction Target Behavior

Word Prediction should permanently affect future documents/typing behavior.

It should use the prediction length shown on the UI.

Example:

> Predicts 5 characters

Then prediction should use 5 characters.

## Word Prediction Restrictions

- Do not use a fixed hardcoded prediction length.
- Do not use a hidden value different from the UI.
- Do not make the UI display one value while the actual logic uses another.

## Acceptance Criteria

- Auto Correct only fixes up to the displayed number of errors per document.
- Auto Correct fixes those eligible errors as the player types.
- Auto Correct resets its per-document usage counter when a new document starts.
- Auto Correct remains permanently active after purchase.
- Additional errors beyond the Auto Correct limit remain unfixed.
- Auto Correct shows the wrong word/character as wrong for 0.5 seconds before correction.
- Auto Correct uses the current visual style and upgrade UI instead of inventing new effects.
- Word Prediction uses the exact length shown on the UI.
- Upgrade behavior and UI labels stay synchronized.

---

# Patch Completion / Document Maintenance

After completing the patch, merge the confirmed behavior back into the main project documents if those documents exist in the repo.

Update the relevant source documents, such as:

- SPEC
- RULES
- TESTS
- ARCHITECTURE
- TASKS

Do not leave the patch behavior only in this temporary patch file if the main docs are supposed to stay current.

After merging the behavior into the main docs, move this patch file to a changelog/archive location instead of deleting it.

Suggested archive path:

```txt
/docs/changelog/
```

Do not delete the patch file after implementation.