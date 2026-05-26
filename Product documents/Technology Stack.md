# Goal

Build the week-one React prototype for the random office work game.

The prototype proves this loop:

```txt
Type random keys -> generate fake document text -> complete document -> earn money -> buy upgrades/employees -> produce faster
```

This TSD only defines technical decisions needed to build the prototype correctly. The larger game vision, audience, humor, and economy direction live in the Design Brief and Game Systems docs.

---

# Locked Technical Decisions

- Use React + Vite for the prototype.
- Do not use Phaser for this prototype.
- Treat the game as a fake productivity app, not a traditional game scene.
- Keep game data, game actions, and UI rendering separate.
- Do not update React state once per raw keypress.
- Use a keypress buffer plus `requestAnimationFrame`.
- Fake document text is not real text.
- Fake document text is word-separated skeleton blocks.
- Fake words are generated while typing, not fully pre-generated as a fixed pattern.
- The engine handles word completion and line wrapping.
- The DOM renders explicit line objects.
- The browser must not decide fake document line wrapping.
- Use CSS transform for zoom/camera effects.
- Do not convert the document to an image.

---

# Project Setup

Use the default Vite React template:

```txt
npm create vite@latest -- --template react
```

Allowed implementation stack:

- React
- Vite
- Chakra UI
- Vitest for written/unit tests
- normal CSS only where Chakra UI does not cover a needed style

Do not add:

- Redux
- Zustand
- React Router
- Tailwind
- Phaser
- Three.js
- GSAP
- other UI libraries
- other animation libraries
- backend services
- UI testing libraries

Use no additional state management library for the prototype.

Use React refs for mutable runtime values where useful, and use React state only for render snapshots or UI state where appropriate.

Use Chakra UI for base components and layout. Use normal CSS for fake editor visuals that Chakra does not naturally cover.

Default folder structure may be improvised for the prototype, but preserve the architectural boundary:

```txt
Game State
Game Engine / Actions
React UI
```

---

# Architecture

Use three layers:

```txt
Game State
    Stores money, document, upgrades, employees, UI values.

Game Actions / Engine
    Changes state through rules.

React UI
    Displays state and sends input/actions to the engine.
```

React components should not contain the core rules for typing, wrapping, payout, or upgrades. Components should mostly render what the engine gives them.

---

# Core State

Minimum prototype state:

```js
const game_state = {
    money: 0,
    documents_completed: 0,

    document: {
        progress: 0,
        required_input_units: 10,
        typed_input_units: 0,
        lines: [],
        active_word: null
    },

    upgrades: {
        word_prediction: { level: 0 },
        autocorrect: { level: 0 }
    },

    employees: {
        count: 0,
        productivity: 10,
        tick_timer: 0
    },

    ui: {
        zoom: 1
    }
}
```

Derived values such as upgrade prices, payout, and progress percentage should be calculated from state instead of duplicated when possible.

---

# Keyboard Input

Raw keyboard input should go into a mutable buffer.

```txt
keydown -> input_buffer.pending_keypresses += 1
requestAnimationFrame -> apply pending keypresses to game state
```

Ignore keys that are not normal typing input:

```txt
Shift, Ctrl, Alt, Meta, Tab, Escape, Arrow keys, Backspace, Enter, Function keys
```

For V1, ignore held-key repeats:

```js
if (event.repeat) return
```

Reason: the intended action is keyboard smashing, not holding one key forever.

---

# Game Loop

Use `requestAnimationFrame` as the runtime tick.

Each frame should:

```txt
Read buffered keypresses
Apply typing input
Update document progress
Update employee timer
Update temporary effects if needed
Dispatch one state update
```

React should render the latest state after the engine applies the frame update.

---

# Fake Document Engine

The fake document is made of explicit lines and fake word blocks:

```txt
Document
    Line
        Fake_Word
        Fake_Word
        Fake_Word
    Line
        Fake_Word
        Fake_Word
```

The player is not typing real letters. Each valid keypress adds one input unit to the current fake word.

```txt
Keypress
    -> active word grows
    -> document progress increases
    -> if active word reaches target length, commit word
    -> if next word does not fit current line, create new line
```

Fake words should have varied target lengths:

```txt
Min_Word_Units = 2
Max_Word_Units = 9
```

A fake word width is based on its input units:

```txt
Word_Width = Units * Width_Per_Unit
```

Suggested first values:

```txt
Width_Per_Unit = 6-9 px
Space_Width = 6-10 px
Max_Line_Width = around 520 px
```

Randomness happens when the word is created. Word widths should not change randomly on every render.

---

# Line Wrapping Contract

The engine owns wrapping.

```txt
If Current_Line_Width + Next_Word_Width + Space_Width > Max_Line_Width:
    Start_New_Line()
Else:
    Add_Word_To_Current_Line()
```

React renders the result:

```jsx
{document.lines.map(line => (
    <div className="fake-line" key={line.id}>
        {line.words.map(word => (
            <span
                className="fake-word"
                key={word.id}
                style={{ width: word.width }}
            />
        ))}
    </div>
))}
```

The line should not auto-wrap in CSS:

```css
.fake-line {
    display: flex;
    gap: 6px;
    white-space: nowrap;
}
```

---

# Document Progress and Completion

Progress formula for V1:

```txt
Progress_Gain_Per_Input = 100 / Required_Input_Units
```

On completion:

```txt
progress reaches 100%
    -> calculate payout
    -> add money
    -> increase documents completed
    -> show DONE feedback
    -> create next document
    -> increase required input units
```

Prototype required input scaling:

```txt
If Documents_Completed <= 10:
    Required_Input_Units = 10 + Documents_Completed * 2

If Documents_Completed > 10 and Documents_Completed <= 25:
    Required_Input_Units = 30 + (Documents_Completed - 10) * 3

If Documents_Completed > 25:
    Required_Input_Units = 75 + (Documents_Completed - 25) * 5
```

Use this staged formula for the prototype. Do not replace it with a flat formula unless the design owner explicitly changes it.

---

# Upgrade System

Upgrades are repeatable.

Shared upgrade price formula:

```txt
Next_Price = round(Base_Price * Price_Growth ^ Level)
```

Purchase rule:

```txt
If Money >= Next_Price:
    Money -= Next_Price
    Level += 1
```

V1 upgrade lines:

```txt
Word Prediction
Autocorrect
```

## Word Prediction

Adds bonus fake input after short typing streaks.

```txt
Every 3 player keypresses:
    Add 1 + Word_Prediction_Level bonus input units
```

Visual direction: ghost fake word blocks briefly appear before becoming solid.

## Autocorrect

Handles fake red error words.

V1 can be simple:

```txt
Some fake words can have status: error
Autocorrect level reduces error penalty
Higher level can turn corrected errors into payout bonus
```

Word status options:

```txt
normal
error
corrected
bonus
```

---

# Employee System

Employees are repeatable purchases.

For the prototype, employees generate idle money only. They do not directly complete documents, type into the paper, or change document progress.

V1 employee formula:

```txt
Employee_Price = round(100 * 1.08 ^ Employees_Count)
```

Idle output:

```txt
Every 5 seconds:
    Money += Employees_Count * Employee_Productivity
```

Do not build complex worker AI for V1.

At high counts, employees can be shown as clusters instead of one DOM node per worker.

---

# Debug Panel

Build a toggleable debug panel for prototype testing.

The debug panel is not player-facing UI, but it is required for testing.

Controls:

- Add $1000
- Complete current document instantly
- Add 10 employees
- Buy +1 level of each implemented upgrade
- Set employee count to 100
- Reset all game state

Toggle:

- Prefer the backtick key.
- A hidden button is acceptable as a fallback.

Debug panel behavior:

- It must not appear as normal player-facing UI.
- It must not change the normal player flow unless opened.
- Each debug action must use the same engine/state logic as normal gameplay where possible.
- Reset must clear money, document state, progress, upgrades, employees, timers, and temporary UI effects.

Testing for this panel is defined in `Test.md`.

---

# Zoom / Camera

Use CSS transform on a DOM camera layer.

```txt
transform: translate(Camera_X, Camera_Y) scale(Zoom)
```

Zoom is only a visual/camera effect. It must not affect fake document wrapping.

Suggested use:

```txt
Early game: zoom 1.0
Mid game: zoom 0.9
Late game/demo escalation: zoom 0.75
```

Do not convert the fake document into an image. The document must stay DOM/CSS so fake words, errors, stamps, and upgrades can animate individually.

---

# V1 Scope

Build only:

- React/Vite app with Chakra UI.
- Central game state.
- Buffered keyboard input.
- `requestAnimationFrame` game loop.
- Procedural fake word typing.
- Engine-owned line wrapping.
- Document completion and payout.
- Money display.
- Word Prediction upgrade.
- Autocorrect upgrade.
- Repeatable employee purchase.
- Employee idle money.
- Basic zoom support.
- Basic DONE/completion feedback.
- Required debug panel.
- Vitest written/unit tests for pure logic.

Do not build yet:

- Template Libraries.
- AI Structure.
- Text Expansion.
- Management.
- Office Chaos.
- Hard ending screen.
- Full endless mode tuning beyond the prototype's continuing play loop.
- Real file access.
- Real text editor behavior.
- Phaser/canvas scene.

---

# Build Order

1. Static fake productivity app layout.
2. Keyboard input buffer.
3. Fake document engine.
4. Document completion and payout.
5. Generic repeatable upgrade system.
6. Word Prediction.
7. Autocorrect.
8. Employees and idle income.
9. Required debug panel.
10. Basic zoom/completion polish.
11. Vitest written/unit tests for pure logic.

---

# Definition of Done

The prototype is done when:

- The player can press random keys to generate word-separated fake document text.
- The fake document uses explicit engine-generated lines.
- Documents can reach 100% and complete.
- Completing a document gives money.
- The player can buy repeatable upgrades.
- Word Prediction changes typing/progress speed.
- Autocorrect affects fake error words or payout penalties.
- Employees can be bought repeatedly.
- Employees generate idle money.
- Zoom works through CSS transform.
- The game feels like a fake productivity app, not a sprite game.
---

# Testing

Use Vitest for written/unit tests of pure game logic.

Good Vitest targets:

- required input scaling formula
- upgrade price calculation
- purchase success/failure logic
- document completion logic
- employee idle income calculation
- invalid key filtering logic where isolated

Do not add UI testing libraries for the prototype.

Manual end-to-end testing is defined in `Test.md`.

---

# Patch 1 Technical Updates

These behavior details are now part of the V1 implementation contract:

- The paper UI is rendered from game state with normal layout elements, not a visible input or textarea.
- Browser keydown events feed the typing buffer; the visible paper is only a game surface.
- The active typing target appears inside the fake document flow.
- Completed documents first show a Done stamp for 1 second.
- After the stamp, the old paper exits right while the new paper enters from the left immediately.
- Keyboard input is ignored while the paper is stamping or moving.
- Word Prediction uses the same prediction amount displayed in the upgrade UI.
- Auto Correct fixes only its displayed number of errors per document, waits 0.5 seconds before showing the correction, and resets that counter on each new document.
