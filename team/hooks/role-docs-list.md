# Hook: the role documents list without gaps

The hook holds the list rule "a team document appeared - the list is edited in the same edit" (`team/role-docs-template.md`, "Update rule"; the project's list - `<project>/team/ROLE_DOCS.md`). An agent launch stops until a new document in the "Watched" folders is recorded in the list. Its pair is the reading hook (`team/hooks/role-docs-read.md`): the agent reads documents from the list, and a document that is not in the list stays unread. The general structure of hooks and the installation order - `team/hooks/README.md`.

## What it does

- [Claude Code] **Reminder** (`scripts/role_docs_reminder.sh`, the PostToolUse event on `Write|Edit`). A `.md` is written under "Watched" of the nearest list above it, and it is in no section of the list (an orphan document) - the hook at once writes about it to whoever wrote it: record the document in a role section, an application section or "Optional"; an agent - write to the Tech Lead, the list is edited by them.
- [Claude Code] **Gate** (`scripts/role_docs_gate.sh`, the PreToolUse event on `Agent|SendMessage`). For each task `tasks/<file>.md` from the launch prompt or a message to an agent, finds the project's list and forbids the call while the project has an orphan; in the refusal - the list and the documents. The list cannot be read (a heading outside the format, an unclosed code block) - also a refusal, with the reason. No task path or no list - the hook stays silent; it passes messages of the agents themselves (a report, a question).

The common part with the reading hook - `scripts/role_docs.js` and `scripts/role_docs_disk.js`. A document that was deleted or renamed but remained in the list is caught by the reading hook ("the list is outdated").

## What error it catches

A new team document - a rule, a canon, the architecture of a new application - lies on disk, but it was forgotten to be entered in the list. Agents read documents from the list and do not see the new rule: the work goes the old way, and this surfaces late. The hook does not let an agent be launched until the document is recorded.

## What it costs

| What | Tokens |
|---|---|
| Reminder | 0 if the written document is in the list or lies outside "Watched"; ~120 per write of an orphan document |
| Gate | 0 if there are no orphans; ~100 on a refusal, plus the document paths |

## Who should install it

- **Worth it:** a project where team documents appear in the course of work (patterns per role, architecture of new applications) - together with the reading hook: without a complete list the reading hook holds only what is already entered in the list.
- **Not worth it:** a project where the set of documents hardly changes: the Tech Lead edits the list themselves by the update rule.

## How to install

The order - `team/hooks/README.md`, "How to install". Installation in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Hooks", `role-docs-list.md`.

Install both scripts together: without the reminder an orphan is found out only at an agent launch, without the gate the reminder can be missed. Before installation a list is set up in the project per the blank form `team/role-docs-template.md`, with the "Watched" section: without a list the hook stays silent.

## How to check

1. Write under "Watched" a test document `probe.md` in the `team/` folder without entering it in the list: the hook at once writes that the document is not recorded in any section.
2. Launch an agent on any task of the project: the gate refuses - "List hook: launch stopped", with the list and the test document.
3. Record the test document in "Optional": the launch goes through.
4. Delete the test document and its line from the list.

## Limitations

- The hook sees only documents under "Watched": it does not catch a new document in another folder. The Tech Lead enters the folders where team documents appear in this section.
- The reminder comes only after Write or Edit: a document created by a shell command gives no reminder, but the gate catches it at an agent launch.
- The gate sees only a task named in the prompt or message by the path `tasks/<file>.md`; the task file is looked up by the paths from the session, then from the working folder upward.
- The hook checks the section headings of the list and the line "Roles:" verbatim (`scripts/role_docs.js`): an edit of them in the blank form (and a translation into another language) requires the same edit in the script, otherwise the list will stop being read and the launches will stop.
