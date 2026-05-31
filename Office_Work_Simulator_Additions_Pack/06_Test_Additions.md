# Test — Additions

## Relationship to Previous Harness Instructions

This document extends the previous `Test.md` from the Harness Instructions pack.

Run the previous Harness tests first, then add these tests.

Where these tests contradict previous tests, these tests take priority.

## Required New Tests

Add these tests to the current scope test plan.

---

# Text Expansion Ribbon Action

## Purpose

Verify that Text Expansion repairs partial fake words, restores progress, consumes uses, and can complete a document.

## Steps

1. Unlock Text Expansion through progression or debug controls.
2. Force or reach a document with partial fake words.
3. Confirm partial fake words have rounded left edges and square right edges.
4. Type until the Text Expansion button reaches its unlock input point.
5. Confirm the Text Expansion button becomes enabled.
6. Click Text Expansion.
7. Confirm all current partial words become full rounded words.
8. Confirm progress increases by 1% per restored missing letter.
9. Confirm one Text Expansion use is consumed.
10. If progress reaches 100% or more, confirm the document completes exactly once.

## Pass Conditions

- partial words are visually distinct
- button availability depends on typed input and upgrade level
- all current partial words are fixed by the click
- restored letters restore progress
- uses are consumed correctly
- completion happens once

---

# Template Libraries Ribbon Action

## Purpose

Verify that Template Libraries inserts yellow bonus chunks using a snapshot value.

## Steps

1. Unlock Template Libraries through progression or debug controls.
2. Buy or upgrade Template Libraries.
3. Record the finished document count at purchase/upgrade.
4. Type until the Template Libraries button reaches its unlock input point.
5. Confirm the Template Libraries button becomes enabled.
6. Click Template Libraries.
7. Confirm a yellow bonus chunk appears in the document.
8. Confirm progress increases 1:1 using the snapshot value from latest purchase/upgrade.
9. Complete more documents without upgrading Template Libraries.
10. Confirm the old snapshot value remains unchanged.
11. Upgrade Template Libraries again.
12. Confirm the snapshot value updates to the new finished document count.

## Pass Conditions

- yellow bonus chunk appears visibly
- progress increases 1:1 with `Template_Added_Letters`
- snapshot value is not live
- uses per document equal Template Libraries level
- completion can be triggered by the bonus if progress reaches 100%

---

# AI Structure Automatic Fix

## Purpose

Verify that AI Structure automatically fixes numbered/structured documents without a ribbon button.

## Steps

1. Unlock AI Structure through progression or debug controls.
2. Force or reach a numbered/structured document.
3. Confirm the generated structured layout can include:
   - wide fake heading line
   - thin short top-right fake lines
   - numbered fake lines
4. Confirm the numbered/structured layout is visible briefly.
5. Confirm AI Structure automatically converts the document into normal paragraph-style fake document layout after about `0.1s` / `100ms`.
6. Confirm no AI Structure ribbon button appears.
7. Continue typing and confirm normal completion behavior still works.

## Pass Conditions

- numbered/structured document type exists
- AI Structure auto-fixes it after a very short visible delay
- no manual AI Structure button appears
- line wrapping and completion still work after conversion

---

# Progress Overflow and Payout

## Purpose

Verify that progress above 100% is visible and affects payout.

## Steps

1. Use Word Prediction, Autocorrect, Text Expansion, or Template Libraries to push progress above 100%.
2. Confirm the normal progress bar fills to 100%.
3. Confirm overflow progress appears as a golden overflow bar or segment.
4. Complete the document.
5. Confirm payout uses the full progress percentage, not a clamped 100% value.

## Pass Conditions

- progress is not invisibly clamped
- golden overflow is visible
- payout includes overflow progress

---

# Alternate Completion Trigger

## Purpose

Verify that documents can complete by progress or by typed input letters.

## Steps

1. Start a normal document.
2. Reach 100% progress before typing all required input letters.
3. Confirm the document completes exactly once.
4. Start another document where available typed content ends below 100% progress.
5. Type until `Typed_Input_Letters >= Required_Input_Letters`.
6. Confirm the document completes exactly once even if progress is below 100%.

## Pass Conditions

- completion triggers at 100% progress
- completion also triggers at required typed letters
- completion never triggers repeatedly for the same document

---

# Ribbon Scope Protection

## Purpose

Verify that the ribbon follows scope boundaries.

## Steps

1. Start a new run.
2. Confirm the ribbon starts empty.
3. Unlock Text Expansion.
4. Confirm Text Expansion appears as an implemented button.
5. Unlock Template Libraries.
6. Confirm Template Libraries appears as an implemented button.
7. Unlock AI Structure.
8. Confirm AI Structure does not appear as a ribbon button.
9. Confirm no fake unused office buttons appear.

## Pass Conditions

- ribbon starts empty
- only implemented ribbon actions appear
- AI Structure remains automatic
- no decorative fake buttons are added

---

# System Interaction Rules

## Purpose

Verify that the new upgrades interact correctly with Word Prediction and Autocorrect from the previous Harness Instructions.

## Steps

1. Create or force a document with partial words and existing Autocorrect behavior available.
2. Confirm partial words are resolved to full words before Autocorrect applies.
3. Trigger Word Prediction and confirm predicted output is full word/chunk output, not partial output.
4. Trigger Template Libraries and confirm yellow bonus chunks are full chunks, not partial chunks.
5. Use Text Expansion and Template Libraries on the same document.
6. Confirm both actions can affect progress in the same document.

## Pass Conditions

- Autocorrect does not run on still-partial words
- full-word resolution happens before Autocorrect behavior
- Word Prediction output is never partial/damaged
- Template output is never partial/damaged
- Text Expansion and Template Libraries can both be used on the same document

---

# Sound Boundary

## Purpose

Verify that sounds/audio were not added in this pass.

## Pass Conditions

- no Web Audio API implementation is required
- no sound files are required
- no upgrade chime, typing sound, or completion sound is required


# Required Debug Controls

Add debug support for testing:

- unlock Text Expansion
- unlock Template Libraries
- unlock AI Structure
- force next normal document
- force next partial-word document
- force next numbered/structured document
- force progress near 100%
- force overflow progress
- trigger Text Expansion if available
- trigger Template Libraries if available

The debug panel is required for development completion, not optional polish.
