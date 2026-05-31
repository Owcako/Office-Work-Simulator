// 1. Import: React/Chakra libraries -> App component tree -> visual shell and state lifecycle.
import {useEffect, useRef, useState} from "react";
import {Box, Button, HStack, Stack, Text} from "@chakra-ui/react";

// 1. Import: Game_Data contracts -> App display helpers -> UI labels/prices/input validation stay aligned with engine rules.
import {
    Calculate_Employee_Price,
    Create_Game_State,
    Get_Autocorrect_Limit,
    Get_Progress_Segments,
    Get_Upgrade_Price,
    Get_Word_Prediction_Units,
    Is_Valid_Typing_Key,
    Upgrade_Definitions
} from "./game/Game_Data.js";

// 1. Import: Game_Engine actions -> App handlers/frame loop -> game state is changed outside presentational components.
import {
    Add_Debug_Money,
    Add_Employees,
    Apply_Frame,
    Apply_Typing_Input,
    Buy_All_Debug_Upgrades,
    Buy_Upgrade,
    Complete_Current_Document,
    Force_Next_Document_Type,
    Force_Progress,
    Get_Ribbon_Actions,
    Hire_Employee,
    Reset_Game,
    Set_Employee_Count,
    Toggle_Debug,
    Unlock_Debug_Upgrade,
    Use_Template_Libraries,
    Use_Text_Expansion
} from "./game/Game_Engine.js";

// 2. React: root App owns state/buffers -> passes state and handlers to Office_Work_View -> child components only consume props.
function App()
{
    // 1. Creation: Create_Game_State -> React Game_State -> all rendered UI and engine actions share one root state.
    const [Game_State, Set_Game_State] = useState(() => Create_Game_State());
    // 2. Input: Refs hold runtime input/frame data between browser events and the frame loop without becoming render state.
    const Input_Buffer = useRef({pending_keypresses: 0});
    const Last_Frame_Time = useRef(0);

    // 2. Input: window keydown listener -> input buffer/debug toggle -> engine consumes buffered input later.
    useEffect(() =>
    {
        // 2. Input: Keydown either toggles debug or fills the buffer; normal typing does not directly update React state.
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

    // 3. Frame: requestAnimationFrame -> Apply_Typing_Input and Apply_Frame -> React receives one next state snapshot per frame.
    useEffect(() =>
    {
        let Animation_Id = 0;

        function Run_Frame(Time)
        {
            // 3. Frame: Each frame consumes pending input first, then lets the engine advance timers and feedback.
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

    // 3. Upgrade: Upgrade_Sidebar click -> App handler -> Buy_Upgrade engine action.
    function Handle_Buy_Upgrade({Upgrade_Id})
    {
        Set_Game_State((State) => Buy_Upgrade({State, Upgrade_Id}));
    }

    // 3. Employee: employee card click -> App handler -> Hire_Employee engine action.
    function Handle_Hire_Employee()
    {
        Set_Game_State((State) => Hire_Employee({State}));
    }

    // 3. Ribbon: ribbon click -> App handler -> matching engine document action.
    function Handle_Ribbon_Action({Action_Id})
    {
        Set_Game_State((State) =>
        {
            if (Action_Id === "text_expansion")
            {
                return Use_Text_Expansion({State});
            }

            if (Action_Id === "template_libraries")
            {
                return Use_Template_Libraries({State});
            }

            return State;
        });
    }

    // 3. Debug: Debug_Panel button -> App command router -> matching engine/debug action.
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

            if (Action === "unlock_text_expansion")
            {
                return Unlock_Debug_Upgrade({State, Upgrade_Id: "text_expansion"});
            }

            if (Action === "unlock_template_libraries")
            {
                return Unlock_Debug_Upgrade({State, Upgrade_Id: "template_libraries"});
            }

            if (Action === "unlock_ai_structure")
            {
                return Unlock_Debug_Upgrade({State, Upgrade_Id: "ai_structure"});
            }

            if (Action === "force_normal")
            {
                return Force_Next_Document_Type({State, Document_Type: "normal"});
            }

            if (Action === "force_partial")
            {
                return Force_Next_Document_Type({State, Document_Type: "partial_word"});
            }

            if (Action === "force_numbered")
            {
                return Force_Next_Document_Type({State, Document_Type: "numbered_structure"});
            }

            if (Action === "near_complete")
            {
                return Force_Progress({State, Progress: 96});
            }

            if (Action === "overflow")
            {
                return Force_Progress({State, Progress: 135});
            }

            if (Action === "use_text_expansion")
            {
                return Use_Text_Expansion({State});
            }

            if (Action === "use_template_libraries")
            {
                return Use_Template_Libraries({State});
            }

            if (Action === "toggle")
            {
                return Toggle_Debug({State});
            }

            return Reset_Game();
        });
    }

    return (
        // 2. Pass: App root state/handlers -> Office_Work_View -> presentational child components.
        <Office_Work_View
            State={Game_State}
            On_Buy_Upgrade={Handle_Buy_Upgrade}
            On_Hire_Employee={Handle_Hire_Employee}
            On_Ribbon_Action={Handle_Ribbon_Action}
            On_Debug_Action={Handle_Debug_Action}
        />
    );
}

// 2. React: Office_Work_View receives root state -> splits data into overlays/editor/sidebar/bottom bar; this is the top-level presentational parent.
function Office_Work_View({State, On_Buy_Upgrade, On_Hire_Employee, On_Ribbon_Action, On_Debug_Action})
{
    // 4. Consumption: Derived display values are calculated at the view boundary before being passed to child UI sections.
    let Employee_Price = Calculate_Employee_Price({Employees_Count: State.employees.count});
    let Progress_Segments = Get_Progress_Segments({Progress: State.document.progress});
    let Ribbon_Actions = Get_Ribbon_Actions({State});

    return (
        <Box className="app-shell">
            <Money_Overlay State={State} />
            <Document_Counter State={State} />
            <Box className="title-bar">
                <Box className="app-icon">OW</Box>
                <Text className="title-text">Office Work Simulator</Text>
            </Box>
            <Box className="ribbon-bar">
                <HStack className="ribbon-left" />
                <HStack className="ribbon-tools">
                    {Ribbon_Actions.map((Action) =>
                    {
                        return (
                            <Button
                                className={`ribbon-tool ${State.ui.ribbon_events.some((Event) => Event.upgrade_id === Action.id) ? "print-pop" : ""}`}
                                disabled={!Action.enabled}
                                key={Action.id}
                                onClick={() => On_Ribbon_Action({Action_Id: Action.id})}
                            >
                                {Action.label} L{Action.upgradeLevel} ({Action.usesRemainingThisDocument})
                            </Button>
                        );
                    })}
                </HStack>
            </Box>
            <Box className="workspace">
                <Box className="editor-zone">
                    <Box className="progress-track">
                        <Box className="progress-fill" style={{width: `${Progress_Segments.normal_progress}%`}} />
                        <Box className="progress-overflow" style={{width: `${Math.min(100, Progress_Segments.overflow_progress)}%`}} />
                    </Box>
                    <Box className="camera-layer" style={{transform: `scale(${State.ui.zoom})`}}>
                        <Paper_Document State={State} />
                    </Box>
                </Box>
                <Upgrade_Sidebar State={State} On_Buy_Upgrade={On_Buy_Upgrade} Employee_Price={Employee_Price} On_Hire_Employee={On_Hire_Employee} />
            </Box>
            <Employee_Bar State={State} />
            {State.ui.debug_open && <Debug_Panel State={State} On_Debug_Action={On_Debug_Action} />}
            <button className="debug-fallback" onClick={() => On_Debug_Action({Action: "toggle"})} aria-label="Hidden debug fallback" />
        </Box>
    );
}

// 2. React: root state -> Money_Overlay -> current money and transient transaction children.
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

// 2. React: root state -> Document_Counter -> completed document count and counter stamp feedback.
function Document_Counter({State})
{
    return (
        <Box className={`document-counter ${State.ui.document_stamp > 0 ? "stamp-pop" : ""}`}>
            <span>{State.documents_completed}</span>
            <span className="document-icon">DONE</span>
        </Box>
    );
}

// 2. React: root state -> Paper_Document -> outgoing/incoming paper surfaces based on paper lifecycle.
function Paper_Document({State})
{
    // 4. Consumption: Paper phase decides whether React renders one active paper or the outgoing/incoming pair.
    let Is_Flight = State.ui.paper_phase === "flight";

    return (
        <Box className={Is_Flight ? "paper-stage flight-stage" : "paper-stage"}>
            <Paper_Surface
                State={State}
                Document={State.document}
                Motion_Class={Is_Flight ? "paper-out" : ""}
                Show_Stamp={State.ui.paper_phase !== "active" || State.document.completion_flash > 0}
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

// 2. React: document prop -> Paper_Surface -> paper content children; this component consumes one document object regardless of active/incoming role.
function Paper_Surface({State, Document, Motion_Class, Show_Stamp})
{
    return (
        <Box className={`paper ${Motion_Class} document-${Document.slide_key} ${Document.type === "numbered_structure" ? "structured-paper" : ""}`}>
            {Show_Stamp && <Box className="done-stamp">DONE</Box>}
            {State.ui.ai_structure_flash > 0 && Document.type === "normal" && (
                <Box className="ai-flash">AI Structure</Box>
            )}
            {Document.instruction_visible && (
                <Box className="first-instruction">Press any letter key to start working.</Box>
            )}
            <Stack className="fake-lines">
                {Document.lines.map((Line) => (
                    <Paper_Static_Line Line={Line} key={Line.id} />
                ))}
                {/* 2. Pass: document.typing_lines and active_word -> Paper_Typing_Section -> player-owned black text section. */}
                <Paper_Typing_Section State={State} Document={Document} />
                {Document.trailing_lines.map((Line) => (
                    <Paper_Static_Line Line={Line} key={Line.id} />
                ))}
            </Stack>
        </Box>
    );
}

// 2. React: line child object -> Paper_Static_Line -> grey prewritten fake word spans.
function Paper_Static_Line({Line})
{
    return (
        <HStack className={`fake-line ${Line.layout || ""}`}>
            {Line.number && <span className="line-number">{Line.number}.</span>}
            {Line.words.map((Word) => (
                <span className={`fake-word ${Word.status} ${Word.visual_style || ""}`} style={{width: `${Word.width}px`}} key={Word.id} />
            ))}
        </HStack>
    );
}

// 2. React: document typing child state -> Paper_Typing_Section -> ordered typed-line children.
function Paper_Typing_Section({State, Document})
{
    return (
        <>
            {Document.typing_lines.map((Line, Index) => (
                <Paper_Typing_Line
                    State={State}
                    Document={Document}
                    Line={Line}
                    Is_Active_Line={Index === Document.typing_lines.length - 1}
                    key={Line.id}
                />
            ))}
        </>
    );
}

// 2. React: typing line child -> Paper_Typing_Line -> typed words, active word, cursor, and prediction ghost.
function Paper_Typing_Line({State, Document, Line, Is_Active_Line})
{
    // 4. Consumption: The active typing line consumes committed typed words plus active_word so words stay in the player's section.
    let Active_Word = Is_Active_Line ? Document.active_word : null;
    let Prediction_Units = Get_Word_Prediction_Units({
        Level: State.upgrades.word_prediction.level
    });

    return (
        <HStack className="fake-line active-line">
            {Line.words.map((Word) => (
                <span className={`fake-word typed ${Word.status} ${Word.visual_style || ""}`} style={{width: `${Word.width}px`}} key={Word.id} />
            ))}
            {Active_Word ? (
                <>
                    <span
                        className={`fake-word active ${Active_Word.status} ${Active_Word.visual_style || ""}`}
                        style={{width: `${Math.max(8, Math.min(Active_Word.visible_length, Active_Word.units) * 6)}px`}}
                    />
                    <span className="cursor" />
                    {State.ui.ghost_timer > 0 && Prediction_Units > 0 && (
                        <span className="fake-word ghost" style={{width: `${Math.max(18, Prediction_Units * 6)}px`}} />
                    )}
                </>
            ) : (
                Is_Active_Line && (
                    <>
                        <span className="typing-blank">
                            {Document.instruction_visible && (
                                <span className="blank-hint">Press any letter key to start working.</span>
                            )}
                        </span>
                        <span className="cursor" />
                    </>
                )
            )}
        </HStack>
    );
}

// 2. React: root state and action handlers -> Upgrade_Sidebar -> upgrade cards plus employee card.
function Upgrade_Sidebar({State, On_Buy_Upgrade, Employee_Price, On_Hire_Employee})
{
    return (
        <Box className="upgrade-sidebar">
            <Text className="sidebar-title">Utilities</Text>
            {Object.entries(Upgrade_Definitions).map(([Upgrade_Id, Definition]) =>
            {
                // 4. Consumption: Upgrade cards combine definition data, state level, price, and App action handlers.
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

// 4. Consumption: upgrade id/level -> card effect text -> player-facing value also used by engine helpers.
function Get_Upgrade_Effect_Text({Upgrade_Id, Level})
{
    if (Upgrade_Id === "word_prediction")
    {
        return Level > 0 ? `Predicts ${Get_Word_Prediction_Units({Level})} units` : "Adds ghost text";
    }

    if (Upgrade_Id === "autocorrect")
    {
        return Level > 0 ? `Fixes ${Get_Autocorrect_Limit({Level})} errors/doc` : "Fixes red errors";
    }

    if (Upgrade_Id === "text_expansion")
    {
        return Level > 0 ? `${Level} repairs/doc` : "Repairs partial words";
    }

    if (Upgrade_Id === "template_libraries")
    {
        return Level > 0 ? `${Level} inserts/doc` : "Inserts bonus chunks";
    }

    return Level > 0 ? "Auto-fixes structure" : "Fixes numbered docs";
}

// 2. React: root employee state -> Employee_Bar -> bottom worker empire counter.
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

// 3. Debug: ui.debug_open -> Debug_Panel render -> command buttons feed App debug router.
function Debug_Panel({State, On_Debug_Action})
{
    let Ribbon_Actions = Get_Ribbon_Actions({State});

    return (
        <Box className="debug-panel">
            <Text className="debug-title">Debug</Text>
            <Text className="debug-line">Required {State.document.required_input_units}</Text>
            <Text className="debug-line">Typed {State.document.typed_input_units}</Text>
            <Text className="debug-line">Progress {Math.round(State.document.progress)}%</Text>
            <Text className="debug-line">Type {State.document.type}</Text>
            {Ribbon_Actions.map((Action) => (
                <Text className="debug-line" key={Action.id}>
                    {Action.label}: {Action.enabled ? "ready" : "locked"} / {Action.usesRemainingThisDocument} uses / at {Action.availableAtTypedLetters}
                </Text>
            ))}
            <Button size="sm" onClick={() => On_Debug_Action({Action: "money"})}>Add $1000</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "complete"})}>Complete current document instantly</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "employees"})}>Add 10 employees</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "upgrades"})}>Buy +1 level of each implemented upgrade</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "hundred"})}>Set employee count to 100</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "unlock_text_expansion"})}>Unlock Text Expansion</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "unlock_template_libraries"})}>Unlock Template Libraries</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "unlock_ai_structure"})}>Unlock AI Structure</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "force_normal"})}>Force next normal document</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "force_partial"})}>Force next partial-word document</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "force_numbered"})}>Force next numbered document</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "near_complete"})}>Force progress near 100%</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "overflow"})}>Force progress overflow</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "use_text_expansion"})}>Trigger Text Expansion</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "use_template_libraries"})}>Trigger Template Libraries</Button>
            <Button size="sm" onClick={() => On_Debug_Action({Action: "reset"})}>Reset all game state</Button>
        </Box>
    );
}

export default App;
