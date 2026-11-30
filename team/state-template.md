# Template: the mission state file

The mission state file is `STATE.md` in its folder (`team/missions/<NNN>_<name>/`). By it a new Tech Lead chat enters the mission the same way, after clearing the context and after compaction: it reads this file and the closed list from it, rather than choosing the materials itself. History stays in the session log and is not read on entry, so the entry does not grow together with the mission. Read by the Tech Lead.

## Rules

1. **The file answers one question: what a new chat needs to take the next step.** What happened earlier and how this was arrived at is not in it: that is history, it is in the session logs.
2. **The file is rewritten in full, not appended to:** after each accepted stage and when closing the session. What is closed collapses into one line.
3. **The next step is named as a result:** what will be true when the step is done. "Continue working on …" and "launch an agent" are not a next step.
4. **The reading list is closed.** It holds only files, without folders and without "if needed"; the first line is the Tech Lead's role. Beyond the list a new chat reads nothing on entry: if something is missing, this is a question to the user and an edit of the list.
5. **The list holds only what the next step cannot be done without.** Permanent project documents that are not needed for this step do not go into the list.
6. **Ceilings: the file up to 60 lines, the whole entry up to 40 thousand tokens.** The volume is counted by a script from the file sizes; the user sees the estimate by files in percent of the percent base (in the sample - 500 thousand; this is not the model's window) once - in the state file check when closing the session. The ceilings, the percent base and the threshold of rule 7 are sample values: the project sets its own for its model (`team/hooks/session-state.md`, "How to install"). During the session the file is rewritten silently. If it does not fit - history leaves the file, and whatever is extra leaves the list.
7. **A heavy file from the list is split into the current part and the history - without rewriting.** A file heavier than 8 thousand tokens is named by the script under the estimate table. Before closing the session the Tech Lead cuts out of such a file what is closed - accepted stages, completed items, decisions on them - and moves it as is to the end of the file `<name>_history.md` next to it. The text is not edited or retold, nothing is deleted. In the original file one line remains under the heading: "History - `<name>_history.md`, not read on entry". A document has one history file, new material is always appended to its end; the history file does not go into the reading list. An approved contract and the role are not split: the role has no history.

## Closing the session

When closing the session the Tech Lead does the following in order, themselves, the user does not enter commands:

1. Rewrites the state file in full.
2. Splits the heavy files from the reading list (rule 7).
3. Appends a part of the session log (`session-logs/`, the format - the `project-init` skill).
4. [Claude Code] Checks the state file: follows the `state-check` skill (where it lies - `team/hooks/session-state.md`, "What it does") and shows the user the "State" menu with the estimate of the entry. This way, before closing the session, the user sees what the next entry will cost. If the state file hooks and the skill are not installed in the project (`team/hooks/session-state.md`) - there is no estimate of the entry: the Tech Lead compares the file with the rules above themselves and shows the user the next step and the reading list.

## Form

```markdown
# Mission <NNN> - state

Rewritten in full after each accepted stage and when closing the session. There is no history here: it is in `session-logs/`.

## Where we are
<What is closed - in one line: which stages or contract items are accepted. What is in progress now and in what shape it is. What has changed outside the project files and is still in effect: the server, what is installed on the machine, what is not committed.>

## Next step
<The result that should appear next: what will be true when the step is done. After it - in one line, what comes after.>

## Decided and not revisited
- <the decision in one line> - <whose, date, where recorded>

## What to read
Nothing beyond this list is read on entry.
- `team/roles/techlead.md` - role
- `<path to the file>` - <why it is needed for the next step>

## Questions to the user
- <a question without an answer to which the next step cannot be done, or "none">
```
