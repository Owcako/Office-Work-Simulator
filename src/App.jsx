import {useEffect, useRef, useState} from "react";
import {Box, Button, HStack, Stack, Text} from "@chakra-ui/react";
import {
    Calculate_Employee_Price,
    Create_Game_State,
    Get_Autocorrect_Limit,
    Get_Upgrade_Price,
    Get_Word_Prediction_Units,
    Is_Valid_Typing_Key,
    Upgrade_Definitions
} from "./game/Game_Data.js";
import {
    Add_Debug_Money,
    Add_Employees,
    Apply_Frame,
    Apply_Typing_Input,
    Buy_All_Debug_Upgrades,
    Buy_Upgrade,
    Complete_Current_Document,
    Hire_Employee,
    Reset_Game,
    Set_Employee_Count,
    Toggle_Debug
} from "./game/Game_Engine.js";

function App()
{
    const [Game_State, Set_Game_State] = useState(() => Create_Game_State());
    const Input_Buffer = useRef({pending_keypresses: 0});
    const Last_Frame_Time = useRef(0);

    useEffect(() =>
    {
        function On_Key_Down(Event)
        {
            if (Event.key === "`")
            {
                Event.preventDefault();
                Set_Game_State((State) => Toggle_Debug({State}));
                return;
            }

            if (!Is_Valid_Typing_Key({Event}))
            {
                if (["Tab", "Backspace", "Enter", "Escape"].includes(Event.key))
                {
                    Event.preventDefault();
                }

                return;
            }

            Input_Buffer.current.pending_keypresses += 1;
        }

        window.addEventListener("keydown", On_Key_Down);

        return () =>
        {
            window.removeEventListener("keydown", On_Key_Down);
        };
    }, []);

    useEffect(() =>
    {
        let Animation_Id = 0;

        function Run_Frame(Time)
        {
            let Delta_Seconds = Last_Frame_Time.current ? (Time - Last_Frame_Time.current) / 1000 : 0;
            let Pending_Keypresses = Input_Buffer.current.pending_keypresses;

            Last_Frame_Time.current = Time;
            Input_Buffer.current.pending_keypresses = 0;

            Set_Game_State((State) =>
            {
                let Next_State = State;

                if (Pending_Keypresses > 0)
                {
                    Next_State = Apply_Typing_Input({
                        State: Next_State,
                        Input_Units: Pending_Keypresses,
                        Is_Player_Input: true
                    });
                }

                return Apply_Frame({State: Next_State, Delta_Seconds});
            });

            Animation_Id = requestAnimationFrame(Run_Frame);
        }

        Animation_Id = requestAnimationFrame(Run_Frame);

        return () =>
        {
            cancelAnimationFrame(Animation_Id);
        };
    }, []);

    function Handle_Buy_Upgrade({Upgrade_Id})
    {
        Set_Game_State((State) => Buy_Upgrade({State, Upgrade_Id}));
    }

    function Handle_Hire_Employee()
    {
        Set_Game_State((State) => Hire_Employee({State}));
    }

    function Handle_Debug_Action({Action})
    {
        Set_Game_State((State) =>
        {
            if (Action === "money")
            {
                return Add_Debug_Money({State, Amount: 1000});
            }

            if (Action === "complete")
            {
                return Complete_Current_Document({State});
            }

            if (Action === "employees")
            {
                return Add_Employees({State, Count: 10});
            }

            if (Action === "upgrades")
            {
                return Buy_All_Debug_Upgrades({State});
            }

            if (Action === "hundred")
            {
                return Set_Employee_Count({State, Count: 100});
            }

            if (Action === "toggle")
            {
                return Toggle_Debug({State});
            }

            return Reset_Game();
        });
    }

    return (
        <Office_Work_View
            State={Game_State}
            On_Buy_Upgrade={Handle_Buy_Upgrade}
            On_Hire_Employee={Handle_Hire_Employee}
            On_Debug_Action={Handle_Debug_Action}
        />
    );
}

function Office_Work_View({State, On_Buy_Upgrade, On_Hire_Employee, On_Debug_Action})
{
    let Employee_Price = Calculate_Employee_Price({Employees_Count: State.employees.count});
    let Progress = Math.round(State.document.progress);

    return (
        <Box className="app-shell">
            <Money_Overlay State={State} />
            <Document_Counter State={State} />
            <Box className="title-bar">
                <Box className="app-icon">OW</Box>
                <Text className="title-text">Office Work Simulator</Text>
            </Box>
            <Box className="ribbon-bar">
                <HStack className="ribbon-left">
                    <Button size="sm" variant="ghost">File</Button>
                    <Button size="sm" variant="ghost">Review</Button>
                    <Button size="sm" variant="ghost">Submit</Button>
                </HStack>
                <HStack className="ribbon-tools">
                    {Object.entries(Upgrade_Definitions).map(([Upgrade_Id, Definition]) =>
                    {
                        let Level = State.upgrades[Upgrade_Id].level;
                        let Is_Unlocked = State.documents_completed >= Definition.unlock_documents;

                        if (!Is_Unlocked || Level <= 0)
                        {
                            return null;
                        }

                        return (
                            <Box
                                className={`ribbon-tool ${State.ui.ribbon_events.some((Event) => Event.upgrade_id === Upgrade_Id) ? "print-pop" : ""}`}
                                key={Upgrade_Id}
                            >
                                {Definition.name} L{Level}
                            </Box>
                        );
                    })}
                </HStack>
            </Box>
            <Box className="workspace">
                <Box className="editor-zone">
                    <Box className="progress-track">
                        <Box className="progress-fill" style={{width: `${Progress}%`}} />
                    </Box>
                    <Box className="camera-layer" style={{transform: `scale(${State.ui.zoom})`}}>
                        <Paper_Document State={State} />
                    </Box>
                </Box>
                <Upgrade_Sidebar State={State} On_Buy_Upgrade={On_Buy_Upgrade} Employee_Price={Employee_Price} On_Hire_Employee={On_Hire_Employee} />
            </Box>
            <Employee_Bar State={State} />
            {State.ui.debug_open && <Debug_Panel On_Debug_Action={On_Debug_Action} />}
            <button className="debug-fallback" onClick={() => On_Debug_Action({Action: "toggle"})} aria-label="Hidden debug fallback" />
        </Box>
    );
}

function Money_Overlay({State})
{
    return (
        <Box className="money-overlay">
            <span className="money-icon">$</span>
            <span>${State.money.toLocaleString()}</span>
            {State.ui.money_events.map((Event) => (
                <span className={`money-float ${Event.amount < 0 ? "money-loss" : ""}`} key={Event.id}>
                    {Event.label}
                </span>
            ))}
        </Box>
    );
}

function Document_Counter({State})
{
    return (
        <Box className={`document-counter ${State.ui.document_stamp > 0 ? "stamp-pop" : ""}`}>
            <span>{State.documents_completed}</span>
            <span className="document-icon">DONE</span>
        </Box>
    );
}

function Paper_Document({State})
{
    let Is_Flight = State.ui.paper_phase === "flight";

    return (
        <Box className={Is_Flight ? "paper-stage flight-stage" : "paper-stage"}>
            <Paper_Surface
                State={State}
                Document={State.document}
                Motion_Class={Is_Flight ? "paper-out" : ""}
                Show_Stamp={State.document.completion_flash > 0}
            />
            {Is_Flight && State.ui.incoming_document && (
                <Paper_Surface
                    State={State}
                    Document={State.ui.incoming_document}
                    Motion_Class="paper-in"
                    Show_Stamp={false}
                />
            )}
        </Box>
    );
}

function Paper_Surface({State, Document, Motion_Class, Show_Stamp})
{
    return (
        <Box className={`paper ${Motion_Class} document-${Document.slide_key}`}>
            {Show_Stamp && <Box className="done-stamp">DONE</Box>}
            {Document.instruction_visible && (
                <Box className="first-instruction">Press any letter key to start working.</Box>
            )}
            <Stack className="fake-lines">
                {Document.lines.map((Line, Index) => (
                    <Paper_Line
                        State={State}
                        Document={Document}
                        Line={Line}
                        Is_Last_Line={Index === Document.lines.length - 1}
                        key={Line.id}
                    />
                ))}
            </Stack>
        </Box>
    );
}

function Paper_Line({State, Document, Line, Is_Last_Line})
{
    let Active_Word = Is_Last_Line ? Document.active_word : null;
    let Prediction_Units = Get_Word_Prediction_Units({
        Level: State.upgrades.word_prediction.level
    });

    return (
        <HStack className={Active_Word || Is_Last_Line ? "fake-line active-line" : "fake-line"}>
            {Line.words.map((Word) => (
                <span className={`fake-word ${Word.status}`} style={{width: `${Word.width}px`}} key={Word.id} />
            ))}
            {Active_Word ? (
                <>
                    <span
                        className={`fake-word active ${Active_Word.status}`}
                        style={{width: `${Math.max(8, Active_Word.units * 6)}px`}}
                    />
                    <span className="cursor" />
                    {State.ui.ghost_timer > 0 && Prediction_Units > 0 && (
                        <span className="fake-word ghost" style={{width: `${Math.max(18, Prediction_Units * 6)}px`}} />
                    )}
                </>
            ) : (
                Is_Last_Line && (
                    <>
                        <span className="typing-blank" />
                        <span className="cursor" />
                    </>
                )
            )}
        </HStack>
    );
}

function Upgrade_Sidebar({State, On_Buy_Upgrade, Employee_Price, On_Hire_Employee})
{
    return (
        <Box className="upgrade-sidebar">
            <Text className="sidebar-title">Utilities</Text>
            {Object.entries(Upgrade_Definitions).map(([Upgrade_Id, Definition]) =>
            {
                let Level = State.upgrades[Upgrade_Id].level;
                let Price = Get_Upgrade_Price({Upgrade_Id, State});
                let Is_Unlocked = State.documents_completed >= Definition.unlock_documents;
                let Is_Affordable = State.money >= Price;

                return (
                    <Box className={`upgrade-card ${!Is_Unlocked ? "locked-card" : ""}`} key={Upgrade_Id}>
                        <Text className="card-title">{Definition.name}</Text>
                        <Text className="card-line">Level {Level}</Text>
                        <Text className="card-line">{Get_Upgrade_Effect_Text({Upgrade_Id, Level})}</Text>
                        <Button
                            className="buy-button"
                            disabled={!Is_Unlocked || !Is_Affordable}
                            onClick={() => On_Buy_Upgrade({Upgrade_Id})}
                        >
                            {Is_Unlocked ? `Buy $${Price}` : `Unlock at ${Definition.unlock_documents} docs`}
                        </Button>
                    </Box>
                );
            })}
            <Box className="upgrade-card employee-card">
                <Text className="card-title">Employees</Text>
                <Text className="card-line">Count {State.employees.count.toLocaleString()}</Text>
                <Text className="card-line">Idle +${State.employees.count * State.employees.productivity} / 5s</Text>
                <Button className="hire-button" disabled={State.money < Employee_Price} onClick={On_Hire_Employee}>
                    Hire ${Employee_Price}
                </Button>
            </Box>
        </Box>
    );
}

function Get_Upgrade_Effect_Text({Upgrade_Id, Level})
{
    if (Upgrade_Id === "word_prediction")
    {
        return Level > 0 ? `Predicts ${Get_Word_Prediction_Units({Level})} units` : "Adds ghost text";
    }

    return Level > 0 ? `Fixes ${Get_Autocorrect_Limit({Level})} errors/doc` : "Fixes red errors";
}

function Employee_Bar({State})
{
    return (
        <Box className="employee-bar">
            <span className={State.ui.employee_pulse > 0 ? "employee-count pulse" : "employee-count"}>
                EMPLOYEES: {State.employees.count.toLocaleString()}
            </span>
        </Box>
    );
}

function Debug_Panel({On_Debug_Action})
{
    return (
        <Box className="debug-panel">
            <Text className="debug-title">Debug</Text>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "money"})}>Add $1000</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "complete"})}>Complete current document instantly</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "employees"})}>Add 10 employees</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "upgrades"})}>Buy +1 level of each implemented upgrade</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "hundred"})}>Set employee count to 100</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "reset"})}>Reset all game state</Button>
        </Box>
    );
}

export default App;
