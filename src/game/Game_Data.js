// 1. Creation: Game_Data constants -> Game_Engine wrapping -> App paper rendering; these values define the document geometry owned by the data layer.
export const Width_Per_Unit = 6;
export const Space_Width = 5;
export const Max_Line_Width = 430;

// 1. Creation: Game_Data timing constants -> Game_Engine frame updates -> App feedback rendering; these values coordinate runtime effects without putting timing rules in React.
export const Employee_Tick_Seconds = 5;
export const Done_Stamp_Seconds = 1;
export const Paper_Flight_Seconds = 0.34;
export const Autocorrect_Delay_Seconds = 0.5;

// 1. Creation: Game_Data upgrade catalog -> Game_Engine purchase/effect checks -> App sidebar/ribbon display; this is the shared source for upgrade identity and pricing.
export const Upgrade_Definitions = {
    word_prediction: {
        id: "word_prediction",
        name: "Word Prediction",
        base_price: 75,
        price_growth: 1.35,
        unlock_documents: 0
    },
    autocorrect: {
        id: "autocorrect",
        name: "Autocorrect",
        base_price: 50,
        price_growth: 1.35,
        unlock_documents: 3
    }
};

// 1. Creation: documents completed -> document requirement -> engine completion progress; creates the scaling target consumed by new document state.
export function Calculate_Required_Input_Units({Documents_Completed})
{
    if (Documents_Completed <= 10)
    {
        return 10 + Documents_Completed * 2;
    }

    if (Documents_Completed <= 25)
    {
        return 30 + (Documents_Completed - 10) * 3;
    }

    return 75 + (Documents_Completed - 25) * 5;
}

// 1. Creation: Game_Data creates Document state -> Game_Engine mutates it -> App renders paper sections; this is the parent object for one active fake document.
export function Create_Document({Documents_Completed})
{
    // 1. Creation: Document layout is split into grey top text, player typing lines, and grey trailing text before React receives it.
    let Required_Input_Units = Calculate_Required_Input_Units({Documents_Completed});
    let Before_Line_Count = 3 + Math.floor(Math.random() * 5);
    let After_Line_Count = 6 + Math.floor(Math.random() * 6);
    let Lines = Create_Prefilled_Lines({
        Documents_Completed,
        Line_Count: Before_Line_Count,
        Start_Index: 0
    });
    let Trailing_Lines = Create_Prefilled_Lines({
        Documents_Completed: Documents_Completed + Before_Line_Count,
        Line_Count: After_Line_Count,
        Start_Index: Before_Line_Count + 1
    });

    return {
        id: `document-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        progress: 0,
        required_input_units: Required_Input_Units,
        typed_input_units: 0,
        lines: Lines,
        typing_lines: [Create_Line({Index: Before_Line_Count})],
        trailing_lines: Trailing_Lines,
        active_word: null,
        autocorrect_used: 0,
        instruction_visible: true,
        completion_flash: 0,
        slide_key: 0
    };
}

// 1. Creation: Game_Data creates root Game state -> App useState owns it -> Game_Engine actions mutate cloned snapshots; this parent object is the whole game contract.
export function Create_Game_State()
{
    return {
        money: 0,
        documents_completed: 0,
        player_keypress_streak: 0,
        // 1. Creation: document child state -> engine document rules -> App paper rendering.
        document: Create_Document({Documents_Completed: 0}),
        // 1. Creation: upgrade child state -> Buy_Upgrade levels -> sidebar/ribbon/effect helpers.
        upgrades: {
            word_prediction: {level: 0},
            autocorrect: {level: 0}
        },
        // 1. Creation: employee child state -> idle income frame logic -> employee bar and money feedback.
        employees: {
            count: 0,
            productivity: 10,
            tick_timer: 0
        },
        // 1. Creation: UI child state -> Game_Engine feedback timers -> App visual components.
        ui: {
            zoom: 1,
            money_events: [],
            ribbon_events: [],
            employee_pulse: 0,
            document_stamp: 0,
            ghost_timer: 0,
            debug_open: false,
            paper_phase: "active",
            paper_timer: 0,
            incoming_document: null
        }
    };
}

// 1. Creation: line factory -> document line arrays -> App line rendering; this child object owns one engine-wrapped row of fake words.
export function Create_Line({Index})
{
    return {
        id: `line-${Date.now()}-${Index}-${Math.random().toString(16).slice(2)}`,
        words: [],
        width: 0
    };
}

// 1. Creation: fake document filler -> document top/trailing arrays -> App static grey text; creates non-player paper content around the typing section.
export function Create_Prefilled_Lines({Documents_Completed, Line_Count = 3, Start_Index = 0})
{
    // 1. Creation: This generator creates stable line/word objects so the App only renders existing document structure.
    let Lines = [];

    for (let Index = 0; Index < Line_Count; Index += 1)
    {
        let Line = Create_Line({Index: Start_Index + Index});
        let Word_Count = Index === Line_Count - 1 ? 4 + Index % 2 : 7 + Index % 4;

        for (let Word_Index = 0; Word_Index < Word_Count; Word_Index += 1)
        {
            let Units = 2 + (Documents_Completed + Index + Word_Index * 2) % 8;
            let Word = {
                id: `prefill-${Date.now()}-${Start_Index + Index}-${Word_Index}-${Math.random().toString(16).slice(2)}`,
                target_units: Units,
                units: Units,
                width: Units * Width_Per_Unit,
                status: "prefill",
                ghost: false
            };
            let Needed_Width = Line.words.length > 0 ? Word.width + Space_Width : Word.width;

            if (Line.width + Needed_Width > Max_Line_Width)
            {
                break;
            }

            Line.words.push(Word);
            Line.width += Needed_Width;
        }

        Lines.push(Line);
    }

    return Lines;
}

// 1. Creation: upgrade definition values -> price helper -> App card and Buy_Upgrade guard.
export function Calculate_Upgrade_Price({Base_Price, Price_Growth, Level})
{
    return Math.round(Base_Price * Price_Growth ** Level);
}

// 4. Consumption: App/Engine asks current price -> Game_Data reads definition/state -> purchase UI and affordability share one value.
export function Get_Upgrade_Price({Upgrade_Id, State})
{
    let Definition = Upgrade_Definitions[Upgrade_Id];

    return Calculate_Upgrade_Price({
        Base_Price: Definition.base_price,
        Price_Growth: Definition.price_growth,
        Level: State.upgrades[Upgrade_Id].level
    });
}

// 1. Creation: employee count -> employee price -> hire card and Hire_Employee affordability.
export function Calculate_Employee_Price({Employees_Count})
{
    return Math.round(100 * 1.08 ** Employees_Count);
}

// 2. Input: browser keydown event -> validity filter -> input buffer; rejects keys before the engine sees them.
export function Is_Valid_Typing_Key({Event})
{
    if (Event.repeat)
    {
        return false;
    }

    if (Event.ctrlKey || Event.altKey || Event.metaKey)
    {
        return false;
    }

    if (Event.key.length !== 1)
    {
        return false;
    }

    return true;
}

// 1. Creation: document count -> error pressure value -> fake word generation and payout penalties.
export function Calculate_Error_Count({Documents_Completed})
{
    if (Documents_Completed < 3)
    {
        return 0;
    }

    return 1 + Math.floor(Documents_Completed / 5);
}

// 4. Consumption: completed document state -> payout calculation -> money mutation and money feedback.
export function Calculate_Document_Payout({State})
{
    // 4. Consumption: Payout combines document difficulty with upgrade effects so completion and money feedback share one reward source.
    let Base_Payout = State.document.required_input_units;
    let Error_Count = Calculate_Error_Count({Documents_Completed: State.documents_completed});
    let Corrected_Errors = Math.min(State.document.autocorrect_used, Error_Count);
    let Uncorrected_Errors = Math.max(0, Error_Count - Corrected_Errors);
    let Penalty_Multiplier = Math.max(0.25, 1 - Uncorrected_Errors * 0.05);
    let Bonus_Multiplier = State.upgrades.autocorrect.level >= 5 ? Corrected_Errors * 0.02 : 0;
    let Prediction_Bonus = State.upgrades.word_prediction.level >= 5 ? 0.05 : 0;

    return Math.max(1, Math.round(Base_Payout * (Penalty_Multiplier + Bonus_Multiplier + Prediction_Bonus)));
}

// 4. Consumption: upgrade level -> prediction units -> Game_Engine bonus input and App label.
export function Get_Word_Prediction_Units({Level})
{
    return Level > 0 ? 1 + Level : 0;
}

// 4. Consumption: upgrade level -> autocorrect per-document cap -> fake word correction and App label.
export function Get_Autocorrect_Limit({Level})
{
    return Level;
}
