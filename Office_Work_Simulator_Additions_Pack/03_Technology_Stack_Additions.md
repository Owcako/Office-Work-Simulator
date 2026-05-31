# Technology Stack — Additions and Modified Contracts

## Relationship to Previous Harness Instructions

This document extends the previous `Technology Stack.md` from the Harness Instructions pack.

Apply these additions after reading the previous Harness Instructions.

Where this document conflicts with the previous `Technology Stack.md`, this document wins. Where this document is silent, keep the previous architecture and engine/UI separation rules.

## New Engine State Requirements

The engine must support these document/action concepts:

```txt
Document_Type:
- normal
- partial_word
- numbered_structure

Fake_Word_Status:
- normal
- partial
- bonus

Ribbon_Action:
- Text Expansion
- Template Libraries
```

AI Structure is not a ribbon action.

## Fake Word Model Patch

Fake words must be explicit objects, not raw text.

Recommended shape:

```txt
FakeWord = {
    id,
    fullLength,
    visibleLength,
    missingLetters,
    status,
    visualStyle
}
```

Where:

```txt
status = normal | partial | bonus
visualStyle = rounded | partialSquareRight | yellowBonus
```

## Progress Engine Patch

Progress must allow values below, equal to, and above 100%.

Do not clamp progress to 100% internally.

Recommended derived values:

```txt
Normal_Progress = min(Progress, 100)
Overflow_Progress = max(0, Progress - 100)
```

The UI uses `Normal_Progress` for the normal bar and `Overflow_Progress` for the golden overflow bar/segment.

Payout uses the full progress value.

## Completion Contract Patch

Submit a document when either condition is true:

```txt
Progress >= 100
```

or:

```txt
Typed_Input_Letters >= Required_Input_Letters
```

Completion must happen once per document, not repeatedly.

## Ribbon Contract Patch

The ribbon starts empty.

Only implemented actions may appear.

Current ribbon actions:

- Text Expansion
- Template Libraries

Each ribbon action should have:

```txt
id
label
upgradeLevel
usesRemainingThisDocument
availableAtTypedLetters
enabled
```

Button availability is based on the shared unlock formula:

```txt
Button_Unlock_Ratio = max(0.10, 0.50 - (Upgrade_Level - 1) * 0.05)
Button_Unlock_Letters = ceil(Required_Input_Letters * Button_Unlock_Ratio)
```

## Text Expansion Engine Contract

The engine must support partial fake words.

When partial words are generated:

```txt
missingLetters > 0
status = partial
visualStyle = partialSquareRight
Progress -= missingLetters * 1%
```

When Text Expansion is used:

```txt
for each partial word in current document:
    restore visibleLength to fullLength
    Progress += missingLetters * 1%
    missingLetters = 0
    status = normal
    visualStyle = rounded

consume one Text Expansion use
check completion
```

## Template Libraries Engine Contract

Template Libraries stores a snapshot value at purchase/upgrade time:

```txt
Template_Added_Letters = Finished_Document_Count
```

When Template Libraries is used:

```txt
create yellow bonus fake chunk
add visual bonus chunk to document
Progress += Template_Added_Letters
consume one Template Libraries use
check completion
```

Template progress is 1:1 for this pass:

```txt
1 Template_Added_Letter = +1 progress percentage point
```


## Cross-System Interaction Contract

Implement interaction order like this:

```txt
1. Generate document/fake word state.
2. Apply partial-word damage if the document uses partial words.
3. When a partial word becomes full, resolve it to normal/full state first.
4. After the word is full, allow existing Autocorrect behavior to run if applicable.
5. Word Prediction output is always full output.
6. Template Libraries output is always full yellow bonus output.
```

Text Expansion and Template Libraries must be independent actions and can both be used on the same document.

Do not let Word Prediction or Template Libraries create partial/damaged chunks.

## AI Structure Engine Contract

The document generator must support a numbered/structured document type.

A structured document should include:

- fake wide heading line
- thin short top-right lines
- numbered fake lines

After the AI Structure threshold, numbered document chance increases over time.

If AI Structure is active and a numbered/structured document appears:

```txt
show numbered/structured layout
wait about 100ms
convert automatically into normal paragraph-style fake document layout
re-chunk words randomly
restore normal available progress potential
```

No user click is required.

The delay is intentionally very short. It exists so the player can feel the Word-style auto-format transformation.

AI Structure must not create a ribbon button.

## Debug Panel Additions

Add debug controls for:

- unlock Text Expansion
- unlock Template Libraries
- unlock AI Structure
- force next document type: normal
- force next document type: partial-word
- force next document type: numbered/structured
- force current progress near 100%
- force progress overflow above 100%
- trigger Text Expansion if available
- trigger Template Libraries if available

## Unit Test Additions

Add pure logic tests for:

- button unlock ratio formula
- uses per document equals upgrade level
- Text Expansion restores missing letters and progress
- Template Libraries uses snapshot value, not live document count
- progress can exceed 100%
- completion triggers once when progress reaches 100%
- completion triggers once when typed required letters are reached
- AI Structure auto-converts numbered documents without ribbon action
