# Purpose

This document defines the user interface, user experience, visual behavior, and screen progression for the random office work game.

The game should feel like a fake productivity app that slowly turns into a ridiculous office tycoon machine. The player begins by typing meaningless fake documents manually, then buys utilities, hires employees, and eventually builds an absurd productivity system.

This UI/UX document does not define the full economy, engine logic, or technical architecture. Those belong in the Game Systems and Technology Stack documents. This document defines what the player sees, understands, clicks, and feels.

---

# Experience Goal

The player should immediately understand this loop:

```txt
Type fake documents -> Complete files -> Earn money -> Buy utilities/employees -> Produce faster
```

The UI should make the player feel:

```txt
I am becoming extremely efficient at doing fake work.
```

The surface experience should be funny, readable, and satisfying. The deeper joke is that the player is optimizing meaningless work until the system becomes more important than the work itself.

The UI should avoid relying on long English jokes. Humor should come mainly from visual escalation, interaction feedback, absurd numbers, employee count growth, stamps, progress bars, and app bloat.

---

# Core Screen Concept

The game takes place inside a fake PDF/Word-style productivity app.

The screen itself is the game world. There is no character map, platformer space, RPG world, or physical office room. Files, money, employees, upgrades, progress, automation, and chaos all exist inside the fake productivity app interface.

The app should start clean and believable, then slowly become more bloated, powerful, and absurd as the player progresses.

Core visual formula:

```txt
Clean fake editor -> Utility bloat -> Employee empire -> Automation chaos
```

## Prototype Visual Defaults

- Use English only for labels.
- Do not use bilingual or Chinese labels in the prototype.
- Do not implement Office Chaos in the prototype.
- Do not add random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or unrelated UI clutter.
- Prototype bloat should come only from intended upgrade buttons, readable ribbon growth, money growth, employee count growth, and visible feedback from implemented systems.
- Employees are represented by idle income and count behavior only; they do not visibly complete documents in the prototype.


---

# Design Principles

## Screen-as-World

The UI is not just a menu around the game. The UI is the game world.

The document, ribbon, progress bar, upgrade sidebar, money overlay, document counter, and employee counter should all feel like part of one fake productivity system.

## Visible Progression

Upgrades should not only change hidden numbers. When the player buys something, the screen should visibly respond.

Examples:

* New utility button appears in the ribbon.
* Ghost text appears from Word Prediction.
* Red errors shake and disappear from Autocorrect.
* Money gain floats next to the money overlay.
* Employee counter grows absurdly large.
* Completed documents receive a stamp.

## Visual Humor Over Text Humor

The target audience should not need strong English to understand the joke.

Use short labels, icons, large numbers, movement, stamps, glowing feedback, and screen clutter. Avoid long paragraphs, clever file names, and text-heavy comedy.

## Bloat Can Be a Reward

In normal productivity software, ribbon bloat is bad. In this game, controlled ribbon bloat can be part of the joke.

If the full game eventually has too many utility buttons and the ribbon expands into more screen space, that is not automatically a UI failure. It can show that the player has built an overpowered productivity machine.

For the demo, the ribbon should stay readable and should not seriously block the paper.

---

# Chakra UI Visual Direction

Chakra UI is used for layout utilities and base components.

The visual identity should still feel like a fake PDF/Word-style productivity app, not a modern SaaS dashboard.

Override Chakra defaults where needed to preserve:

- blue title bar
- white ribbon bar
- central paper document
- progress bar above the paper
- right upgrade sidebar
- bottom employee counter bar

Exact design tokens are not locked for the prototype. The engineer may improvise simple visual values as long as the fake productivity app identity remains clear.

---

# Main Layout

The screen has five main areas:

1. Core text editor
2. Upgrade sidebar
3. Money overlay
4. Documents completed overlay
5. Bottom employee counter bar

## Core Text Editor

The main editor should look like a fake PDF/Word document workspace.

Required visual elements:

* Light-gray app background.
* Blue title bar at the top.
* Large editor icon on the left side of the title bar.
* White editor-style ribbon bar under the title bar.
* Pink-to-blue gradient progress bar in the gap above the paper.
* Full-page-sized white paper in the main editor area.
* Fake black skeleton text lines on the paper.
* Uneven word lengths to imitate text.
* Line or section separation between groups of fake lines.
* Cursor at the active fake word, similar to document editing.

The document should feel like a real editor visually, but it is not a real text editor.

## Upgrade Sidebar

The upgrade sidebar appears on the right side of the screen.

Required behavior:

* Darker gray, non-collapsible panel.
* Width should be around 20-30% of the document editor area.
* It should visually float in the empty right space left by the editor.
* It should not push the paper off-center in an ugly way.
* It should contain vertically stacked white upgrade cards.
* Upgrade cards should have shadows/elevation.
* Upgrade cards should include text and blue purchase buttons.
* Employee hiring should use a shinier hire button than normal upgrades.

Important layout rule:

```txt
"Floating" means the cards have shadows/elevation.
It does not mean every card needs absolute CSS positioning.
```

## Money Overlay

The money display is a React overlay, separate from the fake editor chrome.

Required behavior:

* Green money overlay.
* Money icon on the left.
* Current money value clearly visible.
* Each transaction appears near the money display, such as "+ $10".
* Transaction text appears briefly, floats/fades away, then disappears.

Purpose:

* Make every completed document feel rewarding.
* Make money gains readable without opening any menu.
* Support the tycoon feeling.

## Documents Completed Overlay

The documents completed display is a React overlay.

Required behavior:

* Positioned in the right corner.
* Red visual style.
* Icon aligned to the right.
* Shows the number of completed documents.
* After each document completion, a red stamp effect appears on the counter.

Purpose:

* Show progress through documents.
* Make completed files feel like a counted production pipeline.
* Support the fake-office stamping joke.

## Bottom Employee Counter Bar

The bottom Word-style bar should only show a stupidly big employee counter.

Required behavior:

* Appears like a fake Word-style status/totals bar.
* Shows employee count in the middle.
* Employee count should be large and visually funny.
* It should not show money, page count, complex stats, or extra totals.

Purpose:

* Make employee count feel absurdly important.
* Turn the bottom bar into a “worker empire” counter.
* Create a visual joke as employees scale upward.

---

# Key UI Elements

## Blue Title Bar

The title bar gives the fake app its identity.

Required elements:

* Blue bar across the top.
* Large editor icon on the left.
* Optional short fake app name.

The title bar should stay simple and should not become the main gameplay area.

## Ribbon Bar

The ribbon bar displays unlocked utilities.

Required behavior:

* White editor-style ribbon bar.
* Starts mostly clean.
* Each unlocked utility appears as a new button on the far right.
* New utility buttons use a print effect when they appear.
* Existing utility buttons may shrink as more utilities are added.
* If too many utilities exist in the full game, the ribbon is allowed to expand.

Ribbon bloat rule:

```txt
Prototype: keep ribbon readable and do not expand ribbon height unnecessarily.
Full game: ribbon bloat can become part of the victory joke.
```

## Progress Bar

The document progress bar shows how close the current document is to completion.

Required behavior:

* Pink-to-blue gradient.
* Located in the gap above the paper.
* Occupies the full available length.
* Updates as the player types or receives automated input.

The progress bar should be obvious enough that the player understands typing is filling the document.

## Paper Document

The paper is the main action surface.

Required behavior:

* White page.
* Full-page-sized visual appearance.
* Centered in the main editor area.
* Contains fake text, not real text.
* Fake text is represented by uneven black skeleton word blocks.
* Active typing position shows a cursor.
* Completed documents can slide away.
* New documents can slide in.
* DONE stamps can hit the paper when a document completes.

## Upgrade Cards

Upgrade cards are the main purchase interface.

Each card should show:

* Upgrade name.
* Current level.
* Short current effect.
* Next price.
* Buy button.
* Locked/unlocked state if needed.

Card labels must stay short. Avoid paragraph explanations.

## Employee Hire Card

Employee hiring is visually more important than normal upgrades.

Required behavior:

* Uses a shiny hire button.
* Shows current employee count or next hire price.
* Buying an employee updates the bottom employee counter.
* Employee count should eventually feel absurd.

---

# User Flow

## Start and First Instruction

The player should not be dropped into a blank fake editor with no clue what to do.

The game should start directly inside the editor, but the paper should contain a simple first instruction.

Default first instruction:

```txt
Press any letter key to start working.
```

When the player presses the first valid key:

* The instruction disappears.
* Fake document text begins appearing.
* The progress bar starts filling.
* The player understands that typing is the main action.

This avoids a separate start menu while still teaching the player what to do.

## First Minute Flow

The first minute should teach the core loop without a long tutorial.

Expected player flow:

1. Player sees a fake document editor.
2. Player presses random keys.
3. Fake skeleton text appears on the paper.
4. Progress bar fills.
5. Document reaches 100%.
6. Document completes.
7. Player receives money.
8. New document appears.
9. Player sees upgrade or employee purchase options.

The player should understand the core action quickly:

```txt
Press keys -> Fill document -> Earn money
```

## Upgrade Flow

Expected upgrade flow:

1. Player earns enough money.
2. Upgrade card becomes affordable.
3. Player clicks upgrade button.
4. Money decreases.
5. Upgrade level increases.
6. A utility button appears or updates in the ribbon.
7. A visible effect confirms the upgrade matters.

## Employee Flow

Expected employee flow:

1. Player sees employee hire card.
2. Player clicks shiny hire button.
3. Money decreases.
4. Employee count increases.
5. Bottom employee counter prints big-to-small.
6. Idle income begins or increases.

## Document Completion Flow

Expected completion flow:

1. Progress reaches 100%.
2. DONE stamp hits the paper.
3. Money gain appears near money overlay.
4. Documents completed counter updates.
5. Red stamp effect appears on document counter.
6. Completed paper slides away.
7. New paper slides in.

---

# Interaction Rules

## Typing

The player types random keys into the fake document.

Required behavior:

* Valid keypresses add fake text units.
* Fake words grow as input is applied.
* The cursor follows the active fake word.
* Progress increases with typing.
* The player is not typing meaningful real text.

## Buying Upgrades

Clicking an upgrade button should:

* Check whether the player has enough money.
* Purchase the upgrade if affordable.
* Increase the upgrade level.
* Trigger a purchase feedback effect.
* Update the related ribbon utility.

If unaffordable, the card should clearly show that the player cannot buy it yet.

## Hiring Employees

Clicking the hire button should:

* Check whether the player has enough money.
* Buy one employee if affordable.
* Increase employee count.
* Trigger the bottom counter print effect.
* Increase idle income.

## Utility Buttons

Ribbon utility buttons mainly show unlocked tools and status.

For V1, they do not need complex manual behavior unless required by the system. Their main purpose is to make upgrades visually visible.

Later utility buttons can support actions such as Add More Text, Template insertion, AI Structure, or Full Automation.

---

# Visual Feedback and Animation

Animation should be readable and satisfying, not overly fancy.

## Print Effect

The print effect means:

```txt
Element appears large -> shrinks to normal size over about 1 second
```

Optional glow is allowed, but it should not be too fancy.

Use print effect for:

* New ribbon utility button.
* Employee counter increase.
* Major upgrade unlock.
* Important count changes.

## Money Gain

Money gain feedback:

* Green transaction text appears near money overlay.
* Example: "+ $10".
* It floats/fades away shortly after appearing.

## Document Completion

Document completion feedback:

* DONE stamp hits the paper.
* Paper can slide away.
* New paper can slide in.
* Documents completed counter gets a red stamp effect.

## Word Prediction

Default visual effect:

* Ghost skeleton words appear before the player finishes typing.
* Ghost words become solid after the prediction is applied.

Purpose:

* Show that the document is pretending to know what the player will type.
* Make the upgrade feel visible, not hidden.

## Autocorrect

Default visual effect:

* Red wavy errors appear on fake words.
* Autocorrect makes red errors shake or panic.
* Corrected errors disappear, turn green, or turn gold if they create bonus value.

Purpose:

* Make error correction visually funny.
* Show that the upgrade is converting problems into value.

## Employee Hiring

Default visual effect:

* Bottom employee counter prints big-to-small.
* Employee number should feel increasingly stupid as it grows.

---

# Screen Progression States

## Early Game

The screen starts clean and understandable.

Visual state:

* One central paper.
* Mostly empty ribbon.
* Few upgrade cards.
* Low employee count.
* Manual typing is the main action.
* Progress bar is the clearest feedback.

Player feeling:

```txt
I am manually doing fake office work.
```

## Mid Game

The system becomes visibly stronger.

Visual state:

* More upgrade cards visible.
* Ribbon has several utility buttons.
* Word Prediction ghost text appears.
* Autocorrect effects appear.
* Employee counter becomes noticeable.
* Documents complete faster.

Player feeling:

```txt
The fake office system is starting to work for me.
```

## Late Game

The screen becomes more productive and more absurd.

Visual state:

* Ribbon may become bloated.
* More utility buttons appear.
* Employee counter becomes large and funny.
* Money gains appear more often.
* Document completion feels rapid.
* More visual feedback appears, but prototype clutter should stay tied to implemented systems.
* Optional zoom-out can show a larger productivity machine.

Player feeling:

```txt
I built a machine that is too good at meaningless work.
```

## Automation / Victory State

The player becomes less necessary.

Visual state:

* The app visibly runs itself.
* Money and completed documents continue increasing.
* Utility and automation effects dominate the screen.
* Player input becomes less important than the system.

Player feeling:

```txt
I optimized the work so completely that I am no longer needed.
```

---

# Readability and Language Rules

The game should work for Chinese students who may be weak at English.

Required rules:

* Keep labels short.
* Use icons where useful.
* Avoid paragraph-based humor.
* Avoid clever English wordplay as the main joke.
* Use numbers, progress bars, stamps, motion, and visual chaos to communicate progress.
* UI should be understandable even if the player only reads basic labels.

---

# V1 UI Scope

## Must Build for V1

* Fake PDF/Word editor layout.
* Light-gray app background.
* Blue title bar with big editor icon.
* White editor-style ribbon bar.
* Pink-to-blue full-length progress bar.
* White paper with fake skeleton text.
* Cursor at active fake word.
* Right upgrade sidebar.
* Upgrade cards with buy buttons.
* Shiny employee hire button.
* Green money overlay with fading transaction feedback.
* Red documents completed overlay with stamp feedback.
* Bottom bar showing only a large employee counter.
* DONE stamp or equivalent document completion feedback.
* Basic visual feedback for Word Prediction and Autocorrect.

## Can Add After V1

* Template library panel.
* AI Structure utility visuals.
* Text Expansion visuals.
* Management upgrade visuals.
* Office chaos popups.
* Employee clusters or tiny worker icons.
* Full automation ending screen.
* Endless mode UI bloat tuning.

---

# Do Not Do

Do not make the game feel like:

* A platformer.
* A map game.
* A character RPG.
* A real Word clone.
* A real file editor.
* A real operating system utility.

Do not rely on:

* Long written jokes.
* Complex English file names.
* Paragraph-heavy UI text.
* Hidden stat changes without visible feedback.

Do not add:

* Real file access.
* Native Windows integration.
* Real document saving.
* Complex worker AI.
* Too many systems before the core loop works.

---

# UI Definition of Done

The UI/UX work is done for the prototype when:

* The game clearly looks like a fake productivity app.
* The player can see where typing happens.
* The player can see document progress.
* The player can see current money.
* The player can see completed document count.
* The player can buy upgrades from the sidebar.
* The player can hire employees.
* The employee count is visible as a stupidly large bottom counter.
* Buying an upgrade creates visible feedback.
* Hiring an employee creates visible feedback.
* Completing a document creates visible feedback.
* The screen supports the joke of meaningless productivity becoming an absurd machine.
* The UI remains readable enough for a demo.

---

# Open Questions

These are not blockers for V1 unless the team wants to finalize the full game direction now.

* Prototype labels are English only. Full-game localization can be considered later.
* Should employees only generate idle money, or also visibly help complete documents?
* How much ribbon bloat should the full game allow before it becomes unreadable?
* Should late-game chaos be funny clutter, system collapse, or smooth automation overload?
* Should the ending be a hard ending or an unlock into endless mode?

---

# Patch 1 UI Updates

The V1 paper interaction now has these locked details:

- The paper must not show a visible input or textarea.
- The paper should feel like a portrait fake document, with thin black skeleton words and small gaps.
- The active typing blank should sit inside the document flow, not in a separate form field.
- On completion, a red Done stamp appears inside the lower-right area of the paper, rotated 45 degrees.
- The Done stamp gets 1 second before the paper movement starts.
- The old paper moves out to the right while the new paper moves in from the left immediately.
- The paper transition should move only; it should not fade.
- Auto Correct keeps the current error/corrected visual language and shows the wrong state for 0.5 seconds before correction.
