export const Width_Per_Unit = 7;
export const Space_Width = 8;
export const Max_Line_Width = 520;
export const Employee_Tick_Seconds = 5;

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

export function Create_Document({Documents_Completed})
{
    let Required_Input_Units = Calculate_Required_Input_Units({Documents_Completed});

    return {
        id: `document-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        progress: 0,
        required_input_units: Required_Input_Units,
        typed_input_units: 0,
        lines: [Create_Line({Index: 0})],
        active_word: null,
        instruction_visible: true,
        completion_flash: 0,
        slide_key: 0
    };
}

export function Create_Game_State()
{
    return {
        money: 0,
        documents_completed: 0,
        player_keypress_streak: 0,
        document: Create_Document({Documents_Completed: 0}),
        upgrades: {
            word_prediction: {level: 0},
            autocorrect: {level: 0}
        },
        employees: {
            count: 0,
            productivity: 10,
            tick_timer: 0
        },
        ui: {
            zoom: 1,
            money_events: [],
            ribbon_events: [],
            employee_pulse: 0,
            document_stamp: 0,
            ghost_timer: 0,
            debug_open: false
        }
    };
}

export function Create_Line({Index})
{
    return {
        id: `line-${Date.now()}-${Index}-${Math.random().toString(16).slice(2)}`,
        words: [],
        width: 0
    };
}

export function Calculate_Upgrade_Price({Base_Price, Price_Growth, Level})
{
    return Math.round(Base_Price * Price_Growth ** Level);
}

export function Get_Upgrade_Price({Upgrade_Id, State})
{
    let Definition = Upgrade_Definitions[Upgrade_Id];

    return Calculate_Upgrade_Price({
        Base_Price: Definition.base_price,
        Price_Growth: Definition.price_growth,
        Level: State.upgrades[Upgrade_Id].level
    });
}

export function Calculate_Employee_Price({Employees_Count})
{
    return Math.round(100 * 1.08 ** Employees_Count);
}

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

export function Calculate_Error_Count({Documents_Completed})
{
    if (Documents_Completed < 3)
    {
        return 0;
    }

    return 1 + Math.floor(Documents_Completed / 5);
}

export function Calculate_Document_Payout({State})
{
    let Base_Payout = State.document.required_input_units;
    let Error_Count = Calculate_Error_Count({Documents_Completed: State.documents_completed});
    let Autocorrect_Level = State.upgrades.autocorrect.level;
    let Corrected_Errors = Math.min(Autocorrect_Level, Error_Count);
    let Uncorrected_Errors = Math.max(0, Error_Count - Corrected_Errors);
    let Penalty_Multiplier = Math.max(0.25, 1 - Uncorrected_Errors * 0.05);
    let Bonus_Multiplier = Autocorrect_Level >= 5 ? Corrected_Errors * 0.02 : 0;
    let Prediction_Bonus = State.upgrades.word_prediction.level >= 5 ? 0.05 : 0;

    return Math.max(1, Math.round(Base_Payout * (Penalty_Multiplier + Bonus_Multiplier + Prediction_Bonus)));
}
