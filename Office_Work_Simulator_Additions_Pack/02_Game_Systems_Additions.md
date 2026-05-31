# Game Systems — Additions and Modified Rules

## Relationship to Previous Harness Instructions

This document extends the previous `Game Systems.md` from the Harness Instructions pack.

Apply these additions after reading the previous Harness Instructions.

Where this document conflicts with the previous `Game Systems.md`, this document wins. Where this document is silent, keep the previous rules.

## Current Scope Promotion

Promote these systems into current scope:

- Text Expansion
- Template Libraries
- AI Structure

Do not promote these systems:

- Management
- Office Chaos
- Full Automation
- hard ending screen

## Ribbon Action Model

The ribbon starts empty.

Only real implemented document actions may appear in the ribbon.

Current ribbon buttons:

- Text Expansion
- Template Libraries

AI Structure is automatic and must not create a ribbon button.

## Ribbon Button Unlock Rule

For ribbon actions, the button becomes available after the player has typed at least half of the current document's required input letters.

Default formula:

```txt
Button_Unlock_Ratio = max(0.10, 0.50 - (Upgrade_Level - 1) * 0.05)
Button_Unlock_Letters = ceil(Required_Input_Letters * Button_Unlock_Ratio)
```

Interpretation:

- Level 1: button unlocks at 50% typed input.
- Each additional upgrade level makes the button unlock 5% earlier.
- Minimum unlock point is 10% typed input.

This supports the desired transition toward clicker-style play.

## Uses Per Document Rule

For ribbon actions:

```txt
Uses_Per_Document = Upgrade_Level
```

Each upgrade purchase adds one use per document.

Examples:

```txt
Level 1 = 1 use per document
Level 2 = 2 uses per document
Level 3 = 3 uses per document
```


## System Interaction Rules

Use these rules when new upgrades interact with Word Prediction and Autocorrect from the previous Harness Instructions.

- Text Expansion and Template Libraries can both be used on the same document.
- Fast progress stacking is allowed because the game should move toward quick productivity chaos later.
- Word Prediction always generates full word/chunk output. It must not generate partial/damaged words.
- Template Libraries always inserts full yellow bonus chunks. Template chunks must not become partial/damaged words.
- Text Expansion restores partial words into full words first.
- After a word is full, existing Autocorrect behavior may apply according to the previous Harness Instructions.
- A word should not be treated as partial and autocorrected at the exact same moment. Resolve the word to full first, then run Autocorrect behavior.

## Completion Rule

A document submits when either condition is true:

```txt
Progress >= 100%
```

or:

```txt
Typed_Input_Letters >= Required_Input_Letters
```

This means a document can submit even below 100% if the player has typed the required available input.

## Progress and Payout Rule

Progress directly affects payout.

```txt
Payout = Base_Document_Payout * (Progress_Percentage / 100)
```

Examples:

```txt
80% progress = 80% payout
100% progress = normal payout
130% progress = 130% payout
```

Progress can exceed 100% through bonus systems.

Progress above 100% must be visible using a golden overflow bar or golden overflow segment.

---

# Text Expansion

## Problem

After the threshold, some fake words become partial/halved words.

Partial words represent missing content in the fake document.

Each missing letter deducts progress immediately.

```txt
Progress_Penalty = Missing_Letter_Count * 1%
```

One missing letter equals one decreased unit.

## Visual Rule

Normal fake word block:

```txt
rounded left edge + rounded right edge
```

Partial fake word block:

```txt
rounded left edge + square right edge
```

The square right edge is the visual signal that the word is incomplete.

## Action

Text Expansion appears as a ribbon button after the upgrade is unlocked.

The button becomes available according to the shared ribbon button unlock rule.

## Effect

When clicked, Text Expansion fixes all currently partial words in the current document.

This includes partial words that appeared earlier and newly typed partial words created before the click.

After a Text Expansion use is consumed, that use cannot be reused in the same document.

## Progress Effect

For each restored missing letter:

```txt
Progress += 1%
```

If restored progress pushes the document to 100% or above, the document can auto-complete.

If restored progress pushes above 100%, the extra progress contributes to payout and appears as golden overflow.

## Scaling Defaults

Use these as balancing defaults:

```txt
Text Expansion unlock threshold: existing document threshold, or 10 completed documents if no threshold exists
Partial word count after unlock: 1 partial word, then +1 partial word every 3 completed documents
Partial missing letters per word: random 1 to 3 letters, capped so the visible word still has a readable left block
Uses per document: Text_Expansion_Level
Button unlock ratio: shared ribbon button unlock rule
```

---

# Template Libraries

## Purpose

Template Libraries is a bonus upgrade, not a problem-solving upgrade.

It gives the player extra document progress through template-like inserted content.

## Action

Template Libraries appears as a ribbon button after the upgrade is unlocked.

The button becomes available according to the shared ribbon button unlock rule.

## Effect

When clicked, Template Libraries inserts a yellow bonus chunk into the current document.

The yellow chunk should visually relate to the existing Autocorrect yellow/corrected chunks.

## Added Letters Rule

Template Libraries uses a snapshot value.

```txt
Template_Added_Letters = Finished_Document_Count_At_Latest_Template_Purchase_Or_Upgrade
```

This value is not live.

Example:

```txt
Finished documents = 18
Player buys/upgrades Template Libraries
Template_Added_Letters = 18

Player later reaches 30 finished documents
Template_Added_Letters remains 18 until the next Template Libraries upgrade
```

## Progress Effect

When Template Libraries inserts a yellow chunk:

```txt
Progress += Template_Added_Letters
```

Use a simple 1:1 rule for now:

```txt
1 added template letter = +1 progress percentage point
```

The inserted chunk also appears visually inside the document.

If the progress reaches 100%, the document can complete.

If the progress exceeds 100%, the overflow contributes to payout and appears as golden overflow.

## Scaling Defaults

Use these as balancing defaults:

```txt
Template Libraries unlock threshold: existing document threshold, or 20 completed documents if no threshold exists
Uses per document: Template_Libraries_Level
Button unlock ratio: shared ribbon button unlock rule
Template chunk amount: snapshot finished document count at latest purchase/upgrade
Visual style: yellow bonus chunk
```

---

# AI Structure

## Problem

After the threshold, some documents can appear as structured/numbered documents.

Example concept:

```txt
1. fake words
2. fake words
3. fake words
```

The number markers are real numbers. The fake words remain fake word blocks.

These documents have lower available typed content, so they can submit below 100% progress if not fixed.

## Spawn Chance

Numbered/structured document chance increases over time after the threshold.

Default formula:

```txt
Numbered_Document_Chance = min(0.60, 0.10 + Completed_Documents_After_AI_Threshold * 0.03)
```

Interpretation:

- Starts at 10% chance after threshold.
- Increases by 3% for each completed document after threshold.
- Caps at 60% chance.

## Structured Layout Visuals

A structured/numbered document should generate with:

- one fake wide long heading line at the top
- thin short fake lines at the top-right corner of the document
- numbered fake lines below

## AI Structure Behavior

AI Structure is purchased/upgraded in the upgrade sidebar.

AI Structure does not create a ribbon button.

When AI Structure is active and a numbered/structured document appears, it automatically fixes the document.

Timing rule:

- show the numbered/structured layout briefly
- after about `0.1s` / `100ms`, convert it automatically
- this should feel like a quick Word-style auto-format correction
- no player click is required

The automatic fix should:

- convert the numbered format into the older normal paragraph fake document format
- re-chunk fake words randomly
- restore the document toward normal available progress
- remove the need for manual newline typing

## Completion Behavior

Structured documents follow the shared completion rule:

```txt
Submit when Progress >= 100%
```

or:

```txt
Submit when Typed_Input_Letters >= Required_Input_Letters
```

## Scaling Defaults

Use these as balancing defaults:

```txt
AI Structure unlock threshold: existing document threshold, or 30 completed documents if no threshold exists
Numbered document chance: increases over time using the default chance formula
Numbered document available letters before fix: 50% of normal required letters
AI Structure Level 1: restores numbered documents to normal paragraph format with 100% potential progress
Higher AI Structure levels: can improve bonus progress/payout later, but not required for current implementation
```
