# Purpose
This document defines the main systems for the random office work game.

The game is a simple scaling game where the player types meaningless office documents, earns money, buys productivity upgrades, hires employees, and eventually automates the work so much that the original task feels pointless.

The design goal is not realistic office work. The design goal is funny, visible, satisfying fake productivity.

---

# Core Mechanic

1. The player types random letters into a fake office document.
2. Each keypress adds fake text and increases document progress.
3. When the document reaches 100%, it is submitted.
4. The player earns money from the completed document.
5. The player spends money on repeatable upgrades.
6. Upgrades increase productivity, reduce document problems, or turn problems into bonuses.
7. Employees create idle production and should scale into very large numbers.
8. The game gradually becomes a chaotic office productivity machine.

Core feeling:

```txt
I am becoming extremely efficient at doing fake work.
```


## Prototype Defaults

These defaults are fixed for the prototype implementation:

- Language is English only.
- Prototype play continues endlessly; do not build a hard ending screen.
- Employees generate idle money and increase the employee count only.
- Employees do not visibly complete documents, type into the paper, or directly change document progress in the prototype.
- Office Chaos is not implemented in the prototype.
- Ribbon bloat is limited to intended upgrade buttons and readable ribbon growth.
- Do not add random popups, chaos penalties, employee waste, unnecessary ribbon height expansion, or clutter not connected to implemented systems.


---

# Main Design Rule

Every major tool should be unlimited or repeatable.

```txt
Problem scales upward -> Upgrade scales upward -> Higher upgrade levels turn the problem into profit
```

Example:

```txt
Red spelling errors reduce payout.
Autocorrect removes some errors.
Higher Autocorrect levels turn corrected errors into bonus money.
```

This makes the game feel like a proper scaling game instead of a short checklist.

---

# Core File Editor System

## UI

- Full-width progress bar at the top of the editor.
- Main document area styled like a PDF or Word document.
- A white sheet of paper appears in the center.
- Fake text appears as uneven black skeleton lines.
- The active typing line appears as a blank line with a cursor.
- New fake text appears as the player types.
- Completed documents slide away.
- New documents slide in.
- Upgrade shop appears in a right sidebar.
- Template library can later appear in a left sidebar.
- Employee area can later show many tiny worker icons, desks, or typing indicators.

## Functions

### Keypress

When the player presses a valid key:

- Add one unit of fake text to the current typing line.
- Increase typed letter count.
- Increase document progress.
- Trigger active upgrades such as Word Prediction.

Suggested progress formula:

```txt
Progress_Gain_Per_Key = 100 / Required_Letters
```

Example:

```txt
Required_Letters = 20
Progress_Gain_Per_Key = 5%
```

### Document Completion

When document progress reaches 100%:

- Submit current document.
- Slide the current paper out to the right.
- Slide a new paper in from the left.
- Reset progress to 0.
- Increase documents completed by 1.
- Give money to the player.
- Increase future document difficulty.

Suggested reward formula:

```txt
Money_Gained = Base_Payout + Upgrade_Bonuses - Difficulty_Penalties
```

Early game penalties should reduce payout instead of subtracting from the player's saved money.

## Data

- Money
- Document_Progress
- Documents_Completed
- Required_Letters
- Typed_Letters_Count
- Current_Difficulty_Modifiers
- Upgrade_Levels
- Employees_Count
- Employee_Price
- Idle_Income

---

# Document Progression

## Starting Requirement

```txt
Starting_Required_Letters = 10
```

## Scaling

Use stage-based scaling instead of one endless flat rule.

| Stage | Documents Completed | Required Letters Growth | Purpose |
|---|---:|---:|---|
| Tutorial | 0-3 | 10-14 total | Teach the typing loop |
| Early Game | 4-10 | +2 per document | Introduce first upgrades |
| Mid Game | 11-25 | +3 per document | Make scaling upgrades important |
| Automation Game | 26-45 | +5 per document | Employees and AI matter |
| Late Game | 46+ | +8 per document or formula growth | Screen becomes productivity chaos |

Suggested formula:

```txt
If Documents_Completed <= 10:
    Required_Letters = 10 + Documents_Completed * 2

If Documents_Completed > 10 and <= 25:
    Required_Letters = 30 + (Documents_Completed - 10) * 3

If Documents_Completed > 25:
    Required_Letters = 75 + (Documents_Completed - 25) * 5
```

This keeps the early game fast while still allowing late-game large numbers.

---

# Unlimited Upgrade System

## General Rule

Each upgrade has levels.

Each level costs more than the last level.

Each level gives a stronger effect.

## Data Per Upgrade

Each upgrade should store:

```txt
Upgrade_Name
Upgrade_Level
Base_Price
Price_Growth
Effect_Per_Level
Unlock_Document_Count
```

## Price Formula

Suggested general formula:

```txt
Next_Price = Base_Price * 1.35 ^ Upgrade_Level
```

For simpler implementation, rounded prices are fine:

```txt
Next_Price = round(Base_Price * 1.35 ^ Upgrade_Level)
```

## Upgrade Purchase Rule

```txt
If Money >= Next_Price:
    Money -= Next_Price
    Upgrade_Level += 1
```

Upgrades are never fully finished unless a later design intentionally caps them.

---

# Upgrade Lines

## Word Prediction

### Unlock

Available from the start or after the first document.

### Challenge

Documents require more letters over time.

### Base Price

```txt
$75
```

### Effect

Word Prediction automatically adds extra fake letters after the player types a small streak.

Suggested rule:

```txt
Every 3 player keypresses:
    Auto_Typed_Letters = 1 + Word_Prediction_Level
```

### Scaling

| Level | Effect |
|---:|---|
| 1 | Adds 2 fake letters every 3 typed letters |
| 2 | Adds 3 fake letters every 3 typed letters |
| 3 | Adds 4 fake letters every 3 typed letters |
| 5 | Prediction streak gives a small payout bonus |
| 10 | Ghost text fills parts of the line automatically |

### Visual Comedy

Ghost text appears before the player types. The document starts pretending it knows what the player was going to write, even though the text is meaningless.

---

## Autocorrect

### Unlock

After 3 completed documents.

### Challenge

Documents start showing red wavy spelling errors.

Errors reduce document payout.

Suggested challenge formula:

```txt
Red_Error_Count = 1 + floor(Documents_Completed / 5)
```

Suggested penalty:

```txt
Error_Penalty = Uncorrected_Errors * 5%
```

### Base Price

```txt
$50
```

### Effect

Each Autocorrect level corrects more red errors.

Suggested rule:

```txt
Corrected_Errors = min(Autocorrect_Level, Red_Error_Count)
Uncorrected_Errors = Red_Error_Count - Corrected_Errors
```

At higher levels, corrected errors can create bonus payout.

```txt
Autocorrect_Bonus = Corrected_Errors * 2%
```

### Scaling

| Level | Effect |
|---:|---|
| 1 | Corrects 1 red error per document |
| 2 | Corrects 2 red errors per document |
| 3 | Corrects 3 red errors per document |
| 5 | Corrected errors start giving bonus payout |
| 10 | Red lines vanish almost instantly and create visible bonus text |

### Visual Comedy

Red lines panic, shake, then disappear. Later, they can turn green or gold to show they were converted into bonus value.

---

## Text Expansion

### Unlock

After 10 completed documents.

### Challenge

Some documents have short fake text lines. These lines reduce the maximum progress until the player expands the text.

Important rule:

The player should never be permanently blocked.

Bad version:

```txt
Short text blocks progress from reaching 100% forever.
```

Better version:

```txt
Short text caps progress at 80%.
Player can manually press Add More Text.
Text Expansion makes this faster and stronger.
```

### Base Price

```txt
$150
```

### Effect

Text Expansion increases how much progress the Add More Text action unlocks.

Suggested rule:

```txt
Expansion_Amount = 15% + Text_Expansion_Level * 5%
```

### Scaling

| Level | Effect |
|---:|---|
| 1 | Add More Text unlocks +20% progress capacity |
| 2 | Add More Text unlocks +25% progress capacity |
| 3 | Add More Text unlocks +30% progress capacity |
| 5 | Add More Text cooldown becomes shorter |
| 10 | Text expands automatically when progress gets capped |

### Visual Comedy

The document bloats with fake corporate filler. A tiny blank document becomes a giant report full of nonsense lines.

---

## Template Libraries

### Unlock

After 20 completed documents.

### Challenge

Documents start requiring more paragraphs and sections.

Suggested challenge formula:

```txt
Required_Paragraphs = 1 + floor(Documents_Completed / 20)
```

Later documents can require sections such as:

- Overview
- Analysis
- Conclusion
- Risk Assessment
- Stakeholder Alignment
- Strategic Productivity Reflection

### Base Price

```txt
$250
```

### Effect

Template cards insert large blocks of fake text.

Suggested rule:

```txt
Template_Insert_Amount = 15 + Template_Level * 10
```

### Scaling

| Level | Effect |
|---:|---|
| 1 | Templates insert 25 fake letters or text units |
| 2 | Templates insert 35 fake letters or text units |
| 3 | Templates insert 45 fake letters or text units |
| 5 | Unlocks more template cards |
| 10 | Templates give a formatting or payout bonus |

### Visual Comedy

The left sidebar fills with ridiculous office templates. Clicking one slams a giant block of professional-looking nonsense into the document.

---

## AI Structure

### Unlock

After 30 completed documents.

### Challenge

Documents start requiring fake structure quality.

Without enough AI Structure level, the document receives a structure penalty.

Suggested challenge formula:

```txt
Required_Structure = floor(Documents_Completed / 10)
Structure_Gap = Required_Structure - AI_Structure_Level
```

Suggested penalty:

```txt
If Structure_Gap > 0:
    Structure_Penalty = Structure_Gap * 10%
```

### Base Price

```txt
$400
```

### Effect

AI Structure reduces structure penalties. At higher levels, it gives payout bonuses.

Suggested bonus:

```txt
If AI_Structure_Level > Required_Structure:
    Structure_Bonus = (AI_Structure_Level - Required_Structure) * 3%
```

### Scaling

| Level | Effect |
|---:|---|
| 1 | Removes 1 structure penalty level |
| 2 | Removes 2 structure penalty levels |
| 3 | Starts giving small bonus if above requirement |
| 5 | Auto-generates headings |
| 10 | Turns the document into a fake premium consultant report |

### Visual Comedy

The AI adds headings, bullets, summaries, and confident-looking structure. The document looks smarter while remaining completely meaningless.

---

# Employee System

Employees must be unlimited because the game should support hundreds of workers.

Employees are not a one-time upgrade. They are a major scaling system.

## Unlock

Available from the start or after the first few documents.

## Base Price

```txt
$100
```

## Core Effect

For the prototype, each employee produces idle money every few seconds. Employees do not directly complete documents or add document progress.

Simple version:

```txt
Every 5 seconds:
    Money += Employees_Count * 10
```

Better version:

```txt
Every 5 seconds:
    Idle_Output = Employees_Count * Employee_Productivity
    Money += Idle_Output
```

## Employee Purchase Rule

Employees can be bought repeatedly.

Suggested simple price formula:

```txt
Employee_Price = 100 + Employees_Count * 50
```

This is readable, but it may become too cheap if the player needs hundreds.

Better long-term formula:

```txt
Employee_Price = 100 * 1.08 ^ Employees_Count
```

This allows many employees but still makes later employees more expensive.

## Employee Scaling Goal

The system should feel good at these scales:

| Employee Count | Feeling |
|---:|---|
| 1 | First helper |
| 5 | Small office |
| 25 | Busy department |
| 100 | Corporate machine |
| 300+ | Absurd productivity empire |

## Employee Challenge: Office Chaos

Office Chaos is a post-prototype system. Do not implement Office Chaos in the prototype.

Hundreds of employees should not only mean more money in the full game. They should also create visible chaos.

Suggested chaos formula:

```txt
Office_Chaos = max(0, Employees_Count - Management_Level * 10)
```

If Office_Chaos is high:

- Popups appear.
- Some employees type useless text.
- Some idle output is wasted.
- The screen becomes more cluttered.
- Documents get weird formatting problems.

This creates a reason for future management upgrades.

## Optional Management Upgrade

Management can be another unlimited upgrade line.

### Base Price

```txt
$300
```

### Effect

```txt
Management_Level += 1
Each Management_Level controls 10 employees before chaos starts.
```

### Purpose

Management does not directly produce work. It allows employee scaling to stay efficient.

This creates a nice triangle:

```txt
Employees produce money.
More employees create chaos.
Management reduces chaos.
More money buys more employees.
```

## Employee Visual Comedy

In the prototype, employees are represented mainly through count and income behavior. Full visual employee comedy can be added later.

Examples:

- Tiny workers appear at tiny desks.
- Later workers are represented by stacked icons or crowd clusters.
- Worker count can become a large number next to a tiny office icon.
- Popups say things like “Employee #147 needs a template.”
- The office slowly becomes a factory made of paperwork.

---

# Difficulty and Upgrade Map

| Unlock | Challenge | Upgrade Line | Base Price | Repeatable Effect |
|---:|---|---|---:|---|
| Start | Longer documents | Word Prediction | $75 | Adds more auto-typed letters per level |
| After 3 docs | Red spelling errors | Autocorrect | $50 | Corrects more errors per level, later turns them into bonuses |
| After 10 docs | Short text progress caps | Text Expansion | $150 | Expands more text per level, later becomes automatic |
| After 20 docs | More paragraphs and sections | Template Libraries | $250 | Inserts larger blocks and more templates per level |
| After 30 docs | Structure quality penalties | AI Structure | $400 | Reduces penalties, then gives payout multipliers |
| Early game | Manual work is slow | Employees | $100 | Adds unlimited idle production, should scale into hundreds |
| Mid game optional | Too many employees create chaos | Management | $300 | Controls more employees and reduces wasted output |

---

# Economy Suggestions

## Early Game Target

The player should buy the first upgrade within 3-5 completed documents.

Suggested first document rewards:

| Document | Reward |
|---:|---:|
| 1 | $10 |
| 2 | $12 |
| 3 | $14 |
| 4 | $16 |
| 5 | $18 |

This makes the first Autocorrect or Word Prediction level reachable quickly.

## Payout Formula

Basic version:

```txt
Base_Payout = Required_Letters
Final_Payout = Base_Payout * Payout_Multiplier - Penalties
```

Suggested multiplier sources:

```txt
Word Prediction streak bonus
Autocorrect corrected error bonus
Template formatting bonus
AI Structure bonus
Employee productivity bonus
```

## Penalty Rule

Early penalties should reduce current document payout.

They should not remove money from the player's saved wallet unless it is late game and intentionally designed.

Good early penalty:

```txt
This document earns 20% less.
```

Bad early penalty:

```txt
You lose $50 from your wallet.
```

---

# Ending and Endless Mode

The game needs a visible endpoint, even if it also has endless scaling.

## Suggested Final Upgrade

```txt
Full Automation
Cost: $5000 or higher
Effect: The office runs itself.
```

## Ending Screen

```txt
You optimized the work so completely that you are no longer needed.
```

Options:

- Continue in Endless Mode
- Restart

## Endless Mode

Endless Mode should allow:

- Unlimited upgrade levels
- Hundreds of employees
- Increasing money numbers
- Increasing document requirements
- More office chaos
- More automation
- More visual clutter

Endless Mode is where the game becomes a productivity number storm.

---

# Integration Notes

## Keep for V1

- Core typing loop
- Money reward
- Document progression
- Upgrade levels
- Autocorrect
- Word Prediction
- Employees as unlimited purchases

## Add after V1

- Text Expansion
- Template Libraries
- AI Structure
- Office Chaos
- Management upgrade
- Ending screen
- Endless Mode tuning

## Important Implementation Rule

Do not build all upgrade lines perfectly at once.

Build the upgrade system so all upgrades share the same structure:

```txt
Level
Base_Price
Price_Growth
Current_Effect
Buy_Button
```

Then each upgrade can plug into that structure.

This prevents the game from becoming six separate hardcoded systems.

---

# Summary

The main change is that upgrades are now scaling systems, not single purchases.

The core design is:

```txt
Manual typing -> Productivity tools -> Employees -> Management -> Automation -> Endless absurd office scaling
```

The player should always have something to buy, and every challenge should connect to an upgrade that can be improved forever.
