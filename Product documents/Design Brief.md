# Design Brief

## Game Summary
This game is a small productivity tycoon where the player turns meaningless typing into a growing office empire.

The player starts with one file. They press random keys to fill the file, complete it, and earn money. With that money, they buy paid utilities that make typing faster, files more valuable, workers more useful, and the system more automated.

The core formula is:

**Dumb action + Paid utilities + Visual escalation + Serious joke**

The dumb action is typing random letters into fake files. The progression is becoming more efficient, hiring workers, and automating the process. The joke is that the player becomes rich by optimizing meaningless work. The serious layer is that after building a huge efficiency machine, the player may wonder whether all that optimization was actually worth it.

## Audience and Humor
The target audience is Chinese students who may be weak at English, even if they have spent years in international school.

Because of this, the game should not depend on clever English file names, long written jokes, or paragraph-based comedy. Text can exist, but it should be short, simple, and supported by visuals.

The main humor should come from readable visual and interaction comedy:

- Files appearing faster than the player can handle.
- Workers typing everywhere.
- Money numbers growing absurdly large.
- Progress bars competing for attention.
- “DONE” stamps slamming onto files.
- Automation becoming more chaotic than manual work.
- A fake productivity app slowly turning into a tycoon machine.

## Core Gameplay
The player completes fake office files by pressing random keys.

Each keypress adds visible progress to the current file. When the file is complete, the player earns money and a new file can appear. This creates the basic loop:

1. Type into files.
2. Complete files.
3. Earn money.
4. Buy paid utilities.
5. Make the system faster, richer, or more automated.

At the start, the player does almost everything manually. As the game progresses, paid utilities and workers take over more of the process. The player slowly shifts from being the person typing files to being the person managing the productivity system.

## Progression
Progression is based on making the fake office system more efficient.

Paid utilities are the player-facing upgrade system. They can improve manual typing, increase file value, unlock workers, or automate file completion.

Workers create idle or semi-idle progress. They do not need complex AI. Their purpose is to help the system feel bigger and more automated over time.

Paid utilities should not only change hidden numbers. They should make the player feel that the system is becoming stronger, faster, richer, or more ridiculous.

## Screen as Game World
The game takes place inside a fake productivity app.

The screen itself is the game world. Files, money, workers, paid utilities, automation, and system pressure all exist as part of the same productivity simulation.

This design brief only defines the screen-as-world idea at a high level. Detailed layout, animation, screen states, visual clutter, popup behavior, and UI progression will be defined later in the UI/UX section or UI/UX document.

## Philosophy
The game is funny on the surface, but it has a serious idea underneath.

The player begins by doing a small, stupid action: typing nonsense into files. Through paid utilities and automation, they turn that action into a huge money-making system. The more efficient the system becomes, the less meaningful it feels.

The game quietly asks:

**If the work was meaningless, was optimizing it really success?**

The game does not need to explain this through long text. The player should feel the idea through progression: a simple typing task grows into an absurd productivity machine.

# Scope

## In Scope
- A small productivity tycoon built around fake office files.
- A core loop where the player types, completes files, earns money, and buys paid utilities.
- A basic paid utility system.
- Manual typing improvements.
- File value improvements.
- Worker or intern hiring.
- Simple automation.
- Idle or semi-idle income through workers.
- A high-level screen-as-world direction.
- Mostly visual and interaction-based humor.
- A serious theme about optimizing meaningless work.
- A short playable session that can show the main joke within a classroom or project demo.

## Out of Scope
- A traditional character-based world, map, platformer, RPG system, or physical office room.
- Complex story writing, long dialogue, heavy lore, or paragraph-based comedy.
- A real text editor.
- Real Windows file access.
- Reading, writing, saving, or checking real files.
- Native Windows integration.
- Multiplayer.
- Accounts.
- Cloud saves.
- Leaderboards.
- Online economy.
- Backend services.
- Complex worker AI.
- Highly detailed balance for the first version.
- Exact UI layout, animation rules, visual style, popup behavior, or screen progression details.

Real file access, native Windows features, or a real text editor may be considered stretch goals only after the core game works.

# Success Criteria
- A player can understand the core action within the first minute.
- The player understands that typing files earns money.
- The player understands that money buys paid utilities.
- The player can feel clear progression after buying paid utilities or hiring workers.
- Paid utilities make the game feel faster, bigger, richer, or more automated.
- The main joke works without long English text.
- The game feels like a fake productivity app turning into a tycoon machine.
- The late game feels meaningfully different from the early game.
- The serious theme is visible through the player experience.
- The game can be demoed as a complete small game, not just a mechanic test.
- The final version prioritizes one polished core loop over many unfinished systems.

# Constraints
- The game must stay small enough for a 6-week project timeline.
- The game should prioritize one strong core loop.
- The game should be playable as a self-contained web game.
- The game should not require real operating system integration.
- The game should not depend on long English text to be funny or understandable.
- Visual humor, simple interaction humor, icons, numbers, and clear feedback should carry the main experience.
- Workers, files, automation, and money only need enough logic to support the main loop and joke.
- Detailed UI/UX behavior should be designed later, not locked in this brief.

# Assumptions
- The player can understand typing files for money without a long tutorial.
- The player will enjoy simple visible progression.
- The fake productivity-app theme will be understandable to the target audience.
- The game does not need deep strategy to work.
- Paid utilities can act as the main progression system.
- Workers and automation can stay simple in the core version.

# Risks
- The game may become boring if typing stays the only meaningful action for too long.
- The game may become confusing if too many things appear before the player understands the loop.
- The humor may fail if it relies too much on English text.
- The scope may become too large if real file access or real text editor behavior is added too early.
- The game may feel unfinished if there is no clear late-game escalation or “this is the joke” moment.
- Paid utilities may feel weak if they only change hidden numbers.

# Resolved Prototype Defaults

These choices are fixed for the prototype so the engineer/AI does not invent defaults.

- Language: English only. Do not use Chinese or bilingual labels in the prototype.
- Ending type: the prototype continues into endless play. Do not build a hard ending screen for the prototype.
- Full game ending: a deliberate ending may be considered later.
- Employees: prototype employees generate idle income and increase the employee count only. They do not visibly complete documents, type into the paper, or directly change document progress.
- Office Chaos: do not implement Office Chaos in the prototype.
- Prototype bloat: allow intended upgrade buttons, readable ribbon growth, money growth, employee count growth, and visible feedback from implemented systems. Do not add random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or clutter not connected to implemented systems.
- Design: prototype visual design may be improvised within the UI/UX boundaries. Exact design tokens are intentionally deferred until after the core loop works.

# Full Game Open Questions

These questions are intentionally deferred until after the prototype loop works.

- Should the full game add a hard ending after the main joke is shown, or remain endless?
- What is the best full-game late-game “this is the joke” moment: overloaded screen, absurd money number, fake company success, system collapse, or player becoming unnecessary?
- How much visual chaos is funny in the full game before it becomes annoying or unreadable?
- Should full-game employees eventually affect document completion, or remain mostly idle income/count systems?

# Definition of Ready
The project is ready to build when:

- The core loop is clearly defined.
- The team knows what the player does moment to moment.
- The team knows how files are completed.
- The team knows how money is earned.
- The team knows how paid utilities improve the system.
- The minimum complete version is agreed on.
- The main out-of-scope items are agreed on.
- The target audience is clear.
- Any unresolved questions are either answered or marked as safe to decide later.

# Definition of Done
The project is done when:

- The game can be started from a normal launch page or start state.
- The player can complete at least one file through typing.
- Completed files correctly give money.
- New files can appear after files are completed.
- The player can buy paid utilities using earned money.
- Paid utilities correctly change gameplay values or behavior.
- At least one worker or automation feature is implemented.
- The game has a reachable late-game state, milestone, or ending.
- The game can be played from start to late-game state without major blocking bugs.
- The game has enough UI feedback for the player to understand:
  - Current money.
  - Current file progress.
  - Available paid utilities.
  - What changed after buying a paid utility.
- The game does not require real file access or native Windows integration to function.
- The game can be demonstrated as a complete small experience.
- Missing stretch goals are clearly marked as outside the completed core version.
