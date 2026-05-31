# UI — Additions and Modified Rules

## Relationship to Previous Harness Instructions

This document extends the previous `UI.md` from the Harness Instructions pack.

Apply these additions after reading the previous Harness Instructions.

Where this document conflicts with the previous `UI.md`, this document wins. Where this document is silent, keep the previous UI rules.

## Ribbon Rule

The ribbon starts empty.

Do not add decorative Word/Office buttons that do nothing.

Only implemented current document utility actions may appear in the ribbon.

Current ribbon buttons:

- Text Expansion
- Template Libraries

AI Structure is automatic and does not appear as a ribbon button.

## Ribbon Button Availability

A ribbon button may be visible but disabled until it reaches its typed-letter unlock point.

Default behavior:

```txt
Locked/unavailable: visible but disabled after upgrade is owned
Available: enabled after required typed-letter count is reached
Used up: disabled after all uses are consumed for the current document
```

The UI should make the button state simple and readable.

## Fake Line Redesign

Normal fake words should look like rounded blocks:

```txt
rounded left edge + rounded right edge
```

Partial/halved fake words should look damaged:

```txt
rounded left edge + square right edge
```

This visual difference is required. Partial words must not be only a hidden number penalty.

## Template Chunk Visual

Template Libraries inserts yellow bonus chunks.

These chunks should visually relate to the existing Autocorrect yellow/corrected chunks.

They should be clearly bonus inserted content, not normal black skeleton text.

## AI Structure Visuals

Before automatic fix, structured/numbered documents should be able to show:

- one fake wide long heading line at the top
- thin short fake lines at the top-right corner of the paper
- numbered fake lines below

After about `0.1s` / `100ms`, AI Structure auto-fixes the document.

After AI Structure auto-fixes the document, it should look like the normal paragraph-style fake document again.

The delay should feel like a fast Word-style auto-format correction, not a slow animation.

## Progress Bar Overflow

Progress above 100% must be visible.

Use:

```txt
normal progress bar = 0% to 100%
golden overflow bar/segment = progress above 100%
```

The golden overflow should feel like bonus productivity, not an error.

## Completion Feedback

If a ribbon action completes the document instantly, the player should still see clear completion feedback:

- document reaches completion
- payout updates
- DONE stamp or completion animation appears
- new document arrives according to the existing document flow

## UI Boundary

Do not turn the paper into a real editor.

Do not use real text selection, input boxes, contenteditable, real paragraphs, or real file editing.

All document content remains fake visual blocks.


## Previous Transition Design

Keep the previous Harness Instructions for DONE stamp, paper movement, and document transition feel.

Do not redesign the document transition animation in this pack.

## Sound Boundary

No sounds/audio are included in this pass.
