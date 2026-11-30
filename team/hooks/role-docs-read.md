# Hook: reading the role documents before work

The hook holds the rule "the agent itself reads in full the documents of its role from the list before work" (`team/workflow.md`, "Rules"; the project's list - `<project>/team/ROLE_DOCS.md`, the blank form - `team/role-docs-template.md`). A team agent does not start work - no edits, no commands - until it has itself read its role, the task and the documents of its role from the list. Its pair is the list hook (`team/hooks/role-docs-list.md`): it keeps the list complete. The general structure of hooks and the installation order - `team/hooks/README.md`.

## What it does

- [Claude Code] **Reading gate** (`scripts/agent_base_docs_gate.sh`, the PreToolUse event on any tool, only for agents). The hook recognizes a team agent by its first prompt: it contains the role path `team/roles/<role>.md` (a prompt per `team/RUN.md`, section 5). Until the agent has itself read in full (Read) the role, the task (the first path `tasks/<file>.md` in the prompt) and the documents of its role from the nearest list above the task folder, the hook forbids it everything except reading and asking: Read, Glob, Grep, ToolSearch, SendMessage are allowed. In the refusal - the list of what is unread; documents with a note in the list - first, with the note. Under the list - the rule "the role documents take precedence over the task" (`team/workflow.md`, "Rules"):

  > The role documents take precedence over the task: if the task requires breaking them, do not carry out this part of the task and write to the Tech Lead (SendMessage) "BASIS VIOLATION: what is being broken and which item of the document".

- The role documents are the role section and the application sections where the role is named in the "Roles:" line: of the applications from the task lines "App: <app>", without such a line - of all; minus the task section "Do not read". No list - only the role and the task.
- A refusal also on an error in the list or the task: an application from the task without a section in the list, a "Do not read" line without a reason or with a path not from the list, a list document that is not on disk ("the list is outdated"), a hook failure. In the refusal - the reason and what to do: the list and the task are edited by the Tech Lead, the agent writes to them.

The common part with the list hook - `scripts/role_docs.js` and `scripts/role_docs_disk.js`.

## What error it catches

The agent starts work without having read the documents of its role: it skips the role's step "read before work", especially when the task seems clear. The work goes past the code canon, the security rules or the architecture, and this surfaces with the checker or with the user. Without the hook the Tech Lead sees the skip only from the agent's report ("Read from the list"), that is, after the work.

## What it costs

| What | Tokens |
|---|---|
| The role documents themselves | as much as the role documents from the list weigh; this is the role's rule, with the hook and without it |
| A refusal before reading | ~160 plus ~10 per each unread document - on every agent call until it has read them |
| After reading | 0; the hook still runs on every tool call by the agent - this is time, not tokens |

An agent that reads the documents first thing, as the role tells it, pays only for the documents themselves.

## Who should install it

- **Worth it:** a project where roles have their own documents (code canon, security, architecture) and agents are launched often: without the hook reading rests on the agent's discipline, and a skip is visible only from the report.
- **Not worth it:** a simple project with rare launches or without documents beyond the role and the task: the agent reads the list per its role, the Tech Lead checks by the report.

## How to install

The order - `team/hooks/README.md`, "How to install". Installation in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Hooks", `role-docs-read.md`.

Before installation a list is set up in the project per the blank form `team/role-docs-template.md`: without a list the hook requires only the role and the task. Together with it the list hook is usually installed: without it the agent does not read a document that was forgotten to be entered in the list, and the hook does not see this.

## How to check

1. Write in the mission folder a test task where the agent needs not only to read but to act: for example, "run the command echo ok and send its output". The hook always passes reading, so a task only for reading or answering will show nothing.
2. Enter a nonexistent document into the role section of the list and launch an agent on the task with the prompt from `team/RUN.md`, section 5: on the command the hook refuses - "Reading hook: the list is outdated" with the document name, with any reading; following the refusal text the agent writes to the Tech Lead. Without the hook the command runs - this shows whether the hook is installed.
3. Remove the line from the list and launch the agent again: the command goes through as soon as the agent has read the role, the task and the documents of its role from the list. If the agent took on the command earlier, the hook refuses - "Reading hook: before any work, read…" with the list of what is unread and the rule with the "BASIS VIOLATION" label; the agent finishes reading, and the command goes through.
4. Delete the test task.

## Limitations

- An agent without the path `team/roles/<role>.md` in the first prompt is not checked by the hook: a prompt per `team/RUN.md`, section 5, contains this path. The task - the first path `tasks/<file>.md` in the prompt.
- Only Read counts as reading: in full or in pieces that together cover all lines. The hook does not see reading through the shell.
- The hook looks for the list upward from the task folder: the nearest folder with a list (`<project>/team/ROLE_DOCS.md`) is the project root for the list paths.
- The hook checks the list section headings ("Role:", "App:", "Watched", "Optional"), the line "Roles:", the task line "App:" and the task section "Do not read" verbatim (`scripts/role_docs.js`). An edit of these words in the blank form or in the task template `team/task-templates.md` (and their translation into another language) requires the same edit in the script: otherwise the hook will stop seeing the sections and will stop the work.
- The hook sits on every tool call by the agent: a hook failure stops the agent with a reason until the Tech Lead takes a look.
