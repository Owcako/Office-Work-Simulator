# PATCH_TESTS — First Batch Verification Plan

## Purpose

This file defines the tests and verification gates for the first V1 patch batch.

The patch is not complete until all relevant tests pass.

The tests are grouped by issue and must follow the dependency order:

1. Verify Issue 1 first.
2. Only after Issue 1 passes, verify Issue 2 and Issue 3.

---

## Global Verification Gate

Before marking the patch complete, confirm:

- The patch only changes paper interaction/rendering, completion feedback, and upgrade behavior.
- No full economy redesign was introduced.
- No upgrade prices were changed unless required by an existing logic bug.
- No new upgrade types were added.
- No unrelated app layout redesign was introduced.
- Existing document-completion logic was not redefined.
- Patch behavior was merged back into main project docs if those docs exist.
- The patch file was archived instead of deleted.

---

# Issue 1 Tests — Fake Document Paper UI

## Test 1.1 — No Visible Input or Textarea

### Goal
Verify that the visible paper UI is no longer a browser-managed form input.

### Steps
1. Open the game.
2. Inspect the paper UI in the browser devtools.
3. Check the visible paper area.
4. Search for visible `<input>` or `<textarea>` elements inside the paper UI.

### Pass
- No visible `<input>` appears inside the paper UI.
- No visible `<textarea>` appears inside the paper UI.
- The paper is rendered from normal layout elements.

### Fail
- A visible input or textarea still controls the paper typing UI.
- The paper is just a styled input box.

## Test 1.2 — Keyboard Event Input Path

### Goal
Verify that typing updates game state through keyboard events.

### Steps
1. Click/focus the game area if needed.
2. Type several valid characters.
3. Watch the paper update.
4. Confirm typed state appears inside the fake document.

### Pass
- Typing works through keyboard input.
- Typed characters update game state.
- The rendered paper updates from game state.

### Fail
- Browser-native input text is the visible source of truth.
- Typed text appears inside a real visible input field.

## Test 1.3 — Hidden Technical Element Safety

### Goal
Verify that any hidden technical element is only an event bridge.

### Steps
1. Inspect DOM elements related to input/focus.
2. If a hidden input-like element exists, check its role.
3. Confirm it does not visually render the paper text.

### Pass
- Hidden/focused technical element is invisible.
- It does not control paper layout.
- It does not render visible typed text.
- The visible paper is still rendered from game state.

### Fail
- Hidden element duplicates the visible typed text layer.
- Hidden element controls paper layout.
- Hidden element is styled into the paper UI.

## Test 1.4 — A4-Style Paper Surface

### Goal
Verify the paper visually reads as a fake document, not a square input card.

### Steps
1. Open the game at the normal target viewport.
2. Observe the main paper area.
3. Check whether it feels like a portrait document.
4. Confirm it dominates the center area while staying fully visible without scrolling.

### Pass
- Paper feels like a portrait A4-style document.
- Paper is large and central.
- Paper stays fully visible without scrolling.

### Fail
- Paper feels square/card-like.
- Paper looks like a generic input area.
- Paper requires scrolling in the normal target view.

## Test 1.5 — Fake Text Style

### Goal
Verify the fake text matches the intended document feel.

### Steps
1. Observe the fake document text.
2. Check line thickness, color, word gaps, and flow.

### Pass
- Fake text uses thin black skeleton lines.
- Word-like chunks have small gaps.
- Text feels like flowing document text.
- Gaps do not look disconnected or scattered.

### Fail
- Fake text is thick blocky UI.
- Fake text is grey when it should be black.
- Word gaps are large and disconnected.

## Test 1.6 — Embedded Blank Typing Area

### Goal
Verify that the active typing area appears inside the fake document flow.

### Steps
1. Start a document.
2. Find the active typing target.
3. Check whether it appears between fake document text.

### Pass
- The active target appears as a blank segment or blank line inside the fake document.
- The blank feels embedded in the document flow.
- The UI does not show a giant empty typing box.

### Fail
- The player types in a separate visible input box.
- The blank is detached from the document text.
- The blank is a giant empty typing area.

## Test 1.7 — Wrapping and Append Behavior

### Goal
Verify that completed text flows naturally instead of jumping to new lines.

### Steps
1. Type/complete several required words.
2. Observe where completed content appears.
3. Continue until text reaches the paper width.

### Pass
- Completed typed text appends naturally behind the existing document flow.
- New lines happen only when text naturally reaches the paper width.
- The system does not force each completed word onto a new line.

### Fail
- Each completed word jumps to a separate line.
- Text appends only after the word finishes in a detached area.
- Browser-native input layout decides the wrapping.

## Issue 1 Verification Gate

Issue 1 passes only if all of the following are true:

- No visible input or textarea appears inside the paper UI.
- Typing works through keyboard events.
- Typed state is rendered into the fake document visually.
- The paper behaves like a game surface, not a form field.
- The paper looks like a fake A4-style document.
- Fake text is thin, black, and document-like.
- Word gaps feel small and flowing.
- The active typing area appears embedded inside the fake document.
- Typed/completed words continue in the document flow instead of jumping to a new line after every completed word.
- Text flow, blanks, errors, prediction, and completion are rendered from game state.

Do not begin Issue 2 or Issue 3 until this gate passes.

---

# Issue 2 Tests — Done Stamp and Paper Transition

## Dependency Check

Before running Issue 2 tests, confirm Issue 1 passed.

If Issue 1 did not pass, stop and fix Issue 1 first.

## Test 2.1 — Existing Completion Logic Preserved

### Goal
Verify that the patch changes only completion feedback, not the rules for completion.

### Steps
1. Complete a document using the existing intended gameplay path.
2. Confirm completion triggers at the same logical point as before.

### Pass
- Completion triggers when the existing game logic says the document is complete.
- No new completion rule was invented.

### Fail
- The document completes earlier or later because the patch changed completion logic.

## Test 2.2 — Done Stamp Placement and Style

### Goal
Verify the Done stamp matches the locked design.

### Steps
1. Complete a document.
2. Observe the Done stamp.

### Pass
- Stamp appears inside the paper area.
- Stamp is near the lower-right corner of the document.
- Stamp is red.
- Stamp is rotated 45 degrees.
- Stamp feels stamped on the paper, not floating outside the UI.

### Fail
- Stamp appears outside the paper.
- Stamp is not red.
- Stamp is not rotated 45 degrees.
- Stamp floats like a separate UI badge.

## Test 2.3 — Done Stamp Timing

### Goal
Verify the Done stamp animates for 1 second before the paper transition.

### Steps
1. Complete a document.
2. Time the stamp animation before the paper begins transitioning.

### Pass
- Done stamp animation lasts approximately 1 second before paper movement begins.

### Fail
- Paper immediately flies away with no 1-second stamp moment.
- Stamp stays too long and slows down the speedrun feel.

## Test 2.4 — Paper Exit and Entrance Direction

### Goal
Verify old and new paper movement directions.

### Steps
1. Complete a document.
2. Watch the old paper leave.
3. Watch the new paper enter.

### Pass
- Old paper exits to the right.
- New paper enters from the left.
- New paper movement mirrors the old paper movement.

### Fail
- Old paper exits in another direction.
- New paper enters from the wrong side.
- Motions do not mirror each other.

## Test 2.5 — Assembly-Line Overlap

### Goal
Verify the new paper starts entering immediately as the old paper exits.

### Steps
1. Complete a document.
2. Watch the transition timing.

### Pass
- New paper begins entering immediately as old paper exits.
- Transition feels like a busy assembly line.
- New paper does not wait for old paper to fully disappear.

### Fail
- Old paper fully disappears before new paper starts moving.
- Transition feels like a slow replacement or calm cinematic scene.

## Test 2.6 — No Fade

### Goal
Verify paper transition uses movement, not fading.

### Steps
1. Complete a document.
2. Watch old and new paper opacity during transition.

### Pass
- Old paper physically moves out without fading.
- New paper physically moves in without fading.

### Fail
- Old or new paper fades during transition.
- Transition feels like a content refresh instead of physical movement.

## Test 2.7 — Input Locked During Transition

### Goal
Verify transition-time keystrokes do not corrupt state.

### Steps
1. Complete a document.
2. While the stamp/transition is running, press several keys quickly.
3. Wait until the new document is active.
4. Inspect the old and new document state.

### Pass
- Transition-time keystrokes are ignored.
- No transition-time keystrokes appear in the old document.
- No transition-time keystrokes appear in the new document before it becomes active.
- Typing resumes only after the new document has arrived and become active.

### Fail
- Keystrokes typed during transition appear in the old document.
- Keystrokes typed during transition are buffered into the new document.
- Keystrokes corrupt the new document immediately on arrival.

## Issue 2 Verification Gate

Issue 2 passes only if:

- Issue 1 already passed.
- Done stamp is red, 45 degrees, inside the paper, near lower-right.
- Done stamp animates for 1 second.
- Old paper exits right.
- New paper enters left with mirrored motion.
- New paper begins entering immediately as old paper exits.
- No fade is used.
- Transition feels quick and speedrun-suitable.
- Input is locked until the new document has arrived and become active.
- Existing completion logic is unchanged.

---

# Issue 3 Tests — Upgrade Effects

## Dependency Check

Before running Issue 3 tests, confirm Issue 1 passed.

If Issue 1 did not pass, stop and fix Issue 1 first.

## Test 3.1 — Upgrade UI Value Is Source of Truth

### Goal
Verify upgrade logic uses the exact value displayed on the UI.

### Steps
1. Read the displayed Auto Correct value.
2. Read the displayed Word Prediction value.
3. Trigger behavior for each upgrade.
4. Compare actual behavior to displayed values.

### Pass
- Auto Correct uses the displayed per-document error limit.
- Word Prediction uses the displayed prediction length.
- No hidden hardcoded values contradict the UI.

### Fail
- UI displays one value while logic uses another.
- Logic uses a fixed value unrelated to UI.

## Test 3.2 — Auto Correct Is Not Instant Cleanup

### Goal
Verify Auto Correct does not fix all existing errors immediately on purchase.

### Steps
1. Create or reach a state with visible errors.
2. Purchase Auto Correct.
3. Observe whether all errors are instantly removed.

### Pass
- Auto Correct does not instantly clean all errors on purchase.
- Auto Correct acts as an ongoing permanent typing behavior.

### Fail
- Purchasing Auto Correct immediately fixes every visible red error.

## Test 3.3 — Auto Correct Per-Document Limit

### Goal
Verify Auto Correct fixes only up to the displayed number of errors per document.

### Steps
1. Set or observe Auto Correct value, such as 3 errors per document.
2. In one document, intentionally trigger more eligible errors than the displayed limit.
3. Observe which errors are corrected.

### Pass
- First eligible errors up to the displayed limit are auto-corrected.
- Errors beyond the displayed limit remain unfixed.

### Fail
- Auto Correct fixes every error.
- Auto Correct fixes fewer or more errors than the displayed limit without a clear existing rule.

## Test 3.4 — Auto Correct Counter Reset Per Document

### Goal
Verify Auto Correct limit resets for each new document.

### Steps
1. Use up the Auto Correct limit in one document.
2. Complete the document.
3. Start a new document.
4. Trigger eligible errors again.

### Pass
- Auto Correct counter resets on the new document.
- Auto Correct works again up to the displayed limit.

### Fail
- Auto Correct does not reset after a new document starts.
- Auto Correct becomes a one-time purchase effect with no future behavior.

## Test 3.5 — Auto Correct 0.5 Second Wrong Visual

### Goal
Verify Auto Correct remains visibly wrong for 0.5 seconds before correction.

### Steps
1. Trigger an eligible Auto Correct error while the Auto Correct counter has remaining uses.
2. Observe the wrong word/character.
3. Time the delay before correction.

### Pass
- Wrong word/character remains visibly wrong for approximately 0.5 seconds.
- Current wrong/error visual style is used.
- After 0.5 seconds, the text changes to corrected/normal behavior.

### Fail
- Correction is instant with no visible wrong moment.
- Correction is silent/invisible.
- New colors, flashes, sparkles, sounds, or upgrade UI changes are added.

## Test 3.6 — Auto Correct Keeps Current Visual Language

### Goal
Verify Auto Correct does not redesign visuals or upgrade UI.

### Steps
1. Trigger Auto Correct.
2. Inspect visual feedback.
3. Inspect upgrade UI.

### Pass
- Existing wrong/error visual style is used.
- Existing correction/normal visual behavior is used.
- Current upgrade UI remains unchanged.

### Fail
- New colors or animations are invented.
- Upgrade UI is redesigned.
- Extra visual effects or sound effects are added.

## Test 3.7 — Word Prediction Uses UI Length

### Goal
Verify Word Prediction uses the displayed prediction length.

### Steps
1. Read the displayed Word Prediction length.
2. Trigger Word Prediction.
3. Count or inspect the predicted characters.

### Pass
- Prediction length matches the UI value.
- Prediction behavior persists across future documents.

### Fail
- Prediction uses a fixed hidden length.
- Prediction length does not match the UI.
- Prediction stops being active after one document unless that is already part of existing upgrade design.

## Issue 3 Verification Gate

Issue 3 passes only if:

- Issue 1 already passed.
- Auto Correct uses the displayed per-document limit.
- Auto Correct fixes eligible errors as the player types.
- Auto Correct does not instantly clean all errors on purchase.
- Auto Correct counter resets each document.
- Errors beyond the Auto Correct limit remain unfixed.
- Auto Correct shows the wrong word/character as wrong for 0.5 seconds before correction.
- Auto Correct keeps the current visual style and current upgrade UI.
- Word Prediction uses the exact displayed prediction length.
- Upgrade behavior and UI labels stay synchronized.

---

# Final Patch Acceptance Checklist

The patch can be accepted only when all checked items are true:

- [ ] Issue 1 completed first.
- [ ] Issue 1 verification gate passed before Issue 2 or Issue 3 implementation.
- [ ] No visible input or textarea remains in the paper UI.
- [ ] Keyboard input updates state through keydown/event handling.
- [ ] Paper content is rendered from game state.
- [ ] Fake text is thin, black, flowing, and document-like.
- [ ] Active typing blank is embedded inside the fake document flow.
- [ ] Text wraps at paper width.
- [ ] Completed words do not jump to forced new lines.
- [ ] Done stamp is red, 45 degrees, inside paper, lower-right.
- [ ] Done stamp animates for 1 second.
- [ ] Old paper exits right.
- [ ] New paper enters left immediately with mirrored motion.
- [ ] No fade is used.
- [ ] Input is locked and not buffered during transition.
- [ ] Auto Correct uses displayed UI value.
- [ ] Auto Correct fixes up to the displayed number of errors per document.
- [ ] Auto Correct displays wrong text for 0.5 seconds before correction.
- [ ] Auto Correct keeps current visual style and upgrade UI.
- [ ] Word Prediction uses displayed UI length.
- [ ] No unrelated economy, price, upgrade, completion-rule, or layout redesign was introduced.
- [ ] Main docs were updated if they exist.
- [ ] Patch file was archived, not deleted.

---

# Suggested Automated Test Coverage

If automated tests are available, add tests for:

- No visible input or textarea in the paper component.
- Keydown updates typing state.
- Typing state renders into paper output.
- Completion triggers stamp state before transition state.
- Input lock ignores keydown during transition.
- Auto Correct usage counter caps per document.
- Auto Correct counter resets on new document.
- Word Prediction uses value from upgrade state/UI source.

If automated visual tests are available, add screenshots for:

- Default paper state.
- Active blank inside document flow.
- Done stamp state.
- Mid-transition old/new paper state.
- Auto Correct wrong-before-corrected state.
