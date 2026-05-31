# AGENTS.md — Random Office Work Game Agent Entry

## Purpose

This is the entry point for AI coding agents working on the random office work game.

Read this file before writing code.

The goal is to build a small React playable prototype of a fake productivity tycoon game where the player types fake documents, earns money, buys utilities/employees, and turns meaningless work into an absurd productivity machine.

---

## Required Reading Order

Read these documents in order before implementing:

1. `Design Brief.md` — product intent, target audience, scope, and core joke.
2. `Game Systems.md` — mechanics, upgrades, economy, document scaling, and employee rules.
3. `Technology Stack.md` — architecture, allowed stack, runtime loop, debug panel, tests, and build order.
4. `UI.md` — layout, visual behavior, player understanding, and screen progression.
5. `Rules.md` — non-negotiable implementation guardrails.
6. `Test.md` — acceptance tests, debug-panel tests, and regression checklist.

Do not start coding after reading only one document.

---

## Document Relationship

This Additions Pack extends the previous `Office Work Simulator Harness Instructions` pack.

Read the previous Harness Instructions first, then read this Additions Pack second.

Use this rule:

```txt
Previous Harness Instructions = base contract
This Additions Pack = override layer
```

Where this Additions Pack conflicts with the previous Harness Instructions, this Additions Pack wins.

Where this Additions Pack is silent, the previous Harness Instructions remain active.

Do not treat this Additions Pack as a standalone replacement.

---

## Non-Negotiable Product Boundary

Build a fake productivity tycoon game.

Do not build a real text editor, real office app, platformer, map game, character RPG, real file manager, or operating system utility.

The current playable loop must make this clear:

```txt
Type fake files
-> Complete files
-> Earn money
-> Buy utilities/employees
-> Produce faster
-> Continue into endless fake productivity scaling
```

---

## Current Scope Update

Text Expansion, Template Libraries, and AI Structure are inside current scope.

Build them as part of the current playable loop.

Do not leave them as future-only systems.

Current scope includes:

- core fake typing loop
- document completion and payout
- Word Prediction
- Autocorrect
- Employees as idle-income/count growth
- Text Expansion
- Template Libraries
- AI Structure
- visible progress overflow
- required debug controls and tests

Current scope excludes:

- Management
- Office Chaos
- Full Automation
- hard ending screen
- complex employees
- real document editor behavior
- fake unused ribbon buttons
- sounds/audio

---

## Allowed Stack

Use only:

- React
- Vite
- Chakra UI
- Vitest for written/unit tests
- normal CSS only where Chakra UI does not cover a needed style

Do not add Redux, Zustand, React Router, Tailwind, Phaser, Three.js, GSAP, other UI libraries, other animation libraries, backend services, or UI testing libraries for the prototype.

Use the default Vite React template.

The engineer may improvise simple folder organization for the prototype, but the boundary must remain clear:

```txt
Game State
Game Engine / Actions
React UI
```

---

## Current Scope Defaults

Use these defaults unless the design owner explicitly changes them.

### Language

Use English only.

Do not use Chinese or bilingual labels in the prototype.

### Ending

The game should continue into endless play.

Do not build a hard ending screen.

The full game may add a deliberate ending later.

### Employees

Employees only provide idle income and increase the employee count.

Do not make employees visibly complete documents, type into the paper, or directly change document progress.

### Office Chaos and Bloat

Do not implement Office Chaos, Management, hard ending, or full automation.

Do not add random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or clutter not connected to implemented systems.

Bloat is limited to intended implemented upgrade buttons, readable ribbon growth, money growth, employee count growth, and visible feedback from implemented systems.

### Design

Design may be improvised inside the UI/UX boundaries.

Do not lock exact design tokens yet.

Use Chakra UI defaults and simple CSS adjustments where useful, but keep the visual identity closer to a fake PDF/Word-style productivity app than a modern SaaS dashboard.

---

## Current Ribbon Rules

The ribbon starts empty.

Do not add fake existing Office/Word buttons that do nothing.

Current ribbon buttons:

- Text Expansion
- Template Libraries

AI Structure is automatic and must not be implemented as a ribbon button.

Ribbon buttons are tied to real mechanics only.

A ribbon button should become usable during a document when the player reaches its unlock condition.

Default unlock condition uses the scaling formula:

```txt
Button_Unlock_Ratio = max(0.10, 0.50 - (Upgrade_Level - 1) * 0.05)
Button_Unlock_Letters = ceil(Required_Input_Letters * Button_Unlock_Ratio)
Ribbon_Button_Available = Typed_Input_Letters >= Button_Unlock_Letters
```

Interpretation:

```txt
Level 1 unlocks at 50% typed input
Level 2 unlocks at 45% typed input
Level 3 unlocks at 40% typed input
Minimum unlock point is 10%
```

A ribbon upgrade action can complete the document if it pushes progress to 100% or above.

---

## Current Upgrade Rules

### Text Expansion

Text Expansion repairs partial fake words.

Rules:

- partial/halved fake words appear after the relevant threshold
- one missing letter equals one decreased unit
- each missing letter deducts 1% progress
- Text Expansion is a ribbon button
- each upgrade level adds one use per document
- button unlocks during the document based on typed input count
- one click repairs all currently partial fake words in the document
- repair also applies to newly typed partial words already present at the moment of click
- after a use is spent, that use cannot be used again in the same document
- repaired missing letters restore progress
- restored/bonus progress can push progress above 100%

Visual rule:

- normal fake word chunks have rounded left and rounded right edges
- partial fake word chunks have rounded left edge and square right edge

### Template Libraries

Template Libraries are a bonus mechanic, not a problem-repair mechanic.

Rules:

- Template Libraries is a ribbon button
- it inserts yellow bonus chunks into the document
- yellow chunks should feel similar to existing autocorrect/corrected chunks
- it uses a finished-document-count snapshot from the latest Template Libraries purchase/upgrade
- the snapshot is not live
- each upgrade level adds one use per document
- button unlocks during the document based on typed input count
- each press adds visual fake text and increases progress by the added letter count
- use simple 1:1 progress for now: 1 added template letter = +1 progress percentage point
- bonus progress can push progress above 100%

Snapshot rule:

```txt
Template_Added_Letters = Finished_Document_Count_At_Latest_Template_Purchase_Or_Upgrade
```

Example:

```txt
Player finished 18 documents.
Player buys or upgrades Template Libraries.
Template adds 18 letters per use.

Player later reaches 30 finished documents.
Template still adds 18 letters until Template Libraries is upgraded again.

Player upgrades Template Libraries at 30 finished documents.
Template now adds 30 letters per use.
```

### AI Structure

AI Structure is automatic.

Do not create an AI Structure ribbon button.

Rules:

- numbered/structured documents can appear after the relevant threshold
- chance increases over time
- numbered documents use real number prefixes such as `1.`, `2.`, `3.`
- numbered documents do not require the player to manually type newlines
- newline and number prefixes are automatically generated while typing
- AI Structure automatically converts numbered/structured documents into normal paragraph-style fake documents after about `0.1s` / `100ms`
- it rechunks the document into the older fake paragraph look
- it can increase available typed letters according to the balancing rules in `Game Systems.md`
- there is no manual penalty choice for ignoring AI Structure, because the fix is automatic
- the delay should feel like a fast Word-style auto-format correction

Visual rule for numbered/structured documents:

- add one fake wide long heading line near the top
- add thin short lines in the top-right corner of the document
- add numbered fake lines below
- after AI Structure applies, the document should return to normal paragraph-style fake lines

---


## Current System Interaction Rules

Use these rules when the additions interact with Word Prediction and Autocorrect from the previous Harness Instructions.

- Text Expansion and Template Libraries can both be used on the same document.
- Fast progress stacking is allowed.
- Word Prediction always generates full word/chunk output.
- Word Prediction must not generate partial/damaged output.
- Template Libraries always inserts full yellow bonus chunks.
- Template chunks must not become partial/damaged chunks.
- Text Expansion restores partial words into full words first.
- After a word becomes full, existing Autocorrect behavior may apply according to the previous Harness Instructions.
- Do not autocorrect a word while it is still partial.


## Current Completion Rules

A document completes when either:

```txt
Progress >= 100%
```

or:

```txt
Typed_Input_Letters >= Required_Input_Letters
```

This means documents can submit even if progress is below 100% when available required typing is finished.

Progress directly affects payout.

Below 100% progress reduces payout.

Above 100% progress increases payout.

Progress can exceed 100%.

Overflow progress must be visible and must affect payout.

Use a golden overflow bar or golden overflow segment for progress above 100%.

---


## Previous Harness References

Keep the previous Harness Instructions for these systems unless this Additions Pack explicitly changes them:

- fake input / state-driven document rendering
- existing Word Prediction behavior
- existing Autocorrect behavior
- existing DONE stamp and document transition behavior
- existing employee idle-income behavior

The previous document transition design stays. Do not redesign it in this pack.

No sounds/audio are included in this pass.

A later detailed document may fully restate the older referenced behaviors. For now, reference the previous Harness Instructions.

## Document Scaling Formula

Use this staged scaling formula unless `Game Systems.md` explicitly overrides it:

```txt
If Documents_Completed <= 10:
    Required_Input_Units = 10 + Documents_Completed * 2

If Documents_Completed > 10 and Documents_Completed <= 25:
    Required_Input_Units = 30 + (Documents_Completed - 10) * 3

If Documents_Completed > 25:
    Required_Input_Units = 75 + (Documents_Completed - 25) * 5
```

Do not replace this with a flat formula unless the design owner explicitly changes it.

---

## Debug Panel Requirement

Build the debug panel described in `Technology Stack.md` and test it using `Test.md`.

The debug panel is not player-facing UI, but it is required for efficient prototype testing.

Debug controls must support forcing or inspecting the new upgrade states where applicable, including:

- force unlock Text Expansion
- force unlock Template Libraries
- force unlock AI Structure
- force next document type: normal
- force next document type: partial-word document
- force next document type: numbered/structured document
- force progress near 100%
- force progress overflow
- inspect required input letters
- inspect typed input letters
- inspect current progress
- inspect ribbon action availability
- inspect remaining ribbon uses for the current document

---

## Implementation Rules

- Keep game state, engine/actions, and React UI separate.
- Do not update React state once per raw keydown.
- Use a keypress buffer plus `requestAnimationFrame`.
- The engine owns fake word generation, progress, line wrapping, completion, payout, upgrades, ribbon actions, document types, progress overflow, and employees.
- React UI renders state and sends user actions.
- Do not use `contenteditable`.
- Do not use real typed text as document content.
- Do not rely on browser text wrapping for fake document structure.
- Use explicit fake line and fake word/chunk objects.
- Important changes must be visible to the player.
- A hidden number change is not enough.
- Do not implement decorative systems before the functional mechanic exists.
- Do not create fake buttons that do not perform implemented actions.

---

## Testing Rules

Use Vitest for written/unit tests of pure logic only.

Do not add UI testing libraries for the prototype.

Manual end-to-end testing is defined in `Test.md`.

Before claiming a feature is done, verify:

- pure logic tests pass where applicable
- debug controls can force the relevant state
- manual acceptance tests pass
- state changed correctly
- UI showed the change
- player can understand what happened
- feature did not violate current scope
- feature did not violate fake productivity app identity
- feature preserved State / Engine / UI separation

Specific current-scope test coverage must include:

- Text Expansion repairs partial words and restores progress
- Template Libraries inserts yellow bonus chunks and adds progress from the snapshot value
- AI Structure automatically converts numbered/structured documents
- ribbon starts empty except implemented mechanics
- AI Structure does not appear as a ribbon button
- document completes at 100% progress
- document also completes when typed input reaches required input letters
- progress overflow appears visually and affects payout
- employees remain idle-income/count only
- excluded systems are not accidentally implemented
- system interactions resolve full words before Autocorrect
- Word Prediction and Template output are full chunks, not partial chunks
- AI Structure conversion waits about 100ms before auto-fixing
- no sounds/audio are added

If a feature works internally but the player cannot feel it, mark it as `Needs Refinement`.
