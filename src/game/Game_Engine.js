// 1. Import: Game_Data source values -> Game_Engine rule functions -> App action handlers; engine imports only data/contracts it consumes to mutate state.
import {
    Calculate_Document_Payout,
    Calculate_Employee_Price,
    Calculate_Error_Count,
    Autocorrect_Delay_Seconds,
    Create_Document,
    Create_Game_State,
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
function Create_Fake_Word({State})
{
    // 1. Creation: The word stores its own size, status, and delayed correction data so React can render it without recalculating gameplay rules.
    let Target_Units = 2 + Math.floor(Math.random() * 8);
    let Error_Count = Calculate_Error_Count({Documents_Completed: State.documents_completed});
    let Should_Error = Error_Count > 0 && Math.random() < Math.min(0.32, Error_Count * 0.08);
    let Status = Should_Error ? "error" : "normal";
    let Autocorrect_Limit = Get_Autocorrect_Limit({Level: State.upgrades.autocorrect.level});
    let Should_Autocorrect = Status === "error" && State.document.autocorrect_used < Autocorrect_Limit;

    if (Should_Autocorrect)
    {
        // 3. Mutation: eligible error word -> document autocorrect counter -> payout and future error eligibility.
        State.document.autocorrect_used += 1;
    }

    return {
        id: `word-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        target_units: Target_Units,
        units: 0,
        width: Target_Units * Width_Per_Unit,
        status: Status,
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
    State.document.progress = Math.min(100, State.document.typed_input_units / State.document.required_input_units * 100);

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

        if (Next_State.document.progress >= 100)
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
    Next_State.document.progress = 100;
    Next_State.ui.document_stamp = 1;
    Add_Money_Event({State: Next_State, Amount: Payout, Label: `+$${Payout}`});
    Next_State.ui.paper_phase = "stamp";
    Next_State.ui.paper_timer = 0;
    Next_State.ui.incoming_document = Create_Document({Documents_Completed: Next_Documents_Completed});
    Next_State.ui.incoming_document.instruction_visible = false;
    Next_State.ui.incoming_document.slide_key = Next_Documents_Completed;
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
        Next_State.ui.ribbon_events.push({
            id: `debug-ribbon-${Date.now()}-${Upgrade_Id}`,
            upgrade_id: Upgrade_Id,
            age: 0
        });
    });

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
