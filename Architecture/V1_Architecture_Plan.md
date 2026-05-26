# Office Work Simulator V1 Architecture Plan

## Purpose

This plan translates the product documents into the technical shape for the React/Vite prototype.

The prototype must prove this loop:

```txt
Press keys -> Fill fake document -> Complete document -> Earn money -> Buy upgrades/employees -> Produce faster
```

Keep the project small. Do not build real editing, real file access, Office Chaos, Template Libraries, Text Expansion, AI Structure, Management, a hard ending, or complex worker AI for V1.

---

# SECTION I: DATA STORAGE LAYER

Definition: source of truth for gameplay state, render snapshots, and temporary feedback values.

## Store/Model Name: Game_State_Storage

**Scope:** Global app state.

**State Schema:**

- `money`: Number.
- `documents_completed`: Number.
- `document`: Object.
- `upgrades`: Object keyed by upgrade id.
- `employees`: Object.
- `ui_feedback`: Object for temporary visible effects.
- `debug`: Object for hidden debug panel state.

**Backend Mapping:**

- No backend in V1.
- No real file access.
- No save/export behavior.

**Persistence Strategy:**

- In-memory only for V1.
- Reset returns all state to prototype starting values.

## Store/Model Name: Document_Data

**Scope:** Nested inside `Game_State_Storage`.

**State Schema:**

- `progress`: Number from `0` to `100`.
- `required_input_units`: Number.
- `typed_input_units`: Number.
- `lines`: Array of explicit line objects.
- `active_word`: Object or null.
- `typing_started`: Boolean.
- `completion_locked`: Boolean to prevent duplicate completion.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- Recreated when a document completes or the game resets.

## Store/Model Name: Fake_Line_Data

**Scope:** Nested inside `Document_Data`.

**State Schema:**

- `id`: String.
- `words`: Array of `Fake_Word_Data`.
- `width`: Number calculated by the engine.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- In-memory only.

## Store/Model Name: Fake_Word_Data

**Scope:** Nested inside `Fake_Line_Data`.

**State Schema:**

- `id`: String.
- `units`: Number currently filled.
- `target_units`: Number created by the engine.
- `width`: Number created by the engine.
- `status`: Enum: `normal`, `error`, `corrected`, `bonus`, `ghost`.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- In-memory only.
- Width and target units are assigned once and must not randomize during render.

## Store/Model Name: Upgrade_Data

**Scope:** Nested inside `Game_State_Storage`.

**State Schema:**

- `word_prediction`: Upgrade object.
- `autocorrect`: Upgrade object.

Each upgrade object:

- `name`: String.
- `level`: Number.
- `base_price`: Number.
- `price_growth`: Number.
- `effect_per_level`: Number or rule key.
- `unlock_document_count`: Number.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- In-memory only.
- Prices are derived from level with `round(Base_Price * Price_Growth ^ Level)`.

## Store/Model Name: Employee_Data

**Scope:** Nested inside `Game_State_Storage`.

**State Schema:**

- `count`: Number.
- `productivity`: Number.
- `tick_timer`: Number.
- `next_price`: Number derived from count.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- In-memory only.
- Employee price is derived with `round(100 * 1.08 ^ Employees_Count)`.

## Store/Model Name: Ui_Feedback_Data

**Scope:** Global app state, but temporary.

**State Schema:**

- `money_events`: Array of temporary gain/spend messages.
- `document_stamp_events`: Array of DONE or counter stamp events.
- `upgrade_events`: Array of purchase or unlock effects.
- `employee_events`: Array of employee counter print effects.
- `prediction_events`: Array of ghost text effects.
- `autocorrect_events`: Array of correction effects.
- `zoom`: Number.

**Backend Mapping:**

- None.

**Persistence Strategy:**

- In-memory only.
- Effects expire through the game loop or timed cleanup.

---

# SECTION II: DISPLAY LAYER

Definition: React components render state and emit events. They do not own typing rules, payout rules, wrapping rules, upgrade rules, or employee rules. Trivial UI state can stay local.

## Component Name: App_View

- **Visual Role:** Owns the page shell and passes state snapshots into child views.
- **Internal UI State (Self-Contained):**
- `is_debug_panel_open`: Boolean. This is UI state only.

**Inputs (Props/Arguments):**

- `game_state`: `Game_State_Storage`.

**Outputs (Events):**

- `on_keydown(event)` -> Sends valid raw events toward the input buffer.

**Child Components:** `Productivity_App_View`, `Debug_Panel`.

## Component Name: Productivity_App_View

- **Visual Role:** Fake PDF/Word-style productivity app containing the whole game world.
- **Internal UI State (Self-Contained):**
- None beyond layout hover/focus states.

**Inputs (Props/Arguments):**

- `document`: `Document_Data`.
- `money`: Number.
- `documents_completed`: Number.
- `upgrades`: `Upgrade_Data`.
- `employees`: `Employee_Data`.
- `ui_feedback`: `Ui_Feedback_Data`.

**Outputs (Events):**

- Forwards purchase and hire clicks to actions.

**Child Components:** `Title_Bar_View`, `Ribbon_View`, `Editor_Workspace_View`, `Upgrade_Sidebar_View`, `Money_Overlay_View`, `Documents_Completed_View`, `Employee_Bar_View`.

## Component Name: Editor_Workspace_View

- **Visual Role:** Shows progress bar, camera/zoom layer, paper, fake text, cursor, and document completion feedback.
- **Internal UI State (Self-Contained):**
- None.

**Inputs (Props/Arguments):**

- `document`: `Document_Data`.
- `progress`: Number.
- `zoom`: Number.
- `document_stamp_events`: Array.

**Outputs (Events):**

- None.

**Child Components:** `Progress_Bar_View`, `Paper_Document_View`.

## Component Name: Paper_Document_View

- **Visual Role:** Renders the fake white paper, first instruction, fake skeleton lines, active word, cursor, error states, ghost words, and DONE stamp.
- **Internal UI State (Self-Contained):**
- None.

**Inputs (Props/Arguments):**

- `lines`: Array of `Fake_Line_Data`.
- `active_word`: `Fake_Word_Data`.
- `typing_started`: Boolean.
- `prediction_events`: Array.
- `autocorrect_events`: Array.

**Outputs (Events):**

- None.

**Child Components:** `Fake_Line_View`, `Fake_Word_View`, `Cursor_Component`, `Done_Stamp_Component`.

## Component Name: Upgrade_Sidebar_View

- **Visual Role:** Right-side purchase area with readable cards for V1 upgrade lines and employee hiring.
- **Internal UI State (Self-Contained):**
- Button hover/focus states only.

**Inputs (Props/Arguments):**

- `money`: Number.
- `upgrades`: `Upgrade_Data`.
- `employees`: `Employee_Data`.

**Outputs (Events):**

- `on_buy_upgrade(upgrade_id)` -> Triggers upgrade action.
- `on_hire_employee()` -> Triggers employee action.

**Child Components:** `Upgrade_Card_View`, `Employee_Hire_Card_View`.

## Component Name: Money_Overlay_View

- **Visual Role:** Shows current money and temporary gain/spend feedback.
- **Internal UI State (Self-Contained):**
- None.

**Inputs (Props/Arguments):**

- `money`: Number.
- `money_events`: Array.

**Outputs (Events):**

- None.

**Child Components:** `Transaction_Float_Component`.

## Component Name: Documents_Completed_View

- **Visual Role:** Shows completed file count and stamp feedback.
- **Internal UI State (Self-Contained):**
- None.

**Inputs (Props/Arguments):**

- `documents_completed`: Number.
- `document_stamp_events`: Array.

**Outputs (Events):**

- None.

**Child Components:** `Stamp_Feedback_Component`.

## Component Name: Employee_Bar_View

- **Visual Role:** Bottom Word-style bar showing only the large employee count.
- **Internal UI State (Self-Contained):**
- None.

**Inputs (Props/Arguments):**

- `employee_count`: Number.
- `employee_events`: Array.

**Outputs (Events):**

- None.

**Child Components:** None.

## Component Name: Debug_Panel

- **Visual Role:** Hidden testing panel opened by backtick or fallback hidden button.
- **Internal UI State (Self-Contained):**
- `is_open`: Boolean.

**Inputs (Props/Arguments):**

- `game_state`: `Game_State_Storage`.

**Outputs (Events):**

- `on_add_money()`
- `on_complete_document()`
- `on_add_employees()`
- `on_buy_all_upgrades()`
- `on_set_employee_count()`
- `on_reset_game()`

**Child Components:** Debug buttons only.

---

# SECTION III: ACTIONS LAYER

Definition: gameplay rules, calculations, input handling, and state transitions.

## Action Module: Game_Loop_Actions

### Function Name: Run_Frame

**Logic Flow:**

1. Reads pending input count from the input buffer.
2. Applies input through `Typing_Actions`.
3. Advances employee idle timer.
4. Expires temporary UI feedback.
5. Publishes one render-ready state snapshot.

**Dependencies:**

- `Input_Buffer_Helper`
- `Typing_Actions`
- `Employee_Actions`
- `Feedback_Actions`

## Action Module: Input_Buffer_Helper

### Function Name: Handle_Keydown

**Logic Flow:**

1. Receives raw keyboard event from React.
2. Ignores invalid keys: modifiers, tab, escape, arrows, backspace, enter, function keys.
3. Ignores `event.repeat`.
4. Adds one pending input unit for valid keys.
5. Does not directly update React state.

**Dependencies:**

- None.

## Action Module: Typing_Actions

### Function Name: Apply_Input_Units

**Logic Flow:**

1. Receives pending input units from the frame loop.
2. Hides the first instruction after first valid input.
3. Adds units to the active fake word.
4. Creates and commits fake words through the document engine.
5. Applies Word Prediction bonus input after the required streak.
6. Updates progress with `100 / required_input_units`.
7. Calls completion logic if progress reaches `100`.

**Dependencies:**

- `Document_Engine_Worker`
- `Upgrade_Actions`
- `Document_Completion_Actions`

## Action Module: Document_Engine_Worker

### Function Name: Create_Or_Update_Fake_Words

**Logic Flow:**

1. Creates fake words with stable target units and width.
2. Updates active word fill amount.
3. Commits completed words to the current line.
4. Starts a new line when the next word does not fit.
5. Assigns fake word status such as `normal`, `error`, `corrected`, `bonus`, or `ghost`.

**Dependencies:**

- Random helper for word length at creation time only.

### Function Name: Calculate_Required_Input_Units

**Logic Flow:**

1. Receives `documents_completed`.
2. Uses the staged prototype formula:
   - `<= 10`: `10 + Documents_Completed * 2`
   - `11-25`: `30 + (Documents_Completed - 10) * 3`
   - `> 25`: `75 + (Documents_Completed - 25) * 5`

**Dependencies:**

- None.

## Action Module: Document_Completion_Actions

### Function Name: Complete_Document

**Logic Flow:**

1. Confirms completion is not already locked.
2. Calculates payout.
3. Adds money.
4. Increases completed document count.
5. Adds money, DONE stamp, and document counter feedback.
6. Creates the next document with scaled required input units.
7. Resets progress to `0`.

**Dependencies:**

- `Economy_Actions`
- `Feedback_Actions`
- `Document_Engine_Worker`

## Action Module: Economy_Actions

### Function Name: Calculate_Payout

**Logic Flow:**

1. Starts from document requirement or base payout.
2. Applies Autocorrect penalty reduction or bonus.
3. Applies any V1 Word Prediction bonus if implemented.
4. Returns a non-negative payout.

**Dependencies:**

- `Upgrade_Data`
- `Document_Data`

## Action Module: Upgrade_Actions

### Function Name: Buy_Upgrade

**Logic Flow:**

1. Receives `upgrade_id`.
2. Checks unlock condition.
3. Calculates next price with shared formula.
4. If money is enough, subtracts price.
5. Increases level by `1`.
6. Adds purchase feedback and updates ribbon visibility.
7. If money is not enough, leaves state unchanged and sends unaffordable feedback.

**Dependencies:**

- `Economy_Actions`
- `Feedback_Actions`

### Function Name: Apply_Word_Prediction

**Logic Flow:**

1. Tracks player typing streaks.
2. Every 3 valid player inputs, adds `1 + Word_Prediction_Level` bonus input units.
3. Adds ghost text feedback.
4. Uses normal document input and completion rules.

**Dependencies:**

- `Typing_Actions`
- `Feedback_Actions`

### Function Name: Apply_Autocorrect

**Logic Flow:**

1. Finds visible fake error words.
2. Corrects up to `Autocorrect_Level` error words.
3. Converts corrected errors into reduced penalty or bonus value.
4. Adds visible correction feedback.

**Dependencies:**

- `Document_Engine_Worker`
- `Economy_Actions`
- `Feedback_Actions`

## Action Module: Employee_Actions

### Function Name: Hire_Employee

**Logic Flow:**

1. Calculates employee price with `round(100 * 1.08 ^ Employees_Count)`.
2. If money is enough, subtracts price.
3. Increases employee count by `1`.
4. Adds employee counter print feedback.
5. If money is not enough, leaves state unchanged and sends unaffordable feedback.

**Dependencies:**

- `Feedback_Actions`

### Function Name: Apply_Idle_Income

**Logic Flow:**

1. Advances idle timer through the frame loop.
2. Every 5 seconds, calculates `Employees_Count * Employee_Productivity`.
3. Adds money.
4. Adds visible idle income feedback.
5. Does not change document progress.

**Dependencies:**

- `Feedback_Actions`

## Action Module: Debug_Actions

### Function Name: Run_Debug_Command

**Logic Flow:**

1. Receives a debug command from `Debug_Panel`.
2. Routes the command through normal state/action paths where possible.
3. Supports Add $1000, complete current document, add 10 employees, buy +1 level of each implemented upgrade, set employee count to 100, and reset.
4. Keeps the panel hidden from normal player flow.

**Dependencies:**

- `Document_Completion_Actions`
- `Upgrade_Actions`
- `Employee_Actions`
- `Game_State_Storage`

---

# V1 Finishing Checklist

The prototype is acceptable when all items below are true:

- Player starts inside a fake productivity editor.
- First instruction tells player to press a letter key.
- Valid keypresses generate fake skeleton text.
- Invalid keys and held-key repeats do not create progress.
- Input is buffered and applied through the frame loop.
- Fake document uses explicit engine-generated lines and words.
- Browser text wrapping does not control fake document layout.
- Document progress reaches `100%` correctly.
- Completion triggers once per document.
- Completing a document gives money.
- New document appears after completion.
- Documents completed counter updates.
- Money gain and purchase feedback are visible.
- Player can buy repeatable upgrades.
- Word Prediction visibly improves typing or progress.
- Autocorrect visibly interacts with fake errors or payout penalties.
- Player can hire employees repeatedly.
- Employees generate idle money.
- Employees do not type, complete documents, or directly change document progress in V1.
- Bottom employee counter updates clearly and only shows employee count.
- UI feels like a fake productivity app, not a real editor, website dashboard, platformer, map game, or RPG.
- Game does not require real file access, real saving, native Windows integration, or real text editing.
- Required debug panel works and can be hidden from normal player-facing UI.
- Vitest unit tests cover pure logic where practical: input scaling, upgrade prices, purchase rules, completion logic, employee income, and invalid key filtering.
- Prototype can be played from start to stronger mid-game without major blocking bugs.
- Game State, Game Engine/Actions, and React UI remain separated.

Final acceptance is not only that the app runs. The player must understand and feel this chain:

```txt
I press keys.
The fake file fills.
The file completes.
I earn money.
I buy utilities and employees.
The system produces faster.
The fake productivity app becomes an absurd office machine.
```

---

# Patch 1 Architecture Notes

- The visible paper is state-rendered UI, not a browser-managed input.
- Keydown events feed the input buffer; the engine remains the owner of typing, wrapping, completion, and upgrades.
- Completion now has staged UI state: active paper, 1-second stamp, quick paper flight, then the incoming document becomes active.
- Transition-time keypresses are ignored so they cannot alter either the outgoing or incoming document.
- Word Prediction and Auto Correct expose helper calculations so UI labels and gameplay behavior use the same values.
- Auto Correct tracks usage on the document state so the per-document limit resets with each new document.
