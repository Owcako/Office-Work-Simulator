// 1. Import: Game_Data source values -> Game_Engine rule functions -> App action handlers; engine imports only data/contracts it consumes to mutate state.
import {
    Calculate_Document_Payout,
    Calculate_Employee_Price,
    Calculate_Error_Count,
    Calculate_Ribbon_Unlock_Letters,
    Autocorrect_Delay_Seconds,
    Create_Document,
    Create_Game_State,
    Create_Prefilled_Lines,
    Create_Line,
    Done_Stamp_Seconds,
    Get_Autocorrect_Limit,
    Get_Upgrade_Price,
    Get_Word_Prediction_Units,
    Max_Line_Width,
    Paper_Flight_Seconds,
    Space_Width,
    Upgrade_Definitions,
    Width_Per_Unit
} from "./Game_Data.js";

// 3. Mutation: App state snapshot -> engine clone -> returned next state; prevents engine actions from mutating React's current state object directly.
function Clone_State({State})
{
    return structuredClone(State);
}

// 5. Feedback: engine money mutation -> ui.money_events queue -> Money_Overlay consumption; records player-visible economy changes beside the actual wallet value.
function Add_Money_Event({State, Amount, Label})
{
    State.ui.money_events.push({
        id: `money-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        amount: Amount,
        label: Label,
        age: 0
    });
}

// 1. Creation: typing action -> active fake word child -> document typing_lines consumption; creates player-owned word objects for the current blank section.
function Create_Fake_Word({State, Allow_Partial = true})
{
    // 1. Creation: The word stores its own size, status, and delayed correction data so React can render it without recalculating gameplay rules.
    let Target_Units = 2 + Math.floor(Math.random() * 8);
    let Error_Count = Calculate_Error_Count({Documents_Completed: State.documents_completed});
    let Should_Error = Error_Count > 0 && Math.random() < Math.min(0.32, Error_Count * 0.08);
    let Status = Should_Error ? "error" : "normal";
    let Should_Partial = Allow_Partial
        && State.document.type === "partial_word"
        && State.document.partial_words_created < State.document.partial_words_target
        && Math.random() < 0.45;
    let Missing_Letters = Should_Partial ? 1 + Math.floor(Math.random() * Math.min(3, Target_Units - 1)) : 0;
    let Autocorrect_Limit = Get_Autocorrect_Limit({Level: State.upgrades.autocorrect.level});
    let Should_Autocorrect = Status === "error" && State.document.autocorrect_used < Autocorrect_Limit;

    if (Should_Partial)
    {
        Status = "partial";
        Should_Autocorrect = false;
        State.document.partial_words_created += 1;
    }

    if (Should_Autocorrect)
    {
        // 3. Mutation: eligible error word -> document autocorrect counter -> payout and future error eligibility.
        State.document.autocorrect_used += 1;
    }

    return {
        id: `word-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        target_units: Target_Units,
        units: 0,
        full_length: Target_Units,
        visible_length: Target_Units - Missing_Letters,
        missing_letters: Missing_Letters,
        width: (Target_Units - Missing_Letters) * Width_Per_Unit,
        status: Status,
        visual_style: Should_Partial ? "partialSquareRight" : "rounded",
        ghost: false,
        correction_timer: Should_Autocorrect ? Autocorrect_Delay_Seconds : 0,
        correction_status: Should_Autocorrect
            ? State.upgrades.autocorrect.level >= 5 ? "bonus" : "corrected"
            : null
    };
}

// 3. Mutation: active_word child -> document.typing_lines child list -> Paper_Typing_Line rendering; moves a finished typed word into the player section.
function Commit_Active_Word({State})
{
    let Word = State.document.active_word;

    if (!Word)
    {
        return;
    }

    // 3. Mutation: Finished words are committed to document.typing_lines, keeping player text in the blank section instead of the grey prefilled sections.
    let Lines = State.document.typing_lines;
    let Current_Line = Lines[Lines.length - 1];
    let Needed_Width = Current_Line.words.length > 0 ? Word.width + Space_Width : Word.width;

    if (Current_Line.width + Needed_Width > Max_Line_Width)
    {
        Current_Line = Create_Line({Index: Lines.length});
        Lines.push(Current_Line);
        Needed_Width = Word.width;
    }

    Current_Line.words.push({...Word, units: Word.target_units});
    Current_Line.width += Needed_Width;

    if (Word.status === "partial" && Word.missing_letters > 0)
    {
        State.document.progress -= Word.missing_letters;
    }

    State.document.active_word = null;
}

// 3. Mutation: buffered input unit -> document progress/active word -> completion or continued rendering.
function Add_One_Input_Unit({State})
{
    if (!State.document.active_word)
    {
        State.document.active_word = Create_Fake_Word({State});
    }

    // 3. Mutation: Each unit updates active word, document progress, and the onboarding flag consumed by the paper UI.
    State.document.instruction_visible = false;
    State.document.active_word.units += 1;
    State.document.typed_input_units += 1;
    State.document.progress += 100 / State.document.required_input_units;

    if (State.document.active_word.units >= State.document.active_word.target_units)
    {
        Commit_Active_Word({State});
    }
}

// 2. Input: App frame loop -> Apply_Typing_Input -> document mutation and optional prediction bonus; this is the main player typing action.
export function Apply_Typing_Input({State, Input_Units, Is_Player_Input = true})
{
    let Next_State = Clone_State({State});

    if (Next_State.ui.paper_phase !== "active")
    {
        // 2. Input: Transition states lock typing so buffered keys cannot modify outgoing or incoming papers.
        return Next_State;
    }

    for (let Index = 0; Index < Input_Units; Index += 1)
    {
        Add_One_Input_Unit({State: Next_State});

        if (Should_Complete_Document({State: Next_State}))
        {
            return Complete_Current_Document({State: Next_State});
        }
    }

    if (Is_Player_Input)
    {
        // 3. Upgrade: Player-only input advances the Word Prediction streak; generated bonus input does not recurse into more streaks.
        Next_State.player_keypress_streak += Input_Units;

        while (Next_State.player_keypress_streak >= 3)
        {
            Next_State.player_keypress_streak -= 3;

            if (Next_State.upgrades.word_prediction.level > 0)
            {
                let Bonus_Input = Get_Word_Prediction_Units({
                    Level: Next_State.upgrades.word_prediction.level
                });
                Next_State.ui.ghost_timer = 1;
                Next_State = Apply_Typing_Input({
                    State: Next_State,
                    Input_Units: Bonus_Input,
                    Is_Player_Input: false
                });
            }
        }
    }

    return Next_State;
}

// 3. Completion: progress or typed units -> one completion trigger -> shared by typing and ribbon actions.
function Should_Complete_Document({State})
{
    return State.document.progress >= 100
        || State.document.typed_input_units >= State.document.available_input_units;
}

// 1. Creation: completion/debug state -> next document child -> applies forced type and AI Structure level in one place.
function Create_Next_Document({State, Documents_Completed})
{
    let Forced_Type = State.ui.forced_next_document_type;
    let Document = Create_Document({
        Documents_Completed,
        Forced_Type,
        AI_Structure_Level: State.upgrades.ai_structure.level
    });

    Document.instruction_visible = false;
    Document.slide_key = Documents_Completed;
    State.ui.forced_next_document_type = null;

    return Document;
}

// 3. Completion: active document -> payout/state counters/incoming document -> App stamp and paper transition.
export function Complete_Current_Document({State})
{
    let Next_State = Clone_State({State});

    if (Next_State.ui.paper_phase !== "active")
    {
        return Next_State;
    }

    // 3. Completion: Completion keeps the outgoing document in place, creates the incoming child document, and lets the frame phase promote it later.
    let Payout = Calculate_Document_Payout({State: Next_State});
    let Next_Documents_Completed = Next_State.documents_completed + 1;

    Next_State.money += Payout;
    Next_State.documents_completed = Next_Documents_Completed;
    Next_State.player_keypress_streak = 0;
    Next_State.document.completion_flash = 1;
    Next_State.ui.document_stamp = 1;
    Add_Money_Event({State: Next_State, Amount: Payout, Label: `+$${Payout}`});
    Next_State.ui.paper_phase = "stamp";
    Next_State.ui.paper_timer = 0;
    Next_State.ui.incoming_document = Create_Next_Document({
        State: Next_State,
        Documents_Completed: Next_Documents_Completed
    });
    Next_State.ui.zoom = Next_Documents_Completed > 25 ? 0.75 : Next_Documents_Completed > 10 ? 0.9 : 1;

    return Next_State;
}

// 3. Upgrade: App sidebar click -> shared upgrade purchase rule -> level/economy/UI feedback state.
export function Buy_Upgrade({State, Upgrade_Id})
{
    let Next_State = Clone_State({State});
    let Definition = Upgrade_Definitions[Upgrade_Id];

    if (!Definition || Next_State.documents_completed < Definition.unlock_documents)
    {
        return Next_State;
    }

    // 3. Upgrade: The purchase path uses the same price helper as the UI, keeping labels and affordability in sync.
    let Price = Get_Upgrade_Price({Upgrade_Id, State: Next_State});

    if (Next_State.money < Price)
    {
        return Next_State;
    }

    Next_State.money -= Price;
    Next_State.upgrades[Upgrade_Id].level += 1;
    if (Upgrade_Id === "template_libraries")
    {
        Next_State.upgrades.template_libraries.template_added_letters = Next_State.documents_completed;
    }
    Next_State.ui.ribbon_events.push({
        id: `ribbon-${Date.now()}-${Upgrade_Id}`,
        upgrade_id: Upgrade_Id,
        age: 0
    });
    Add_Money_Event({State: Next_State, Amount: -Price, Label: `-$${Price}`});

    return Next_State;
}

// 3. Employee: App hire click -> employee purchase rule -> employee bar and idle income state.
export function Hire_Employee({State})
{
    let Next_State = Clone_State({State});
    // 3. Employee: Hiring uses the same price helper as the card and updates the count consumed by idle income and the bottom bar.
    let Price = Calculate_Employee_Price({Employees_Count: Next_State.employees.count});

    if (Next_State.money < Price)
    {
        return Next_State;
    }

    Next_State.money -= Price;
    Next_State.employees.count += 1;
    Next_State.ui.employee_pulse = 1;
    Add_Money_Event({State: Next_State, Amount: -Price, Label: `-$${Price}`});

    return Next_State;
}

// 3. Debug: Debug_Panel command -> employee count mutation -> Employee_Bar verification helper.
export function Add_Employees({State, Count})
{
    let Next_State = Clone_State({State});

    Next_State.employees.count += Count;
    Next_State.ui.employee_pulse = 1;

    return Next_State;
}

// 3. Debug: Debug_Panel command -> direct employee count set -> high-count testing consumer.
export function Set_Employee_Count({State, Count})
{
    let Next_State = Clone_State({State});

    Next_State.employees.count = Count;
    Next_State.ui.employee_pulse = 1;

    return Next_State;
}

// 3. Frame: requestAnimationFrame loop -> engine timers/input-independent updates -> App render snapshot.
export function Apply_Frame({State, Delta_Seconds})
{
    let Next_State = Clone_State({State});

    // 3. Frame: Frame updates own time-based systems after any buffered input has already mutated the state.
    Update_Paper_Phase({State: Next_State, Delta_Seconds});
    Update_Autocorrect_Timers({State: Next_State, Delta_Seconds});
    Update_AI_Structure({State: Next_State, Delta_Seconds});

    Next_State.employees.tick_timer += Delta_Seconds;

    if (Next_State.employees.count > 0 && Next_State.employees.tick_timer >= 5)
    {
        let Ticks = Math.floor(Next_State.employees.tick_timer / 5);
        let Income = Ticks * Next_State.employees.count * Next_State.employees.productivity;

        Next_State.employees.tick_timer -= Ticks * 5;
        Next_State.money += Income;
        Add_Money_Event({State: Next_State, Amount: Income, Label: `+$${Income}`});
    }

    // 5. Feedback: UI event queues age out here so visual effects stay temporary and React only renders active feedback.
    Next_State.ui.money_events = Next_State.ui.money_events
        .map((Event) => ({...Event, age: Event.age + Delta_Seconds}))
        .filter((Event) => Event.age < 1.4);
    Next_State.ui.ribbon_events = Next_State.ui.ribbon_events
        .map((Event) => ({...Event, age: Event.age + Delta_Seconds}))
        .filter((Event) => Event.age < 1.1);
    Next_State.ui.employee_pulse = Math.max(0, Next_State.ui.employee_pulse - Delta_Seconds);
    Next_State.ui.document_stamp = Math.max(0, Next_State.ui.document_stamp - Delta_Seconds);
    Next_State.ui.ghost_timer = Math.max(0, Next_State.ui.ghost_timer - Delta_Seconds);
    Next_State.ui.ai_structure_flash = Math.max(0, Next_State.ui.ai_structure_flash - Delta_Seconds);
    Next_State.document.completion_flash = Math.max(0, Next_State.document.completion_flash - Delta_Seconds);

    return Next_State;
}

// 4. Transition: completion phase state -> paper timer progression -> incoming document becomes active child.
function Update_Paper_Phase({State, Delta_Seconds})
{
    if (State.ui.paper_phase === "active")
    {
        return;
    }

    State.ui.paper_timer += Delta_Seconds;

    if (State.ui.paper_phase === "stamp" && State.ui.paper_timer >= Done_Stamp_Seconds)
    {
        State.ui.paper_phase = "flight";
        State.ui.paper_timer = 0;
        return;
    }

    if (State.ui.paper_phase === "flight" && State.ui.paper_timer >= Paper_Flight_Seconds)
    {
        State.document = State.ui.incoming_document;
        State.ui.incoming_document = null;
        State.ui.paper_phase = "active";
        State.ui.paper_timer = 0;
    }
}

// 5. Feedback: AI Structure timer -> normal document layout -> player sees quick auto-format correction.
function Update_AI_Structure({State, Delta_Seconds})
{
    if (State.document.type !== "numbered_structure" || State.document.ai_structure_timer <= 0)
    {
        return;
    }

    State.document.ai_structure_timer -= Delta_Seconds;

    if (State.document.ai_structure_timer > 0)
    {
        return;
    }

    State.document.type = "normal";
    State.document.available_input_units = State.document.required_input_units;
    State.document.lines = Create_Prefilled_Lines({
        Documents_Completed: State.documents_completed,
        Line_Count: 4,
        Start_Index: 0
    });
    State.document.trailing_lines = Create_Prefilled_Lines({
        Documents_Completed: State.documents_completed + 4,
        Line_Count: 7,
        Start_Index: 5
    });
    State.document.typing_lines = [Create_Line({Index: 4})];
    State.document.active_word = null;
    State.ui.ai_structure_flash = 1;
}

// 5. Feedback: autocorrect timers -> word status changes -> App uses existing error/corrected styles.
function Update_Autocorrect_Timers({State, Delta_Seconds})
{
    // 5. Feedback: The inner word update is reused for active and committed words so delayed correction looks the same in every paper section.
    function Update_Word({Word})
    {
        if (!Word.correction_timer || Word.correction_timer <= 0)
        {
            return Word;
        }

        let Next_Timer = Word.correction_timer - Delta_Seconds;

        if (Next_Timer > 0)
        {
            return {...Word, correction_timer: Next_Timer};
        }

        return {
            ...Word,
            status: Word.correction_status,
            correction_timer: 0
        };
    }

    State.document.lines = State.document.lines.map((Line) => ({
        ...Line,
        words: Line.words.map((Word) => Update_Word({Word}))
    }));
    State.document.typing_lines = State.document.typing_lines.map((Line) => ({
        ...Line,
        words: Line.words.map((Word) => Update_Word({Word}))
    }));

    if (State.document.active_word)
    {
        State.document.active_word = Update_Word({Word: State.document.active_word});
    }
}

// 3. Debug: Debug_Panel money command -> wallet mutation -> normal Money_Overlay feedback consumer.
export function Add_Debug_Money({State, Amount})
{
    let Next_State = Clone_State({State});

    Next_State.money += Amount;
    Add_Money_Event({State: Next_State, Amount, Label: `+$${Amount}`});

    return Next_State;
}

// 3. Debug: Debug_Panel upgrade command -> upgrade levels and ribbon events -> sidebar/ribbon testing consumer.
export function Buy_All_Debug_Upgrades({State})
{
    let Next_State = Clone_State({State});

    Object.keys(Upgrade_Definitions).forEach((Upgrade_Id) =>
    {
        Next_State.upgrades[Upgrade_Id].level += 1;
        if (Upgrade_Id === "template_libraries")
        {
            Next_State.upgrades.template_libraries.template_added_letters = Next_State.documents_completed;
        }
        Next_State.ui.ribbon_events.push({
            id: `debug-ribbon-${Date.now()}-${Upgrade_Id}`,
            upgrade_id: Upgrade_Id,
            age: 0
        });
    });

    return Next_State;
}

// 3. Ribbon: root state -> current action summaries -> ribbon UI and debug inspection.
export function Get_Ribbon_Actions({State})
{
    return ["text_expansion", "template_libraries"]
        .filter((Upgrade_Id) => State.upgrades[Upgrade_Id].level > 0)
        .map((Upgrade_Id) =>
        {
            let Level = State.upgrades[Upgrade_Id].level;
            let Available_At = Calculate_Ribbon_Unlock_Letters({
                Required_Input_Letters: State.document.required_input_units,
                Upgrade_Level: Level
            });
            let Uses_Used = Upgrade_Id === "text_expansion"
                ? State.document.text_expansion_uses
                : State.document.template_libraries_uses;
            let Uses_Remaining = Math.max(0, Level - Uses_Used);

            return {
                id: Upgrade_Id,
                label: Upgrade_Definitions[Upgrade_Id].name,
                upgradeLevel: Level,
                usesRemainingThisDocument: Uses_Remaining,
                availableAtTypedLetters: Available_At,
                enabled: State.ui.paper_phase === "active"
                    && Uses_Remaining > 0
                    && State.document.typed_input_units >= Available_At
            };
        });
}

// 3. Ribbon: Text Expansion click -> partial words restored -> progress and completion update.
export function Use_Text_Expansion({State})
{
    let Next_State = Clone_State({State});
    let Action = Get_Ribbon_Actions({State: Next_State}).find((Item) => Item.id === "text_expansion");

    if (!Action || !Action.enabled)
    {
        return Next_State;
    }

    let Restored = 0;
    let Restore_Word = ({Word}) =>
    {
        if (Word.status !== "partial" || Word.missing_letters <= 0)
        {
            return Word;
        }

        Restored += Word.missing_letters;

        return {
            ...Word,
            visible_length: Word.full_length,
            missing_letters: 0,
            width: Word.full_length * Width_Per_Unit,
            status: "normal",
            visual_style: "rounded"
        };
    };

    Next_State.document.lines = Next_State.document.lines.map((Line) => ({
        ...Line,
        words: Line.words.map((Word) => Restore_Word({Word}))
    }));
    Next_State.document.typing_lines = Next_State.document.typing_lines.map((Line) => ({
        ...Line,
        words: Line.words.map((Word) => Restore_Word({Word}))
    }));

    if (Next_State.document.active_word)
    {
        Next_State.document.active_word = Restore_Word({Word: Next_State.document.active_word});
    }

    Next_State.document.progress += Restored;
    Next_State.document.text_expansion_uses += 1;
    Next_State.ui.ribbon_events.push({
        id: `text-expansion-${Date.now()}`,
        upgrade_id: "text_expansion",
        age: 0
    });

    if (Should_Complete_Document({State: Next_State}))
    {
        return Complete_Current_Document({State: Next_State});
    }

    return Next_State;
}

// 3. Ribbon: Template Libraries click -> yellow bonus chunk -> progress and completion update.
export function Use_Template_Libraries({State})
{
    let Next_State = Clone_State({State});
    let Action = Get_Ribbon_Actions({State: Next_State}).find((Item) => Item.id === "template_libraries");

    if (!Action || !Action.enabled)
    {
        return Next_State;
    }

    let Added_Letters = Math.max(1, Next_State.upgrades.template_libraries.template_added_letters);
    let Line = Next_State.document.typing_lines[Next_State.document.typing_lines.length - 1];
    let Width = Math.max(18, Math.min(Max_Line_Width, Added_Letters * Width_Per_Unit));
    let Bonus_Word = {
        id: `template-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        target_units: Added_Letters,
        units: Added_Letters,
        full_length: Added_Letters,
        visible_length: Added_Letters,
        missing_letters: 0,
        width: Width,
        status: "bonus",
        visual_style: "yellowBonus",
        ghost: false
    };
    let Needed_Width = Line.words.length > 0 ? Width + Space_Width : Width;

    if (Line.width + Needed_Width > Max_Line_Width)
    {
        Line = Create_Line({Index: Next_State.document.typing_lines.length});
        Next_State.document.typing_lines.push(Line);
        Needed_Width = Width;
    }

    Line.words.push(Bonus_Word);
    Line.width += Needed_Width;
    Next_State.document.progress += Added_Letters;
    Next_State.document.template_libraries_uses += 1;
    Next_State.ui.ribbon_events.push({
        id: `template-${Date.now()}`,
        upgrade_id: "template_libraries",
        age: 0
    });

    if (Should_Complete_Document({State: Next_State}))
    {
        return Complete_Current_Document({State: Next_State});
    }

    return Next_State;
}

// 3. Debug: debug panel -> upgrade ownership -> unlock current-scope additions without changing wallet.
export function Unlock_Debug_Upgrade({State, Upgrade_Id})
{
    let Next_State = Clone_State({State});

    if (!Next_State.upgrades[Upgrade_Id])
    {
        return Next_State;
    }

    Next_State.upgrades[Upgrade_Id].level = Math.max(1, Next_State.upgrades[Upgrade_Id].level);

    if (Upgrade_Id === "template_libraries")
    {
        Next_State.upgrades.template_libraries.template_added_letters = Next_State.documents_completed;
    }

    return Next_State;
}

// 3. Debug: selected next document type -> completion generator override.
export function Force_Next_Document_Type({State, Document_Type})
{
    let Next_State = Clone_State({State});

    Next_State.ui.forced_next_document_type = Document_Type;

    return Next_State;
}

// 3. Debug: current progress mutation -> progress bar/overflow tests.
export function Force_Progress({State, Progress})
{
    let Next_State = Clone_State({State});

    Next_State.document.progress = Progress;

    return Next_State;
}

// 3. Debug: backtick/fallback button -> ui.debug_open -> Debug_Panel conditional render.
export function Toggle_Debug({State})
{
    let Next_State = Clone_State({State});

    Next_State.ui.debug_open = !Next_State.ui.debug_open;

    return Next_State;
}

// 3. Debug: reset command -> new root state from Game_Data -> App rerenders start state.
export function Reset_Game()
{
    return Create_Game_State();
}
