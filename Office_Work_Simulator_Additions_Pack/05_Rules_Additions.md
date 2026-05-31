# Rules — Additions and Boundary Reinforcement

## Relationship to Previous Harness Instructions

This document extends the previous `Rules.md` from the Harness Instructions pack.

Apply these additions after reading the previous Harness Instructions.

Where this document conflicts with the previous `Rules.md`, this document wins. Where this document is silent, keep the previous boundary rules.

## Current Scope Additions

These systems are now current scope:

- Text Expansion
- Template Libraries
- AI Structure

Do not treat them as future notes.

## Still Out of Scope

Do not implement:

- Management
- Office Chaos
- Full Automation
- hard ending screen
- complex employee AI
- employee document completion
- random chaos popups
- fake ribbon buttons with no real function
- real document editing
- sounds/audio

## Ribbon Rules

The ribbon starts empty.

Only implemented actions may appear.

Allowed ribbon buttons in current scope:

- Text Expansion
- Template Libraries

AI Structure must not appear as a ribbon button because it is automatic.

## Text Expansion Rule

Text Expansion fixes partial fake words.

One missing letter is one decreased unit.

Each missing letter deducts 1% progress.

When Text Expansion is used:

- restore all current partial words
- restore progress by 1% per missing letter restored
- consume one use
- check completion

Partial words must use rounded left edge and square right edge.

## Template Libraries Rule

Template Libraries is a bonus tool, not a problem solver.

When used:

- insert a yellow bonus chunk
- add progress using the snapshotted finished document count at latest Template Libraries purchase/upgrade
- use 1:1 progress: 1 snapshotted letter = +1 progress percentage point
- consume one use
- check completion

Template Libraries uses per document equal its upgrade level.

## AI Structure Rule

AI Structure is automatic.

It does not create a ribbon button.

Numbered/structured documents may appear after threshold and increase in chance over time.

AI Structure automatically converts numbered documents back into normal paragraph-style fake documents after a very short delay of about `0.1s` / `100ms`.

Structured document visuals before fix may include:

- wide fake heading line
- thin short top-right fake lines
- numbered fake lines below


## System Interaction Rules

- Text Expansion and Template Libraries can both be used on the same document.
- Word Prediction always outputs full word/chunk content, not partial content.
- Template Libraries always inserts full yellow bonus chunks, not partial chunks.
- Text Expansion restores partial words into full words first.
- After a word is full, Autocorrect may apply according to the previous Harness Instructions.
- Do not autocorrect a word while it is still partial.

## Completion Rule

A document completes when either:

```txt
Progress >= 100%
```

or:

```txt
Typed_Input_Letters >= Required_Input_Letters
```

Completion must happen exactly once per document.

## Overflow Rule

Progress can exceed 100%.

Overflow progress must be visible with a golden overflow bar/segment.

Overflow progress must affect payout.

Do not clamp progress invisibly at 100%.

## Testing Rule

A feature is not complete until:

- the engine state changes correctly
- the UI shows the change clearly
- the relevant Vitest pure logic tests pass
- the manual acceptance test passes
- the feature does not violate the current scope boundaries

If a mechanic works internally but has no visible player feedback, it is not done.


## Previous Harness Reference Rule

Keep the previous Harness Instructions for fake input rendering, existing Autocorrect behavior, existing Word Prediction behavior, DONE stamp behavior, and document transition feel unless this Additions Pack explicitly changes the behavior.

Do not redesign the previous document transition in this pack.
