# Hook: the menu for checking a task and a contract

The hook holds the Tech Lead's rule "an agent is launched only by a task file and only at the user's choice" (`team/roles/techlead.md`, `<responsibilities>`). The Tech Lead has written a task for an agent and stops: in the menu the user chooses a check of the task, the auto check or the agent launch. In the same way, after the half of the contract "FOR AGENTS AND ACCEPTANCE" (`team/contract-template.md`) is written, the hook shows the "Contract" menu: the user chooses a comparison of this half with the approved half "FOR THE USER", the auto comparison or the start of work. The general structure of hooks and the installation order - `team/hooks/README.md`.

## What it does

- [Claude Code] **Menu after a write** (`scripts/task_review_reminder.sh`, the PostToolUse event on `Write|Edit`). The Tech Lead has written (Write) a task file `team/missions/*/tasks/*.md` - the hook passes them the text of the "Task" menu: write nothing else, show the menu with the AskUserQuestion tool. In the menu question - the task file and three lines: who is launched, what it does, why. Items: "Check", "Auto until session end", "Approve and launch". An edit of the task (Edit) does not bring up the menu. After a write of the mission contract `team/missions/*/contract*.md` the same script passes the text of the "Contract" menu - once, when a section has appeared under the heading "FOR AGENTS AND ACCEPTANCE" (a folded block, `###` or a table row); items: "Check", "Auto until session end", "Start work". The half "FOR THE USER" the user reads themselves: there is no menu for it or for later edits of the half for agents.
- [Claude Code] **Menu answer** (`scripts/task_menu_choice.sh`, the PostToolUse event on `AskUserQuestion`). The user has chosen an item - the hook passes the Tech Lead the text of this item as the user's command (tables below).
- [Claude Code] **Gate** (`scripts/task_review_gate.sh`, the PreToolUse event on `Agent|SendMessage`). Rejects an agent launch without a task path `team/missions/*/tasks/*.md` in the prompt: an agent is launched only by a task file. Finds the task paths `team/missions/*/tasks/*.md` in the launch prompt or in the message to an agent and forbids the call if after the last write or edit of the task in this session the user has not chosen the launch: the item "Approve and launch" or "Launch as is" in the menu of this task, their own words in the task menu, or a chat message with the word "launch…". In the refusal - the reason and the text of the "Task" menu. The gate does not check messages of agents and launches made by an agent itself for the choice: an agent cannot show a menu.

The common part of the three scripts - `scripts/task_menu_hooks.js` and `scripts/task_menu.js`. The texts the hook passes to the Tech Lead are skills in `team/hooks/skills/`: the "Task" menu - `task-menu`, the check and the "Check" menu - `task-check`, the fix and the "Fix" menu - `task-fix`, the auto check and the "Auto check" menu - `task-auto`. The contract menu texts - likewise: the "Contract" menu - `contract-menu`, the comparison and the "Comparison" menu - `contract-check`, the edit and the "Edit" menu - `contract-fix`, the auto comparison and the "Auto compare" menu - `contract-auto`. [Claude Code] The model itself does not invoke these skills; if the menu did not appear, the user invokes the skill with a command, for example `/task-check`.

| Task menu item | What the Tech Lead does |
|---|---|
| "Check", "Check again" | Checks the task and shows the "Check" menu: all violations by the checks Result, Method, Opinion, Criteria - as a quote and with a reason - and the scores. The task does not change |
| "Fix" | Fixes the task by the check list, checks it again and shows the "Fix" menu: how many are fixed, what remains, what was removed from the task, the scores |
| "Auto until session end" | In this chat checks and fixes every task itself in rounds, until it is clean, three rounds have passed, progress runs out or a decision of the user is needed; to the user - the final "Auto check" menu |
| "Back to manual mode" | Switches off the auto check in this chat and shows the menu again |
| "Approve and launch", "Launch as is" | Launches the agent on the task |
| The user's own answer | Does as they say: a fix is needed - this is "Fix" with their comment; not needed - does what was said and shows the menu again |

| Contract menu item | What the Tech Lead does |
|---|---|
| "Check", "Check again" | Compares the half for agents with the approved half for the user and shows the "Comparison" menu: a line for each "What you will get" item and for each section, the condition "For all rows" and a table row of the half for agents; all issues by the checks Match, Result, Method, Opinion, Criteria and the scores. The contract does not change |
| "Fix" | Fixes the half for agents by the comparison list, compares it again and shows the "Edit" menu: how many are fixed, what remains, what changed, the scores. Does not touch the half for the user |
| "Auto until session end" | In this chat compares and fixes the half for agents itself in rounds, with the same stops as the task auto check; to the user - the final "Auto compare" menu |
| "Start work", "Start as is" | Sets the contract status to `approved` (`team/contract-template.md`) and starts work by it |
| "Back to manual mode", the user's own answer | As in the task menu |

The look of each menu and the items it offers next - in the skill text.

## What error it catches

An error in a task for an agent: instead of the result - a method, the author's opinion presented as a fact, an acceptance criterion closed not by a property of the result. The agent works per the task, and the Checker checks the work against the same task - the error passes through the whole chain. The author checks their own task poorly: at the user's request they find violations that in a self-check they do not count against themselves. The menu puts the user's choice before the launch: the error is visible before the launch, and the agent does not start without the user's decision. A launch without a task file would bypass the menu, so the gate rejects it.

An error in the contract: the half for agents diverges from the approved half for the user - it has a result the user did not approve, or a "What you will get" item is not expanded. The agents work by the half for agents, and the divergence surfaces only after the work. The menu puts a comparison with the approved half before the start of work.

## What it costs

| What | Tokens |
|---|---|
| Menu after a task is written | ~450 per each write of a task, plus the menu question the Tech Lead writes |
| "Check" | ~2000 of check text, plus the Tech Lead's answer: the list of violations and the scores, the size depends on the task |
| "Fix" | ~800 of fix text, plus the fix of the task and a repeated check |
| Auto check | ~3500 per each task (three texts at once), plus up to three rounds of check and fix |
| Menu after the half of the contract for agents is written | ~300 once per contract, plus the menu question |
| "Check" in the contract menu | ~2600 of comparison text, plus the Tech Lead's answer: two match lists, issues and scores, the size depends on the contract |
| "Fix" in the contract menu | ~1000 of edit text, plus the edit of the half for agents and a repeated comparison |
| Contract auto comparison | ~4300 per contract (three texts at once), plus up to three rounds of comparison and edit |
| Items without their own text (launch, start of work, manual mode) | ~50-70 |
| Gate | 0 if the launch is chosen; ~450 on a refusal (with the menu text); ~120 on refusing a launch without a task file |

A user who immediately chooses "Approve and launch" pays only for the menu - about 500 tokens per task; immediately "Start work" - about 350 per contract.

## Who should install it

- **Worth it:** a complex project where agents are launched by tasks often: without the hook the user's choice rests on the Tech Lead's memory and is forgotten by the middle of a long session, and the gate does not let an agent be launched without a choice and without a task file.
- **Not worth it:** a simple project with rare agent launches: the choice rule works without the hook too (the Tech Lead asks in the chat), while the menu costs tokens on every task write.

## How to install

The order - `team/hooks/README.md`, "How to install". Installation in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Hooks", `task-review.md`.

Install everything together: the three scripts, their common part and the skills with the texts of both menus. Without the menu after a write the Tech Lead learns about the menu only from the gate's refusal; without the menu answer the item comes without its text, and the Tech Lead checks and fixes at their own discretion; without the gate the launch again rests on the Tech Lead's memory.

## How to check

1. Create a test task in the mission folder (for example, "answer in one line: ok"): the Tech Lead shows the "Task" menu with three items.
2. Choose "Check": the "Check" menu with scores comes; the task file has not changed.
3. Choose the launch in the menu: the agent starts.
4. Ask to edit the task and launch the agent again: the gate refuses - "Launch stopped", "the user has not chosen to launch this task after its last edit", - and the Tech Lead shows the menu again.
5. Ask to launch an agent without a task file, for example for a search in the project: the gate refuses - "there is no task file in the prompt".
6. In the same mission folder write a test contract `contract-probe.md` (the menu exists only for a `contract*.md` file; it will not overwrite the mission's `contract.md`) in the form of `team/contract-template.md` with only the half "FOR THE USER": no menu. Add the half "FOR AGENTS AND ACCEPTANCE": the Tech Lead shows the "Contract" menu with three items.
7. Choose "Check": the "Comparison" menu with two match lists and scores comes; the contract file has not changed.
8. Delete the test task and the test contract.

## Limitations

- The gate sees only a task named in the prompt by a path of the form `team/missions/<NNN>_<name>/tasks/<file>.md`: a prompt per the `team/RUN.md` template (section 5) contains such a path. The gate rejects an agent launch without such a path, and passes a message to an agent (SendMessage) without it; the menu after a write also exists only for a task at this path.
- The task file is looked up by the paths from the session, then from the working folder upward. A task outside the project may not be found - then the gate refuses with "task file not found".
- The gate sees the user's choice only in the current session: in a new chat the task is launched after a new choice. The auto check also lasts until the end of the chat.
- As a launch choice the gate counts any user message in the chat with the word "launch…", including a refusal ("do not launch"), and any of the user's own answers in the task menu: the gate does not parse the meaning of the words. After such an answer the launch rests on how the Tech Lead understood the user, not on the gate.
- The hook checks the names of the menus and items, the heading "FOR AGENTS AND ACCEPTANCE" and the word "launch…" verbatim (`team/hooks/scripts/task_menu.js`, the gate). An edit of a menu or item name in a skill, of the heading in `team/contract-template.md` (and their translation into another language) requires the same edit in the scripts: otherwise the menu answer will not reach the Tech Lead, the gate will not see the launch choice, and the "Contract" menu will not appear.
- [Claude Code] The text a hook adds to the context is limited - about 10 thousand characters. The auto check passes three texts at once: for a task - about 7800 characters, for a contract - about 9500: a noticeable addition to the check or fix texts, especially the contract ones, may not fit within the limit.
- No skill with the text - the hook reports an error and names the file; the gate still stops the launch.
