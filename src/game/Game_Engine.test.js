import {describe, expect, it} from "vitest";
import {
    Calculate_Employee_Price,
    Calculate_Required_Input_Units,
    Calculate_Upgrade_Price,
    Autocorrect_Delay_Seconds,
    Create_Game_State,
    Done_Stamp_Seconds,
    Get_Autocorrect_Limit,
    Get_Word_Prediction_Units,
    Is_Valid_Typing_Key
} from "./Game_Data.js";
import {
    Add_Debug_Money,
    Apply_Frame,
    Apply_Typing_Input,
    Buy_Upgrade,
    Complete_Current_Document,
    Hire_Employee
} from "./Game_Engine.js";

function Fake_Event({Key, Repeat = false, Ctrl = false})
{
    return {
        key: Key,
        repeat: Repeat,
        ctrlKey: Ctrl,
        altKey: false,
        metaKey: false
    };
}

describe("game formulas", () =>
{
    it("uses the staged document scaling formula", () =>
    {
        expect(Calculate_Required_Input_Units({Documents_Completed: 0})).toBe(10);
        expect(Calculate_Required_Input_Units({Documents_Completed: 10})).toBe(30);
        expect(Calculate_Required_Input_Units({Documents_Completed: 11})).toBe(33);
        expect(Calculate_Required_Input_Units({Documents_Completed: 25})).toBe(75);
        expect(Calculate_Required_Input_Units({Documents_Completed: 26})).toBe(80);
    });

    it("calculates repeatable upgrade and employee prices", () =>
    {
        expect(Calculate_Upgrade_Price({Base_Price: 75, Price_Growth: 1.35, Level: 0})).toBe(75);
        expect(Calculate_Upgrade_Price({Base_Price: 75, Price_Growth: 1.35, Level: 2})).toBe(137);
        expect(Calculate_Employee_Price({Employees_Count: 0})).toBe(100);
        expect(Calculate_Employee_Price({Employees_Count: 1})).toBe(108);
    });
});

describe("input rules", () =>
{
    it("accepts normal typing and rejects invalid keys or repeats", () =>
    {
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "a"})})).toBe(true);
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "1"})})).toBe(true);
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "Shift"})})).toBe(false);
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "Backspace"})})).toBe(false);
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "a", Repeat: true})})).toBe(false);
        expect(Is_Valid_Typing_Key({Event: Fake_Event({Key: "a", Ctrl: true})})).toBe(false);
    });
});

describe("core gameplay", () =>
{
    it("completes one document once and pays money", () =>
    {
        let State = Create_Game_State();

        State = Apply_Typing_Input({State, Input_Units: 10});

        expect(State.documents_completed).toBe(1);
        expect(State.money).toBeGreaterThan(0);
        expect(State.document.progress).toBe(100);
        expect(State.ui.paper_phase).toBe("stamp");

        State = Apply_Frame({State, Delta_Seconds: Done_Stamp_Seconds});
        State = Apply_Frame({State, Delta_Seconds: 1});

        expect(State.document.progress).toBe(0);
        expect(State.document.required_input_units).toBe(12);
        expect(State.ui.paper_phase).toBe("active");
    });

    it("allows exact-price upgrade and employee purchases", () =>
    {
        let State = Create_Game_State();

        State.money = 75;
        State = Buy_Upgrade({State, Upgrade_Id: "word_prediction"});
        expect(State.money).toBe(0);
        expect(State.upgrades.word_prediction.level).toBe(1);

        State.money = 100;
        State = Hire_Employee({State});
        expect(State.money).toBe(0);
        expect(State.employees.count).toBe(1);
    });

    it("adds employee idle income after five seconds", () =>
    {
        let State = Create_Game_State();

        State.employees.count = 3;
        State = Apply_Frame({State, Delta_Seconds: 5});

        expect(State.money).toBe(30);
    });

    it("lets prediction bonus complete a document without double completion", () =>
    {
        let State = Create_Game_State();

        State = Add_Debug_Money({State, Amount: 1000});
        State = Buy_Upgrade({State, Upgrade_Id: "word_prediction"});
        State = Apply_Typing_Input({State, Input_Units: 9});

        expect(State.documents_completed).toBe(1);
        expect(State.ui.incoming_document.required_input_units).toBe(12);
        expect(Get_Word_Prediction_Units({Level: State.upgrades.word_prediction.level})).toBe(2);
    });

    it("debug completion uses the normal completion path", () =>
    {
        let State = Create_Game_State();

        State = Complete_Current_Document({State});

        expect(State.documents_completed).toBe(1);
        expect(State.money).toBeGreaterThan(0);
        expect(State.ui.money_events.length).toBeGreaterThan(0);
        expect(State.ui.paper_phase).toBe("stamp");
    });

    it("ignores typing input while a completed paper is transitioning", () =>
    {
        let State = Create_Game_State();

        State = Complete_Current_Document({State});
        State = Apply_Typing_Input({State, Input_Units: 5});

        expect(State.document.progress).toBe(100);
        expect(State.ui.incoming_document.typed_input_units).toBe(0);
    });

    it("uses displayed upgrade values for prediction and autocorrect", () =>
    {
        expect(Get_Word_Prediction_Units({Level: 4})).toBe(5);
        expect(Get_Autocorrect_Limit({Level: 3})).toBe(3);
    });

    it("limits autocorrect per document and resets on the next document", () =>
    {
        let State = Create_Game_State();

        State.documents_completed = 10;
        State.document.required_input_units = 100;
        State.upgrades.autocorrect.level = 1;

        let Original_Random = Math.random;

        Math.random = () => 0;

        State = Apply_Typing_Input({State, Input_Units: 20});

        Math.random = Original_Random;

        let Typed_Words = State.document.typing_lines
            .flatMap((Line) => Line.words)
        let Correctable_Words = Typed_Words
            .filter((Word) => Word.correction_status === "corrected");
        let Remaining_Errors = Typed_Words
            .filter((Word) => Word.status === "error" && !Word.correction_timer);

        expect(State.document.autocorrect_used).toBe(1);
        expect(Correctable_Words.length).toBe(1);
        expect(Correctable_Words[0].status).toBe("error");
        expect(Remaining_Errors.length).toBeGreaterThan(0);

        State = Apply_Frame({State, Delta_Seconds: Autocorrect_Delay_Seconds});

        Correctable_Words = State.document.typing_lines
            .flatMap((Line) => Line.words)
            .filter((Word) => Word.correction_status === "corrected");

        expect(Correctable_Words[0].status).toBe("corrected");

        State = Complete_Current_Document({State});
        State = Apply_Frame({State, Delta_Seconds: Done_Stamp_Seconds});
        State = Apply_Frame({State, Delta_Seconds: 1});

        expect(State.document.autocorrect_used).toBe(0);
    });
});
