# Test.md — Office Work Simulator Tests

## Purpose

This document tells the engineer or AI coding agent how to test the game end to end.

The project should not be tested only as isolated UI pieces. The main risk is a boundary failure:

```txt
Player input -> Input buffer -> Game engine -> Game state -> React UI -> Player understanding
```

A feature is not done just because a number changes internally. A feature is done only when the correct state changes, the UI shows the change, and the player understands what happened.

---

# Source Documents and Authority

Use this test document together with the project docs.

## Source-of-truth order

If documents overlap or conflict, use this order:

1. `Design Brief.md` decides product intent, target audience, scope, and the core joke.
2. `Technology Stack.md` decides technical architecture, prototype implementation boundaries, debug panel, Vitest tests, and engine/UI contracts.
3. `Game Systems.md` decides mechanics, upgrade rules, economy formulas, scaling direction, and progression logic.
4. `UI.md` decides layout, visual feedback, screen progression, and player understanding.
5. `Rules.md` decides non-negotiable implementation guardrails.
6. `Test.md` decides whether the implemented game is acceptable.


## Core interpretation

The game is a fake productivity tycoon. It is not a real editor, real office app, real file manager, platformer, map game, or character RPG.

The intended player chain is:

```txt
Press random keys
-> fake document fills
-> document completes
-> money appears
-> player buys utilities and employees
-> the system produces faster
-> the fake productivity app becomes an absurd office machine
```

---

# Test Result Labels

## Successful

A flow is successful when:

- the mechanic works without blocking bugs
- the correct game state changes
- the UI shows the result clearly
- the player can understand what happened without developer explanation
- the feature supports the fake productivity tycoon feeling
- the implementation stays inside V1 boundaries

## Needs Refinement

A flow needs refinement when:

- the mechanic technically works but feels unclear
- the player cannot tell what changed
- feedback is weak, late, hidden, or confusing
- the feature only works in one narrow case
- the screen becomes cluttered before the player understands the loop
- the implementation drifts toward future scope too early

## Failed

A flow fails when:

- the player is blocked
- the game crashes or freezes
- the player cannot complete the basic loop
- money, progress, document count, upgrades, or employees desync
- a V1 feature depends on an out-of-scope system
- the implementation violates `Rules.md`

---

# Test Priority Labels

## V1 Required

Must pass before the prototype is accepted.

## V1 Refinement

Should be checked during polish, but does not block the first playable prototype unless it damages understanding.

## Future / Post-V1

Useful for later systems, but should not force the engineer to build future features now.

## Debug-only

Used to test faster with temporary dev controls. These controls should not appear in the final demo unless intentionally kept in a developer mode.

---

# Boundary Test Map

| Boundary | Main Failure Risk | Required Result |
|---|---|---|
| Product intent | Game becomes a real editor or generic website | Game remains a fake productivity tycoon |
| Scope | Future systems are built before core loop works | V1 loop is finished first |
| Input | Wrong keys count, held keys exploit game | Only valid input becomes fake work |
| Buffer | React updates once per raw keydown | Input is buffered and applied by frame loop |
| Engine | UI owns game rules | Engine owns typing, wrapping, payout, upgrades |
| Document model | Browser wraps text or real text is used | Engine creates explicit fake line/word objects |
| State | UI and state desync | State is the source for rendered values |
| Feedback | Hidden numbers change with no player feedback | Important changes are visible |
| Upgrade | Upgrades are one-off hardcoded systems | Upgrades use shared repeatable structure |
| Employee | Employees become complex AI too early | V1 employees are repeatable idle money producers |
| UI | UI becomes a menu around the game | Screen itself is the game world |
| Testing | Code runs but player does not understand | Feature is incomplete until understandable |

---

# V1 Required End-to-End Tests

## Launch and First Instruction

**Priority:** V1 Required

### Flow

1. Launch the game.
2. Confirm the player starts inside the fake productivity editor.
3. Confirm the paper shows: `Press any letter key to start working.`
4. Press one valid letter key.
5. Confirm the instruction disappears.
6. Confirm fake skeleton text appears.
7. Confirm the progress bar starts filling.

### Successful if

- the player is not dropped into a blank editor with no clue
- the first valid key teaches the core action
- the player can infer `Press keys -> Fill document`

### Needs refinement if

- the instruction is hidden or looks like normal fake text
- the first keypress produces no visible change
- the player may think this is a real text editor
- a separate start menu is added without explicit approval

---

## Valid Keyboard Input

**Priority:** V1 Required

### Flow

1. Press normal letter keys.
2. Press number keys if allowed.
3. Press punctuation keys if allowed.
4. Confirm each valid input becomes fake document progress.
5. Confirm fake words grow or commit correctly.
6. Confirm the cursor follows the active fake word.

### Successful if

- valid input adds fake input units
- the player is not typing meaningful real text
- fake skeleton words visibly appear from player input
- progress increases consistently

### Needs refinement if

- input feels unrelated to fake text
- fake text appears randomly without connection to typing
- the cursor is unclear
- progress updates but the document does not visibly change

---

## Invalid Keyboard Input and Held-Key Repeats

**Priority:** V1 Required

### Flow

Press these keys:

```txt
Shift, Ctrl, Alt, Meta, Tab, Escape, Arrow keys, Backspace, Enter, Function keys
```

Then hold a normal key down.

### Successful if

- ignored keys do not add progress
- held-key repeats are ignored for V1
- browser shortcuts do not break the layout
- the player cannot exploit the game by holding one key forever

### Needs refinement if

- modifier keys add fake input
- holding a key floods the input buffer
- Backspace or Enter makes the game feel like a real editor
- Tab moves focus away in a confusing way

---

## Input Buffer and Frame Loop

**Priority:** V1 Required

### Flow

1. Rapidly press many keys for 30 seconds.
2. Confirm keypresses go into a buffer.
3. Confirm the game loop applies pending input.
4. Confirm React state is not updated once per raw keydown.
5. Confirm the game remains responsive.

### Successful if

- fast typing/key smashing does not freeze the game
- state updates are batched through the engine/frame loop
- input feels responsive
- normal-play keypresses are not noticeably lost

### Needs refinement if

- UI stutters heavily during fast input
- React rerenders aggressively per keydown
- the buffer and displayed document fall out of sync
- input feels delayed enough to damage the core action

---

## Fake Word Generation

**Priority:** V1 Required

### Flow

1. Type until several fake words appear.
2. Confirm fake words have varied lengths.
3. Confirm fake words are created while typing.
4. Confirm word widths stay stable after creation.

### Successful if

- the document looks like word-separated skeleton text
- word widths do not randomly change on every render
- fake text feels like a visual document, not one solid bar
- the player can see the document filling

### Needs refinement if

- text looks like real typed text
- text is stored as meaningful player input
- words flicker or resize unpredictably
- skeleton lines do not look document-like

---

## Engine-Owned Line Wrapping

**Priority:** V1 Required

### Flow

1. Type until the first line fills.
2. Confirm the engine starts a new line when the next word cannot fit.
3. Confirm the DOM renders explicit line objects.
4. Confirm CSS does not auto-wrap fake words.
5. Test zoom if implemented and confirm wrapping does not change.

### Successful if

- the engine owns line wrapping
- each line contains explicit fake word objects
- browser text wrapping does not decide fake document layout
- zoom/camera effects do not change wrapping logic

### Needs refinement if

- CSS auto-wraps the words
- zoom changes line breaks
- words overflow the paper in normal play
- React UI calculates gameplay wrapping rules directly

---

## Document Progress and Completion Trigger

**Priority:** V1 Required

### Flow

1. Start a fresh document.
2. Type valid keys until progress reaches 100%.
3. Confirm progress reaches completion cleanly.
4. Confirm completion triggers once and only once.
5. Confirm progress is clamped or displayed cleanly at 100%.
6. Repeat with Word Prediction enabled if available.

### Successful if

- progress gain is consistent
- the progress bar clearly connects typing to document completion
- completion never gets stuck at 99%
- completion does not trigger twice in the same frame

### Needs refinement if

- progress jumps unpredictably
- completion triggers multiple times
- bonus input can push completion into a broken state
- progress fills but document does not complete

---

## Document Completion End-to-End

**Priority:** V1 Required

### Flow

1. Complete a document.
2. Confirm DONE feedback appears.
3. Confirm payout is calculated.
4. Confirm money increases.
5. Confirm document count increases.
6. Confirm transaction feedback appears near money display.
7. Confirm document counter feedback appears.
8. Confirm old paper completes or slides away.
9. Confirm new paper appears.
10. Confirm progress resets to 0.
11. Confirm next document requirement increases.

### Successful if

- completion feels obvious and satisfying
- money and document count update correctly
- new document appears without confusing the player
- the player understands `Completed file -> Earned money -> New file`

### Needs refinement if

- the document resets with no visible completion moment
- money changes silently
- the new document appears too abruptly
- the player cannot tell whether completion happened

---

## Money Display and Transaction Feedback

**Priority:** V1 Required

### Flow

1. Complete a document.
2. Confirm money increases.
3. Confirm `+ money` feedback appears near the money overlay.
4. Buy an upgrade or employee.
5. Confirm money decreases.
6. Confirm displayed money matches actual state.

### Successful if

- money is always visible
- gain/loss is understandable
- feedback appears briefly, floats/fades, then disappears
- the player connects file completion to reward

### Needs refinement if

- money only changes as a hidden number
- transaction feedback overlaps badly or stays forever
- money display updates late
- player misses the reward loop

---

## Generic Repeatable Upgrade Purchase

**Priority:** V1 Required

### Flow

For each V1 upgrade card:

1. Confirm the card shows name, level, short effect, next price, and buy button.
2. Try buying when unaffordable.
3. Earn enough money.
4. Buy the upgrade.
5. Confirm money decreases.
6. Confirm level increases.
7. Confirm next price increases.
8. Confirm related gameplay effect changes.
9. Confirm visual feedback appears.

### Successful if

- upgrade purchase uses shared repeatable upgrade logic
- upgrade is not a one-time hardcoded system
- unaffordable upgrades are clearly blocked
- buying an upgrade visibly changes the game

### Needs refinement if

- upgrade level changes but effect does not
- effect changes but player cannot see why
- price does not increase
- each upgrade uses unrelated custom purchase logic

---

## Word Prediction Upgrade

**Priority:** V1 Required

### Flow

1. Buy Word Prediction level 1.
2. Type several valid keys.
3. Confirm bonus fake input is added after the intended streak.
4. Buy more levels.
5. Confirm higher levels create stronger effects.
6. Confirm ghost text or equivalent visual feedback appears.
7. Confirm Word Prediction can complete a document without breaking completion logic.

### Successful if

- Word Prediction clearly makes typing faster
- the player can feel the document helping fill itself
- ghost text or another visible effect shows the upgrade working
- higher levels feel stronger

### Needs refinement if

- Word Prediction is only a hidden multiplier
- bonus input breaks fake word wrapping
- bonus input triggers duplicate completion
- upgrade completes documents too fast too early

---

## Autocorrect Upgrade

**Priority:** V1 Required

### Flow

1. Reach the point where fake error words appear, or use debug control.
2. Confirm error status appears visually.
3. Buy Autocorrect.
4. Confirm Autocorrect reduces penalties or corrects errors.
5. Confirm corrected errors visually change.
6. Confirm payout calculation reflects the correction if penalties/bonuses are implemented.

### Successful if

- error words are visible but not confusing
- Autocorrect clearly interacts with errors
- player understands it reduces a problem
- corrected errors create satisfying feedback

### Needs refinement if

- errors are too subtle
- errors look like real browser spellcheck
- Autocorrect changes payout but has no visible effect
- error penalties feel punishing instead of funny

---

## Employee Purchase

**Priority:** V1 Required

### Flow

1. Confirm employee hire card is visible when intended.
2. Try hiring when unaffordable.
3. Earn enough money.
4. Click hire.
5. Confirm money decreases.
6. Confirm employee count increases by 1.
7. Confirm employee price increases.
8. Confirm bottom employee counter updates with print feedback.

### Successful if

- employee hiring is repeatable
- hire button feels more important than normal upgrades
- bottom employee counter clearly updates
- player can tell they bought an employee

### Needs refinement if

- hiring feels like a hidden stat change
- employee count is small or hard to notice
- price does not scale
- employee card feels indistinguishable from every other upgrade

---

## Employee Idle Income

**Priority:** V1 Required

### Flow

1. Buy one employee.
2. Wait for idle tick interval.
3. Confirm money increases.
4. Buy more employees.
5. Confirm idle income increases.
6. Confirm idle income does not require typing.
7. Confirm idle tick and document completion can happen near the same time without money desync.

### Successful if

- employees create visible idle production
- player feels the system starting to work for them
- idle income does not break the main typing loop
- larger employee counts remain performant

### Needs refinement if

- idle income is too small to notice
- idle income is too large and makes typing useless too early
- idle ticks happen with no feedback
- employee rendering creates performance issues

---

## Fake Productivity App Identity

**Priority:** V1 Required

### Flow

1. View the game before typing.
2. Confirm it looks like a fake PDF/Word-style productivity app.
3. Confirm it does not look like a platformer, map game, character RPG, real Word clone, or real OS utility.
4. Confirm main areas are visible:
   - editor
   - paper
   - progress bar
   - upgrade sidebar
   - money overlay
   - document counter
   - bottom employee counter

### Successful if

- the screen itself feels like the game world
- the game reads as a fake productivity app
- the player understands where to type and where to buy

### Needs refinement if

- UI looks like a generic website dashboard
- fake editor looks too much like a broken real editor
- upgrade sidebar distracts too early
- screen feels like menus around a separate game

---

## Upgrade Sidebar

**Priority:** V1 Required

### Flow

1. Check sidebar layout at start.
2. Check card readability.
3. Check locked/unlocked/affordable/unaffordable states if implemented.
4. Buy upgrades and confirm card values update.
5. Confirm the paper remains visually central enough.

### Successful if

- cards are readable and short
- sidebar feels like the purchase area
- cards have visual elevation
- sidebar does not ugly-push paper off-screen

### Needs refinement if

- cards contain paragraphs
- sidebar becomes the whole game too early
- buy buttons are unclear
- affordable and unaffordable states look too similar

---

## Bottom Employee Counter

**Priority:** V1 Required

### Flow

1. Inspect bottom bar at start.
2. Confirm bottom bar only shows employee count.
3. Hire employees.
4. Confirm number updates clearly.
5. Confirm larger numbers remain readable.

### Successful if

- bottom bar is simple
- employee count is large and funny
- counter supports the worker empire joke

### Needs refinement if

- bottom bar includes unrelated stats
- employee count is hidden in normal UI text
- counter does not visually scale with employee growth

---

## First-Minute Player Understanding

**Priority:** V1 Required

### Flow

Give the game to a new player with no explanation.

Observe whether they discover:

```txt
Press keys -> Fill document -> Complete file -> Earn money -> Buy upgrades/employees
```

### Successful if

- player starts typing quickly
- player understands progress after the first document
- player notices money gain
- player understands at least one thing to buy next

### Needs refinement if

- player waits for a start button that does not exist
- player tries to type meaningful text
- player misses the upgrade system
- player cannot explain why money changed

---

## Debug Panel

**Priority:** V1 Required

### Flow

1. Open the debug panel using the backtick key or hidden fallback button.
2. Click `Add $1000`.
3. Confirm money increases by exactly $1000 and normal money UI updates.
4. Click `Complete current document instantly`.
5. Confirm normal document completion logic runs once: payout, document count, completion feedback, new document, and progress reset.
6. Click `Add 10 employees`.
7. Confirm employee count increases by exactly 10 and the bottom employee counter updates.
8. Click `Buy +1 level of each implemented upgrade`.
9. Confirm each implemented upgrade increases by one level and its price/effect recalculates.
10. Click `Set employee count to 100`.
11. Confirm employee count becomes 100 and idle income scales from that value.
12. Click `Reset all game state`.
13. Confirm money, document state, progress, upgrades, employees, timers, and temporary UI effects return to starting values.
14. Close the debug panel.
15. Confirm the normal player UI still works.

### Successful if

- the debug panel is available for testing but not shown as normal player-facing UI
- every debug control changes state through the same engine/state boundaries where possible
- debug actions do not corrupt normal gameplay state
- reset fully clears state and temporary effects
- debug controls make the required tests practical to run

### Needs refinement if

- the debug panel is missing
- debug actions bypass state in a way that creates impossible game states
- reset leaves old timers, employees, document lines, effects, or upgrade levels active
- debug panel appears as normal player UI
- debug controls make tests unreliable or confusing


---

# V1 Refinement Tests

## Ribbon Utility Visibility

**Priority:** V1 Refinement

### Flow

1. Start with mostly clean ribbon.
2. Buy an upgrade.
3. Confirm a utility button appears or updates in the ribbon.
4. Confirm print effect if implemented.
5. Confirm ribbon remains readable in V1.

### Successful if

- upgrades become visible in fake app chrome
- ribbon starts clean and grows over time
- V1 ribbon remains readable
- utility bloat feels like progression

### Needs refinement if

- upgrades exist only in the sidebar
- ribbon buttons communicate nothing
- ribbon bloat blocks paper in demo
- ribbon becomes noisy before the player understands the loop

---

## Visual Feedback Strength

**Priority:** V1 Refinement

### Flow

Trigger each event:

- first valid keypress
- document completion
- money gain
- upgrade purchase
- Word Prediction activation
- Autocorrect correction
- employee hire
- idle income tick

### Successful if

- each important event has visible feedback
- feedback is readable and not too fancy
- player can explain what changed
- effects do not stay forever or clutter the screen

### Needs refinement if

- effects are too subtle
- effects compete for attention too early
- effects last too long
- player cannot connect cause and effect

---

## Early Game Pacing

**Priority:** V1 Refinement

### Flow

1. Play the first 3-5 documents.
2. Confirm first useful purchase becomes reachable quickly.
3. Confirm typing does not stay manual too long.
4. Confirm complexity does not arrive too early.

### Successful if

- first purchase feels reachable
- player gets a real power increase early
- core loop is established before added complexity

### Needs refinement if

- player grinds too long before buying
- too many systems unlock too early
- first purchase feels weak or invisible
- manual typing becomes boring before progression starts

---

## Mid-Game Progression

**Priority:** V1 Refinement

### Flow

1. Buy several upgrade levels.
2. Hire multiple employees.
3. Complete multiple documents faster than at start.
4. Confirm screen has more activity than early game.

### Successful if

- system feels stronger
- documents complete faster
- money gains become more frequent
- player shifts from manual work toward system management

### Needs refinement if

- game feels the same after upgrades
- progression is only numerical
- employees do not change the feeling
- screen gets cluttered without becoming more fun

---

# Scope and Drift Tests

## V1 Scope Protection

**Priority:** V1 Required

### Flow

Review implementation and confirm V1 includes only the core playable loop.

V1 should include:

- React/Vite app with Chakra UI
- central game state
- buffered keyboard input
- frame loop
- fake word typing
- engine-owned line wrapping
- document completion and payout
- money display
- Word Prediction
- Autocorrect
- repeatable employee purchase
- employee idle money
- basic zoom support if implemented
- basic completion feedback
- required debug panel
- Vitest written/unit tests for pure logic

V1 should not include yet:

- real file access
- real document saving
- native Windows integration
- Phaser/canvas scene
- complex worker AI
- Template Libraries
- AI Structure
- Text Expansion
- Management
- Office Chaos
- hard ending screen
- full endless mode tuning beyond the prototype continuing play loop

### Successful if

- core loop is finished before stretch systems
- game state, engine actions, and React UI remain separate
- extra systems do not block playability

### Needs refinement if

- project starts building a real Word clone
- engineer adds too many future systems first
- upgrade logic becomes many unrelated hardcoded systems
- React components contain core gameplay rules

---

## No Real File / No Real Editor Boundary

**Priority:** V1 Required

### Flow

Try to use the fake paper like a real editor:

1. Type real words.
2. Select text.
3. Save/export.
4. Open real files.
5. Use browser/editor shortcuts.

### Successful if

- game does not require real editor behavior
- fake document text stays fake
- no real file access is required
- player understands this is a game pretending to be productivity software

### Needs refinement if

- game behaves like a broken real editor
- player expects real editing features
- browser shortcuts create confusing behavior
- fake document model becomes real text editing

---

# Edge Case Tests

## Exact Money Purchase Edge Case

**Priority:** V1 Required

### Flow

1. Set money exactly equal to upgrade price.
2. Buy upgrade.
3. Set money exactly equal to employee price.
4. Hire employee.

### Successful if

- purchase succeeds when money equals price
- money becomes 0 or the exact remaining value
- level/count increases once
- price updates correctly

### Needs refinement if

- exact-price purchase is blocked
- purchase happens twice
- money becomes negative unintentionally
- UI state desyncs

---

## Completion From Bonus Input

**Priority:** V1 Required

### Flow

1. Buy Word Prediction.
2. Bring document near completion.
3. Trigger Word Prediction bonus input so bonus crosses 100%.
4. Confirm completion works once.

### Successful if

- bonus input can complete the document
- completion triggers exactly once
- extra input does not corrupt the next document
- payout and count update correctly

### Needs refinement if

- completion is missed
- completion triggers twice
- bonus input corrupts the next document
- progress displays above 100% in a confusing way

---

## Idle Tick During Other State Changes

**Priority:** V1 Required

### Flow

1. Buy employees.
2. Complete a document near an idle income tick.
3. Buy an upgrade near an idle income tick if possible.

### Successful if

- money stays correct
- idle income and payout both apply once
- purchase affordability is calculated from current state
- UI does not show contradictory money values

### Needs refinement if

- money flickers between values
- idle tick overwrites payout or purchase
- purchase succeeds with stale money
- state updates race each other

---

## Reset / New Game State

**Priority:** V1 Refinement

### Flow

1. Start game.
2. Earn money.
3. Buy upgrades/employees.
4. Reset game if reset exists.
5. Confirm all state returns to starting values.

### Successful if

- money, document, progress, upgrades, employees, timers, and UI effects reset
- no old effects keep running
- first instruction returns if intended

### Needs refinement if

- old employees keep producing income
- old document lines remain
- upgrade levels do not reset
- effects/timers leak after reset

---

# Performance Tests

## Rapid Input Performance

**Priority:** V1 Required

### Flow

1. Mash valid keys quickly for 30 seconds.
2. Observe responsiveness.
3. Confirm no memory leak or runaway rendering.
4. Confirm document completion/reset clears old document data.

### Successful if

- no freezing
- no severe input lag
- no runaway DOM growth in normal document lengths
- fake words remain stable

### Needs refinement if

- every keypress causes expensive React work
- old document elements accumulate forever
- fake words rerender with unstable random values
- animation effects pile up forever

---

## High Employee Count

**Priority:** V1 Refinement / Future depending on implementation

### Flow

Use debug controls to test:

```txt
1 employee
5 employees
25 employees
100 employees
300+ employees
```

### Successful if

- employee count remains readable
- idle income works
- UI does not render hundreds of expensive individual nodes unless optimized
- high counts feel funny and powerful

### Needs refinement if

- performance drops heavily
- employee visuals become unreadable noise
- idle calculation becomes unstable
- employee scaling feels pointless

---

# Future / Post-V1 Tests

These tests should not force the engineer to build future systems now.

## Late Game / Demo Escalation

**Priority:** Future / Post-V1

### Flow

1. Use normal play or debug controls to reach late game.
2. Confirm money, employees, upgrades, and completions scale visibly.
3. Confirm screen becomes absurd but still readable.
4. Confirm the serious joke appears through experience:

```txt
The player optimized meaningless work so much that the system became the real game.
```

### Successful if

- late game differs from early game
- automation makes the player less necessary
- visual escalation carries the joke
- game can be demoed as a complete small experience

### Needs refinement if

- late game is just faster early game
- player never feels the system taking over
- screen becomes unreadable instead of funny
- theme requires external explanation

---

## Future Systems Boundary

**Priority:** Future / Post-V1

Future systems may include:

- Text Expansion
- Template Libraries
- AI Structure
- Management
- Office Chaos
- Full Automation
- Ending screen
- Endless Mode

### Successful if

- each future system plugs into existing state/engine/UI boundaries
- each system has visible player feedback
- each system supports the productivity-machine escalation
- future systems do not rewrite the core architecture

### Needs refinement if

- future systems become separate hardcoded islands
- new systems hide effects in numbers only
- new systems make the game feel less like a fake productivity app
- future systems break the V1 loop

---

# Regression Checklist

## After changing input code

Rerun:

- Test 2 — Valid Keyboard Input
- Test 3 — Invalid Keyboard Input
- Test 4 — Input Buffer and Frame Loop
- Test 7 — Document Progress and Completion Trigger
- Test 29 — Rapid Input Performance

## After changing fake document engine

Rerun:

- Test 5 — Fake Word Generation
- Test 6 — Engine-Owned Line Wrapping
- Test 7 — Document Progress and Completion Trigger
- Test 8 — Document Completion End-to-End
- Test 26 — Completion From Bonus Input

## After changing money/economy

Rerun:

- Test 8 — Document Completion End-to-End
- Test 9 — Money Display and Transaction Feedback
- Test 10 — Generic Repeatable Upgrade Purchase
- Test 13 — Employee Purchase
- Test 25 — Exact Money Purchase Edge Case
- Test 27 — Idle Tick During Other State Changes

## After changing upgrades

Rerun:

- Test 10 — Generic Repeatable Upgrade Purchase
- Test 11 — Word Prediction Upgrade
- Test 12 — Autocorrect Upgrade
- Test 19 — Ribbon Utility Visibility
- Test 20 — Visual Feedback Strength

## After changing employees

Rerun:

- Test 13 — Employee Purchase
- Test 14 — Employee Idle Income
- Test 17 — Bottom Employee Counter
- Test 27 — Idle Tick During Other State Changes
- Test 30 — High Employee Count

## After changing UI layout

Rerun:

- Test 1 — Launch and First Instruction
- Test 15 — Fake Productivity App Identity
- Test 16 — Upgrade Sidebar
- Test 17 — Bottom Employee Counter
- Test 18 — First-Minute Player Understanding
- Test 20 — Visual Feedback Strength

---

# Debug Controls for Testing

The engineer must implement the required debug panel described in `Technology Stack.md`.

Required controls:

- Add $1000
- Complete current document instantly
- Add 10 employees
- Buy +1 level of each implemented upgrade
- Set employee count to 100
- Reset all game state

The debug panel is for development and testing only. It must be hidden from normal player-facing UI unless opened with the debug toggle.

The debug panel itself must pass the `Debug Panel` test in this document.

---

# Minimum Acceptance Checklist

The prototype is acceptable when all of these are true:

- Player starts inside a fake productivity editor.
- First instruction tells player to press a letter key.
- Valid keypresses generate fake skeleton text.
- Invalid keys do not create progress.
- Input is buffered and applied through the game loop.
- Fake document uses explicit engine-generated lines.
- Browser text wrapping does not control fake document layout.
- Document progress reaches 100% correctly.
- Completing a document gives money.
- Completion triggers exactly once per document.
- New document appears after completion.
- Documents completed counter updates.
- Player can buy repeatable upgrades.
- Word Prediction visibly improves typing/progress.
- Autocorrect visibly interacts with fake errors or payout penalties.
- Player can hire employees repeatedly.
- Employees generate idle money.
- Bottom employee counter updates clearly.
- Money gain and purchase feedback are visible.
- UI feels like a fake productivity app.
- Game does not require real file access.
- Game does not behave like a real text editor.
- Game state, engine actions, and React UI remain separated.
- Required debug panel works and can be hidden from normal player-facing UI.
- Vitest written/unit tests cover pure logic where practical.
- Prototype can be played from start to stronger mid-game without major blocking bugs.

---

# Final Acceptance Rule

Do not judge success only by whether the code runs.

Judge success by whether the player can understand and feel this chain:

```txt
I press keys.
The fake file fills.
The file completes.
I earn money.
I buy utilities and employees.
The system produces faster.
The fake productivity app becomes an absurd office machine.
```

If that chain is clear, the prototype is working.

If the chain is technically present but the player cannot feel it, the feature needs refinement.

---

# Patch 1 Regression Checks

Run these checks after changing paper interaction, completion feedback, or upgrade behavior:

- Confirm no visible input or textarea appears inside the paper.
- Confirm keyboard input changes the state-rendered fake document.
- Confirm the active blank appears inside the fake document flow.
- Confirm the Done stamp appears inside the lower-right paper area for about 1 second.
- Confirm the old paper exits right and the new paper enters from the left without fading.
- Confirm typing during the stamp or paper transition is ignored.
- Confirm Word Prediction uses the same amount displayed in the upgrade card.
- Confirm Auto Correct does not fix every error immediately on purchase.
- Confirm Auto Correct fixes only its displayed per-document limit.
- Confirm Auto Correct shows the wrong state for about 0.5 seconds before correction.
- Confirm Auto Correct usage resets when the next document becomes active.
