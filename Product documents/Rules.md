# Rules.md — Random Office Work Game Implementation Rules

## Purpose

These rules are mandatory for implementation.

The detailed project docs explain the game. This file exists to stop implementation drift during AI coding.

If another document gives design detail, follow it only if it does not violate these rules.

---

## Source-of-Truth Priority

If documents overlap or conflict, use this order:

1. `Design Brief.md` decides product intent, audience, scope, and the core joke.
2. `Technology Stack.md` decides architecture, V1 implementation, and technical boundaries.
3. `Game Systems.md` decides mechanics, upgrade rules, economy formulas, scaling, and progression.
4. `UI.md` decides layout, visual feedback, screen progression, and player understanding.
5. `Rules.md` decides non-negotiable guardrails.
6. `Test.md` decides whether implementation is acceptable.

Do not treat all documents as equal when there is a conflict.

---

## Core Product Rule

Build a fake productivity tycoon game.

Do not build:

- a real text editor
- a real office app
- a real file manager
- a real operating system utility
- a platformer
- a map game
- a character RPG
- a Phaser/canvas game scene for V1

The intended loop is:

```txt
Type fake files
-> Complete files
-> Earn money
-> Buy utilities/employees
-> Produce faster
-> The screen becomes an absurd productivity machine
```

The surface is funny fake productivity. The deeper joke is that the player optimizes meaningless work until the system becomes more important than the work.

---

## Scope Rule

Finish the V1 core loop before building future systems.

### V1 may include

- React/Vite app with Chakra UI
- fake productivity app layout
- central game state
- buffered keyboard input
- `requestAnimationFrame` game loop
- fake document engine
- engine-owned line wrapping
- document progress and completion
- money reward
- repeatable upgrade system
- Word Prediction
- Autocorrect
- repeatable employee hiring
- employee idle money
- money feedback
- document completion feedback
- employee counter feedback
- basic zoom/camera effect if needed
- required debug panel
- Vitest written/unit tests for pure logic

### Do not build yet

- real file access
- real document saving
- native Windows integration
- real text editing
- `contenteditable`
- Phaser/canvas scene
- complex worker AI
- Template Libraries
- Text Expansion
- AI Structure
- Management
- Office Chaos
- hard ending screen
- full endless mode tuning beyond the prototype's continuing play loop

Future systems may be planned, but they must not block the V1 loop.

---

## Allowed Stack Rule

Use only:

- React
- Vite
- Chakra UI
- Vitest for written/unit tests
- normal CSS only where Chakra UI does not cover a needed style

Do not add Redux, Zustand, React Router, Tailwind, Phaser, Three.js, GSAP, other UI libraries, other animation libraries, backend services, or UI testing libraries for the prototype.

Use the default Vite React template.

Default folder structure may be improvised for the prototype, but State / Engine / UI boundaries must remain clear.

---

## Resolved Prototype Defaults

Use these defaults unless the design owner explicitly changes them.

- Language: English only. Do not use Chinese or bilingual labels in the prototype.
- Ending: prototype continues into endless play. Do not build a hard ending screen for the prototype.
- Full game ending: may be considered later.
- Employees: idle income and count only. Employees do not visibly complete documents, type into the paper, or directly change document progress in the prototype.
- Office Chaos: not implemented in the prototype.
- Bloat: no random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or unrelated clutter. Prototype bloat is limited to intended upgrade buttons, readable ribbon growth, money growth, employee count growth, and visible feedback from implemented systems.
- Design: prototype design may be improvised within UI boundaries. Exact design tokens are deferred until after the core loop works.

---

## Document Scaling Rule

Use this staged formula for the prototype:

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

## Architecture Rule

Use three layers:

```txt
Game State
Game Engine / Actions
React UI
```

### Game State

Stores values such as:

- money
- documents completed
- current document data
- upgrade levels
- employee count
- UI feedback state

### Game Engine / Actions

Owns gameplay rules:

- input application
- fake word generation
- line wrapping
- progress calculation
- document completion
- payout calculation
- upgrade purchase
- employee hiring
- employee idle ticks

### React UI

Only displays state and sends user actions.

React components must not own the core rules for typing, wrapping, payout, upgrades, or employees.

---

## Input Rule

Do not update React state once per raw keydown.

Use this boundary:

```txt
keydown -> mutable input buffer -> requestAnimationFrame -> engine applies input -> one state update
```

Ignore non-typing keys:

```txt
Shift, Ctrl, Alt, Meta, Tab, Escape, Arrow keys, Backspace, Enter, Function keys
```

For V1, ignore held-key repeats:

```txt
if event.repeat, ignore it
```

The intended action is keyboard smashing, not holding one key forever.

---

## Fake Document Rule

The document is fake.

Do not use real typed text as document content.

Do not use `contenteditable`.

Do not make a real editor.

Do not rely on browser text wrapping.

The fake document model must be:

```txt
Document
  Line
    Fake_Word
    Fake_Word
    Fake_Word
  Line
    Fake_Word
```

The engine must create explicit line objects and fake word objects.

React renders the engine result.

---

## Line Wrapping Rule

The engine owns wrapping.

Allowed:

```txt
Engine checks current line width.
Engine decides whether next fake word fits.
Engine starts a new line when needed.
React renders line objects.
```

Not allowed:

```txt
CSS decides gameplay line wrapping.
Browser text flow decides fake document structure.
Zoom changes line breaks.
React component calculates wrapping rules directly.
```

Zoom/camera effects must be visual only. They must not change fake document layout logic.

---

## Upgrade Rule

Upgrades are repeatable systems, not one-time checklist items.

Use shared upgrade structure:

```txt
name
level
base_price
price_growth
effect_per_level
unlock_condition
```

Use shared purchase logic:

```txt
if money >= next_price:
    money -= next_price
    level += 1
```

Do not build each upgrade as a totally separate hardcoded system.

Buying an upgrade must visibly affect the game. A hidden number change is not enough.

---

## Word Prediction Rule

Word Prediction should make typing feel faster.

It should add bonus fake input after short player typing streaks.

It must not break:

- fake word generation
- engine-owned line wrapping
- document progress
- document completion
- one-completion-per-document rule

It should have visible feedback, such as ghost skeleton words or another clear effect.

---

## Autocorrect Rule

Autocorrect should turn a visible document problem into value or reduced penalty.

Fake errors may appear as error-status fake words.

Autocorrect must not look like real browser spellcheck.

Autocorrect must have visible feedback, such as red errors shaking, disappearing, turning corrected, or turning bonus-colored.

A hidden payout change is not enough.

---

## Employee Rule

Employees are repeatable purchases.

For the prototype, employees generate idle money and increase the employee count only.

Do not make employees visibly complete documents, type into the paper, or directly change document progress in the prototype.

Do not build complex worker AI in the prototype.

The employee count must be clearly visible in the bottom employee counter.

At high counts, optimize display. Do not render hundreds of expensive individual employee nodes unless there is a deliberate optimized representation.


---

## UI Rule

The screen is the game world.

The UI is not just menus around a game. The fake app interface is the game.

Required feeling:

```txt
Clean fake editor
-> utility bloat
-> employee empire
-> automation chaos
```

Important changes must be visible:

- typing creates fake text
- progress bar fills
- document completion has feedback
- money gain has feedback
- upgrade purchase has feedback
- employee hire updates the bottom counter
- automation or idle production becomes noticeable

---

## Humor and Language Rule

The game targets players who may not be strong at English.

Do not rely on:

- long English jokes
- clever file names
- paragraph-heavy comedy
- text-heavy tutorials

Use:

- icons
- numbers
- progress bars
- stamps
- motion
- absurd employee counts
- screen bloat
- visible automation

The joke should be understandable visually.

---

## First-Minute Rule

The player must understand the core action within the first minute.

The game should start inside the fake editor, but the first paper must tell the player what to do:

```txt
Press any letter key to start working.
```

After the first valid keypress:

- instruction disappears
- fake text appears
- progress starts filling

Do not drop the player into a blank fake editor with no clue.

---

## Feedback Completion Rule

A feature is incomplete if it only works internally.

A feature is complete only when:

- state changes correctly
- UI shows the change clearly
- the player can understand what happened
- the feature supports the fake productivity tycoon feeling

This rule applies especially to:

- money
- document completion
- upgrades
- Word Prediction
- Autocorrect
- employees
- idle income
- visual progression

---

## Testing Rule

Use Vitest for written/unit tests of pure logic only.

Do not add UI testing libraries for the prototype.

Before claiming a feature is done, test the relevant flows in `Test.md`.

Minimum required checks:

- Does the core state change correctly?
- Does the UI display the change?
- Does the player understand the change?
- Does this violate V1 scope?
- Does this violate the fake productivity app identity?
- Does this keep game state, engine, and UI separated?

If a feature passes internally but fails player understanding, mark it as `Needs Refinement`.

---

## No Silent Assumption Rule

Do not silently invent major behavior.

If the docs do not specify a major behavior, use the smallest implementation that supports the V1 loop.

Examples:

- If employee behavior is unclear, use prototype idle money and employee count only.
- If a future system is mentioned, do not implement it unless promoted into V1.
- If a UI detail is open, use a simple readable default.
- If a mechanic would require real editor behavior, do not add it.

---

## Final Build Rule

The prototype is successful only if this chain is clear:

```txt
I press keys.
The fake file fills.
The file completes.
I earn money.
I buy utilities and employees.
The system produces faster.
The fake productivity app becomes an absurd office machine.
```

If the chain is unclear, the implementation needs refinement even if the code technically works.

---

## Patch 1 Rules

These rules are now part of the V1 guardrails:

- Do not solve paper interaction with a visible input or textarea.
- The visible paper must be state-rendered fake document UI.
- The active typing blank must appear inside the document flow where possible.
- Completion feedback must not change the completion rule.
- During stamp and paper transition states, keyboard input must be ignored instead of buffered.
- Word Prediction logic must use the same prediction value shown to the player.
- Auto Correct must not instantly clean all errors on purchase.
- Auto Correct must fix only its displayed per-document limit and reset that usage count on each new document.
- Auto Correct must show the existing wrong/error visual for 0.5 seconds before correction.
