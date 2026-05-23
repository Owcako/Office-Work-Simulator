# AGENTS.md — Random Office Work Game Agent Entry

## Purpose

This is the entry point for AI coding agents working on the random office work game.

Read this file before writing code.

The goal is to build a small React prototype of a fake productivity tycoon game where the player types fake documents, earns money, buys utilities/employees, and turns meaningless work into an absurd productivity machine.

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

## Non-Negotiable Product Boundary

Build a fake productivity tycoon game.

Do not build a real text editor, real office app, platformer, map game, character RPG, real file manager, or operating system utility.

The prototype must make this loop clear:

```txt
Type fake files
-> Complete files
-> Earn money
-> Buy utilities/employees
-> Produce faster
-> Continue into endless fake productivity scaling
```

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

## Prototype Defaults

Use these defaults unless the design owner explicitly changes them.

### Language

Use English only.

Do not use Chinese or bilingual labels in the prototype.

### Ending

The prototype should continue into endless play.

Do not build a hard ending screen for the prototype.

The full game may add a deliberate ending later.

### Employees

Prototype employees only provide idle income and increase the employee count.

Do not make employees visibly complete documents, type into the paper, or directly change document progress.

### Office Chaos and Bloat

Do not implement Office Chaos in the prototype.

Do not add random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or clutter not connected to implemented systems.

Prototype bloat is limited to intended upgrade buttons, readable ribbon growth, money growth, employee count growth, and visible feedback from implemented systems.

### Design

Prototype design may be improvised inside the UI/UX boundaries.

Do not lock exact design tokens yet.

Use Chakra UI defaults and simple CSS adjustments where useful, but keep the visual identity closer to a fake PDF/Word-style productivity app than a modern SaaS dashboard.

---

## Document Scaling Formula

Use this staged scaling formula:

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

---

## Implementation Rules

- Keep game state, engine/actions, and React UI separate.
- Do not update React state once per raw keydown.
- Use a keypress buffer plus `requestAnimationFrame`.
- The engine owns fake word generation, progress, line wrapping, completion, payout, upgrades, and employees.
- React UI renders state and sends user actions.
- Do not use `contenteditable`.
- Do not use real typed text as document content.
- Do not rely on browser text wrapping for fake document structure.
- Use explicit fake line and fake word objects.
- Important changes must be visible to the player.
- A hidden number change is not enough.

---

## Testing Rules

Use Vitest for written/unit tests of pure logic only.

Do not add UI testing libraries for the prototype.

Manual end-to-end testing is defined in `Test.md`.

Before claiming a feature is done, verify:

- state changed correctly
- UI showed the change
- player can understand what happened
- feature did not violate prototype scope
- feature did not violate fake productivity app identity
- feature preserved State / Engine / UI separation

If a feature works internally but the player cannot feel it, mark it as `Needs Refinement`.
