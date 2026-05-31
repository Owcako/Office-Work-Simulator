// 1. Creation: Game_Data constants -> Game_Engine wrapping -> App paper rendering; these values define the document geometry owned by the data layer.
export const Width_Per_Unit = 6;
export const Space_Width = 5;
export const Max_Line_Width = 430;

// 1. Creation: Game_Data timing constants -> Game_Engine frame updates -> App feedback rendering; these values coordinate runtime effects without putting timing rules in React.
export const Employee_Tick_Seconds = 5;
export const Done_Stamp_Seconds = 1;
export const Paper_Flight_Seconds = 0.34;
export const Autocorrect_Delay_Seconds = 0.5;
export const AI_Structure_Delay_Seconds = 0.1;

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
    },
    text_expansion: {
        id: "text_expansion",
        name: "Text Expansion",
        base_price: 150,
        price_growth: 1.35,
        unlock_documents: 10
    },
    template_libraries: {
        id: "template_libraries",
        name: "Template Libraries",
        base_price: 250,
        price_growth: 1.35,
        unlock_documents: 20
    },
    ai_structure: {
        id: "ai_structure",
        name: "AI Structure",
        base_price: 400,
        price_growth: 1.35,
        unlock_documents: 30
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
export function Create_Document({Documents_Completed, Forced_Type = null, AI_Structure_Level = 0})
{
    // 1. Creation: Document layout is split into grey top text, player typing lines, and grey trailing text before React receives it.
    let Required_Input_Units = Calculate_Required_Input_Units({Documents_Completed});
    let Document_Type = Forced_Type || Choose_Document_Type({
        Documents_Completed
    });
    let Before_Line_Count = 3 + Math.floor(Math.random() * 5);
    let After_Line_Count = 6 + Math.floor(Math.random() * 6);
    let Lines = Document_Type === "numbered_structure"
        ? Create_Structured_Lines({Documents_Completed})
        : Create_Prefilled_Lines({
            Documents_Completed,
            Line_Count: Before_Line_Count,
            Start_Index: 0
        });
    let Trailing_Lines = Document_Type === "numbered_structure"
        ? []
        : Create_Prefilled_Lines({
            Documents_Completed: Documents_Completed + Before_Line_Count,
            Line_Count: After_Line_Count,
            Start_Index: Before_Line_Count + 1
        });
    let Available_Input_Units = Document_Type === "numbered_structure" && AI_Structure_Level <= 0
        ? Math.ceil(Required_Input_Units * 0.5)
        : Required_Input_Units;

    return {
        id: `document-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        type: Document_Type,
        progress: 0,
        required_input_units: Required_Input_Units,
        available_input_units: Available_Input_Units,
        typed_input_units: 0,
        lines: Lines,
        typing_lines: [Create_Line({Index: Before_Line_Count})],
        trailing_lines: Trailing_Lines,
        active_word: null,
        autocorrect_used: 0,
        text_expansion_uses: 0,
        template_libraries_uses: 0,
        partial_words_created: 0,
        partial_words_target: Calculate_Partial_Word_Target({Documents_Completed, Document_Type}),
        ai_structure_timer: Document_Type === "numbered_structure" && AI_Structure_Level > 0
            ? AI_Structure_Delay_Seconds
            : 0,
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
            autocorrect: {level: 0},
            text_expansion: {level: 0},
            template_libraries: {level: 0, template_added_letters: 0},
            ai_structure: {level: 0}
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
            incoming_document: null,
            forced_next_document_type: null,
            ai_structure_flash: 0
        }
    };
}

// 1. Creation: document count and debug override -> document type -> Create_Document layout branch.
export function Choose_Document_Type({Documents_Completed})
{
    if (Documents_Completed >= 30)
    {
        let Completed_After_Threshold = Documents_Completed - 30;
        let Chance = Math.min(0.6, 0.1 + Completed_After_Threshold * 0.03);

        if (Math.random() < Chance)
        {
            return "numbered_structure";
        }
    }

    if (Documents_Completed >= 10 && Math.random() < 0.45)
    {
        return "partial_word";
    }

    return "normal";
}

// 1. Creation: document pressure -> partial word target -> typing word generator damage cap.
export function Calculate_Partial_Word_Target({Documents_Completed, Document_Type})
{
    if (Document_Type !== "partial_word" || Documents_Completed < 10)
    {
        return 0;
    }

    return 1 + Math.floor((Documents_Completed - 10) / 3);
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
                full_length: Units,
                visible_length: Units,
                missing_letters: 0,
                width: Units * Width_Per_Unit,
                status: "prefill",
                visual_style: "rounded",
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

// 1. Creation: numbered document type -> temporary structured layout -> UI shows AI Structure before conversion.
export function Create_Structured_Lines({Documents_Completed})
{
    let Lines = [];
    let Heading = Create_Line({Index: 0});

    Heading.layout = "heading";
    Heading.words.push({
        id: `heading-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        target_units: 34,
        units: 34,
        full_length: 34,
        visible_length: 34,
        missing_letters: 0,
        width: 34 * Width_Per_Unit,
        status: "prefill",
        visual_style: "rounded",
        ghost: false
    });
    Heading.width = Heading.words[0].width;
    Lines.push(Heading);

    let Top_Right = Create_Line({Index: 1});

    Top_Right.layout = "top_right";
    for (let Index = 0; Index < 3; Index += 1)
    {
        let Units = 3 + Index;
        let Word = {
            id: `structured-note-${Date.now()}-${Index}-${Math.random().toString(16).slice(2)}`,
            target_units: Units,
            units: Units,
            full_length: Units,
            visible_length: Units,
            missing_letters: 0,
            width: Units * Width_Per_Unit,
            status: "prefill",
            visual_style: "rounded",
            ghost: false
        };

        Top_Right.words.push(Word);
        Top_Right.width += Word.width + (Index > 0 ? Space_Width : 0);
    }
    Lines.push(Top_Right);

    for (let Index = 0; Index < 5; Index += 1)
    {
        let Line = Create_Line({Index: Index + 2});

        Line.layout = "numbered";
        Line.number = Index + 1;
        for (let Word_Index = 0; Word_Index < 5; Word_Index += 1)
        {
            let Units = 3 + (Documents_Completed + Index + Word_Index) % 7;
            let Word = {
                id: `structured-${Date.now()}-${Index}-${Word_Index}-${Math.random().toString(16).slice(2)}`,
                target_units: Units,
                units: Units,
                full_length: Units,
                visible_length: Units,
                missing_letters: 0,
                width: Units * Width_Per_Unit,
                status: "prefill",
                visual_style: "rounded",
                ghost: false
            };
            let Needed_Width = Line.words.length > 0 ? Word.width + Space_Width : Word.width;

            if (Line.width + Needed_Width > Max_Line_Width - 60)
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

    let Progress_Multiplier = Math.max(0, State.document.progress) / 100;

    return Math.max(1, Math.round(Base_Payout * Progress_Multiplier * (Penalty_Multiplier + Bonus_Multiplier + Prediction_Bonus)));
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

// 4. Consumption: upgrade level/document requirement -> ribbon availability -> engine and UI share one unlock value.
export function Calculate_Ribbon_Unlock_Letters({Required_Input_Letters, Upgrade_Level})
{
    if (Upgrade_Level <= 0)
    {
        return Number.POSITIVE_INFINITY;
    }

    let Button_Unlock_Ratio = Math.max(0.1, 0.5 - (Upgrade_Level - 1) * 0.05);

    return Math.ceil(Required_Input_Letters * Button_Unlock_Ratio);
}

// 4. Consumption: document progress -> progress bar segments -> UI can show gold overflow without changing engine state.
export function Get_Progress_Segments({Progress})
{
    return {
        normal_progress: Math.min(100, Math.max(0, Progress)),
        overflow_progress: Math.max(0, Progress - 100)
    };
}
