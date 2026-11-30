# Hook: the mission state file

The hook holds a new Tech Lead chat's entry into the mission by the state file (`team/state-template.md`): after clearing the context and after compaction the Tech Lead reads one short mission state file `team/missions/<NNN>_<name>/STATE.md` and the closed list from its "What to read" section, rather than choosing the materials itself. The hook keeps the file per the template, after compaction returns the Tech Lead to the file, and the check skill before closing the session shows the user what the next entry will cost. The general structure of hooks and the installation order - `team/hooks/README.md`.

## What it does

- [Claude Code] **After a write** (`scripts/session_state_after_write.sh`, the PostToolUse event on `Write|Edit`, only for the Tech Lead). The Tech Lead has written or edited the state file - the hook compares it with the template. The file follows the template - the hook passes nothing, nothing appears in the chat. Not per the template - the Tech Lead gets "The mission state file was written not per the template (<file>). Fix it before the end of the answer, do not write to the user about it:" and under it the violation lines: no "What to read" section; the list is empty; the first line is not the Tech Lead's role; no such file; a folder instead of a file; the state file is longer than the line ceiling; the entry is larger than the token ceiling; a history file in the list.
- [Claude Code] **After compaction** (`scripts/session_state_after_compact.sh`, the SessionStart event). If in this chat the Tech Lead read or wrote a state file, the hook passes it a command with the last such file: "The context of this chat has just been compacted. Before any action, read in full the mission state file <file>…" - then everything from its "What to read" section in order, nothing beyond the list, and where the compacted retelling differs from the files, trust the files. On another session start and in a chat without a state file the hook stays silent.
- **The check skill** (`team/hooks/skills/state-check/`). As the last step of closing the session (`team/state-template.md`, "Closing the session") the Tech Lead reads `.claude/skills/state-check/SKILL.md` and follows it: gets the estimate of the entry with the command `node .claude/hooks/session_state.js estimate <state file>` and shows the user the "State" menu - the estimate table, the scores by the measures Next step, History, Reading list, Ceilings and the violations as quotes. The items: "Fix", "Leave as is"; without violations - "Done", "Check again". Outside closing the session the user calls the skill with the command `/state-check`.

The estimate of the entry is calculated from the file sizes, without reading by the model: the characters of the file and the line numbers that Read puts, divided by the number of characters per token. In the table - the list files from heavy to light, the state file itself, the whole entry and the entry together with the initial volume of the chat, in thousands of tokens and in percent of the percent base. Under the table - the lines "Not per the template" and "Heavy files": a list file heavier than the threshold is split into the current part and the history before closing the session (`team/state-template.md`).

The common part of the two hooks and the skill - `scripts/session_state.js`.

## What error it catches

The state file gets overgrown with history, the reading list - with folders and "if needed", and the entry of a new chat grows together with the mission; without the hook this is visible only by how heavily the next chat enters. After compaction the Tech Lead continues from the compacted retelling in which details were lost and does not reread the state file. The user closes the session without knowing how much context the next entry will take.

## What it costs

| What | Tokens |
|---|---|
| After a write of a file per the template | 0; the hook runs on every write and edit of the file - this is time, not tokens |
| After a write of a file not per the template | ~80 plus ~25 per violation line |
| After compaction | ~170 once; the entry itself - the state file and its list within the entry ceiling, this is the template's rule, with the hook and without it |
| The check skill | ~1800 of the skill text and ~200 of the estimate table once per session, plus the Tech Lead's menu: scores and violations, the size depends on the file |

## Who should install it

- **Worth it:** a project where a mission runs over several sessions and the Tech Lead enters it anew after clearing the context or after compaction: without the hook the file sprawls unnoticed, and after compaction the Tech Lead works from a retelling.
- **Not worth it:** a project where a mission fits into one session: there is no need to enter it anew.

## How to install

The order - `team/hooks/README.md`, "How to install". Installation in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Hooks", `session-state.md`.

Install everything together: the two scripts, their common part and the skill. Without the after-write hook the file drifts from the template unnoticed until the check when closing; without the after-compaction hook the Tech Lead continues from a retelling; without the skill the user does not see before closing what the entry will cost.

The numbers are sample values, they are constants at the beginning of `scripts/session_state.js`. The Tech Lead together with the user sets them for the project's model and language:

| Constant | What it is | In the sample |
|---|---|---|
| `PERCENT_BASE` | percent base: the number against which the estimate table counts percents; this is not the model's window | 500 thousand tokens |
| `BASE` | initial volume: the context of a new chat before the first file read, measured in the project | 66 thousand tokens |
| `CHARS_PER_TOKEN` | characters per token for the project's text | 1.85 (Russian text with paths and tables) |
| `MAX_LINES` | the ceiling of the state file | 60 lines |
| `MAX_TOKENS` | the ceiling of the whole entry | 40 thousand tokens |
| `HEAVY` | the threshold of a heavy list file | 8 thousand tokens |

## How to check

1. Set up a test mission, for example `team/missions/999_probe/`, and write in it `STATE.md` per the template `team/state-template.md`: nothing appears in the chat.
2. Enter a folder into the "What to read" section, for example `team/`, and write the file again: the Tech Lead gets "The mission state file was written not per the template" with the line "a folder instead of a file, the list is not closed" and immediately fixes the file, without writing to the user about it.
3. Run `/compact`: after compaction the Tech Lead first of all reads the test state file and its list.
4. Call `/state-check`: the Tech Lead shows the "State" menu with the entry estimate table and the scores; the state file has not changed.
5. Delete the test mission.

## Limitations

- The state file for the hook is only `STATE.md` in the mission folder, a path of the form `.../missions/<NNN>_<name>/STATE.md`. The reading list paths are from the project root: the folder above `missions/` or `team/missions/`.
- The estimate is by file size, not by the model's tokenizer: its accuracy rests on `CHARS_PER_TOKEN`.
- The heading "What to read" and the form of a list line (the path is the first text in backticks) are checked by the hook verbatim, the Tech Lead's role is recognized by `techlead` or `tech-lead` in the first path (`scripts/session_state.js`). An edit of the heading or of the line form in `team/state-template.md` (and their translation into another language) requires the same edit in the script: otherwise the hook will stop seeing the list.
- After compaction the hook takes the last state file that the Tech Lead itself read or wrote in this chat; a file touched only by an agent does not count. Agents do not get the hook.
- The command path in the skill is from the project root, to where `team/SETTINGS_CLAUDE_CODE.md` installs the scripts; scripts in another folder - the path in the skill changes together with them.
