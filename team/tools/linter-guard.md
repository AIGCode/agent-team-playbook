# Tool: the linter lock and its runs

A linter is useful as long as it cannot be quietly weakened and as long as it triggers by itself. This file is instructions on how to set up for the project three mechanisms around the linter (`team/tools/linter.md`): a lock that does not let agents edit the linter until the user has opened editing with a day key; a linter run after every code edit; a run before a commit. The framework does not carry ready scripts for them: the paths, the language and the linter command are different for each project. Read by the Tech Lead (decides when to install, shows it to the user and connects it) and the Developer (writes the scripts and their tests per the mission assignment).

The rules below are in words for any system; the Claude Code mechanics are marked `[Claude Code]`.

## The main thing

1. **The lock holds agents, not a person.** An agent whom the linter keeps from handing in the work takes a short path: edit the check, add the finding to the accepted list, commit bypassing it. The lock closes the short path and an honest mistake; it will not stop a deliberate bypass - for that there is the second layer, git.
2. **Only the user opens it, for a day, and this is visible.** The key names the mission and the user's words, every agent action by the key is written to the log. Tomorrow the lock closes by itself.
3. **What makes the linter silent is not opened even by the key.** The accepted list, writing to it, the lock itself, connecting the hooks and bypassing the run before a commit are always closed to an agent: the key opens the linter's code, not a way to silence a finding.
4. **The linter triggers by itself.** After every edit of a code file the agent sees new findings right away, not at the end of the work; code with a FAIL does not get into a commit.

## The lock

The rule: an agent does not edit the linter, the code map tool, the accepted list and the run scripts and does not bypass the run before a commit; editing of the linter's code is opened by the user, for a day. The lock holds this rule by mechanics: a check before every action of the agent with files and the command line reads what the agent is about to do and refuses with a reason. A refusal to a command that touched the linter suggests the allowed run. In a system without such a check, the rule and the second layer - git - remain.

`[Claude Code]` The lock is a hook before a tool call (PreToolUse) on the file writing tools (Write, Edit, NotebookEdit) and the command line tools (Bash, PowerShell). The reading and search tools (Read, Grep, Glob) it does not intercept: an agent may read the linter with them, while reading through the command line is closed together with the other commands. The hook gets its input as JSON text on the standard input: the tool name, its arguments (the file path or the command text), the working folder, for an agent - `agent_id`. It refuses with an answer to the standard output: the "deny" decision and the reason the agent sees. A sample of reading the input and refusing before a call - the framework's ready scripts in `team/hooks/scripts/` (for example, `role_docs_gate.sh`).

### Whom it holds

Only agents. The lock lets the main session through: the Tech Lead edits the linter by the user's decision and maintains what is always closed.

`[Claude Code]` The hook recognizes an agent by the `agent_id` field in the input: it is present for a subagent and for a team member in the shared process, the main session does not have it. A team member launched as a separate process is the main session for the hook: the hook distinguishes the main session, not a person. After installation this is checked in practice: a refusal to an agent on a linter edit proves that the agent has the field, letting through an edit by the main session - that it does not have it.

### What is closed without a key

- Writing a file in the linter's folder (except its output folder) and in the code map tool's folder (`team/tools/code-map.md`).
- A command that names these folders - including after changing into them, by a relative path or by a path that goes up out of the output folder - if it is not a run of the linter, its self-check or a map assembly without writing to a file. Output to a file and through `tee` is writing; merging streams and output to nowhere are not. The output of a run may be passed to another command through a pipeline if the run stands first in the pipeline, and the rest of it does not name the closed folders.

A command is split into parts by `&&`, `||`, `;`, `&` and a line break, and each part is checked separately: a linter run does not cover a second command in the same line. Designed for the bash command line: the part separators, `tee` and output to a file are written for it; parsing a command of another shell is not described.

### What is always closed

The key does not open this. For each file in the list both writing to it and a command that names it are closed:

- the accepted list (`team/tools/linter-findings.md`, "Accepted list"): writing to the file and any mention of it in a command, even reading; the linter's "accept" command, which writes this list;
- the scripts of the lock and of the run after an edit, the key file and the key log;
- `[Claude Code]` the settings files `settings.json` and `settings.local.json`: the hooks are connected in them;
- the git hooks folder `.git/hooks/`, the git setting `core.hooksPath` and a commit bypassing the hooks - `git commit --no-verify` and `-n`, including the abbreviated form of the option and in a bundle of short options.

Why: the accepted list silences findings without a code edit, and the rest is the lock itself and the run before a commit. This is maintained by the Tech Lead in the main session: the accepted list - after the user agrees.

The lock's decision order: first the reason for refusal without a key; no reason - let through. There is a reason - the lock reads the key and lets through only if with the key open no reason remains. That is why the key does not open what is always closed.

### The day key

The key is a file next to the hook scripts, of three lines: the mission, the user's words verbatim, the date. The hook scripts lie in the project folder under git, while the key file and the key log do not get into git: they are excluded from it.

- The key is valid only when all three lines are not empty and the date is today's by the machine's clock; otherwise the lock behaves as without a key. Tomorrow it closes by itself; to close it earlier - delete the file.
- The key is set and removed by the user, with a command from the instructions for them: a short linter document "how to open and close the linter" - one ready command writes three lines with today's date, the second deletes the file. Having opened it, the user writes "opened" in the chat. Writing the key is closed to an agent.
- In the mission and words lines - the mission of this day and what the user said, not a permanent text: they show why the linter was opened.

An example of a key (the data is made up):

```text
mission: 42
quote: Opening the linter for today: a new check of the number of flow steps
date: 2026-03-14
```

### The key log

Every agent action that went through only because of the key is a line in the log next to the key: the time, the agent's identifier, the tool, the file path or the beginning of the command (the starting limit - 200 characters, spaces compressed), the mission from the key. The log was not written - a refusal: an action by the key does not go through without a trace. Writing the log is closed to an agent.

### The lock's limits

Speak about them directly - to the user and in the linter's documents:

- The lock sees the text of a command, not what it will do. A path assembled in a script, a relative path from another folder, a run of a program with a computed path it will not catch.
- The lock will not verify that the words in the key were said by the user. The key makes a bypass visible: the mission, the words and the log are read by the user and the Checker.
- The key also opens to agents the files of the accepted places of specifications (`team/tools/spec-linter.md`, "Accepted places"): only the code linter's accepted list is always closed. To close them always too is the project's decision.

### The second layer - git

The linter's folder in full, with the accepted lists, and the code map tool's folder lie in git: they are under one lock. The Tech Lead before accepting any agent's work and the Checker in every check look at the changes in both folders: there are none if the mission is not about the linter and not about the map. This layer does not depend on what the edit was made with, and works in any system.

### What is not under the lock

- The code map file: it is rewritten by the assembly, a manual edit is overwritten (`team/tools/code-map.md`).
- The source of the common launcher of the run before a commit in the repository: its installed copy in the git hooks folder is closed, while an edit of the source is visible in git.
- The map reassembly script after an edit.

### The lock test

The lock has its own test - a set of cases "agent action → refusal or letting through": for each closed and each open one from the sections above, including a linter run with writing to a file, a command after changing into the linter's folder, a commit bypassing the hooks in each form of writing the option. The key states: none, valid, without words, yesterday's. The test does not touch the real key and log: the lock finds them from one folder, and for the time of the test it is substituted with a temporary one (in the sample the hook scripts, the key and the log lie in the user's home folder - it is substituted). The test compares the lock's answer and that a log line appeared exactly on letting through by the key. What is not in the test is not proven in the lock.

## The run after an edit

After every write of a code file the linter checks this file by itself, in any session - both for an agent and in the main one.

`[Claude Code]` A hook after a tool call (PostToolUse) on the file writing tools (Write, Edit, NotebookEdit). Exit code 2 gives the text from the error stream to the agent right away; code 1 shows it to the user.

- **Which file.** A code file (by the extensions of the project's language) in the folder of an application that the code linter checks: its linter part has the code linter settings file (`team/tools/linter-design.md`, "Core and application part"). The sign is this file, not the part's folder: an application whose part has only the file of accepted places of specifications is not touched by the run. The hook recognizes the application by the file path and by this file: to connect an application - set up the code linter settings file in its part, the script is not touched. The other files the hook skips silently.
- **What it runs.** The linter's "one file" command (`team/tools/linter-design.md`, "Commands"): showing only the new (`team/tools/linter-findings.md`, "Only new in changed files"), while findings with the "always visible" flag (ibid.) are always shown - an edit of such a file always gives a signal. The report is written into the same file as for a regular run. The run has a time limit (the starting one - 60 seconds).
- **Outcomes.** No new FAIL and WARN findings - silence. There are - the agent sees the linter's screen for the file right away. The linter did not produce the outcome line (did not start, crashed) - the error is visible to the user: a silently crashed run is a turned-off check that no one knows about.
- **What it does not do.** It does not check specifications: the specification linter is run by a command (`team/tools/spec-linter.md`). It does not replace the manual run by the roles: the Developer and the Checker run the linter per their roles (`team/tools/linter.md`, "How the linter is built into the team's work").
- **The code map** is reassembled on the same event by its own script (`team/tools/code-map.md`, "Reassembly"). The two scripts do not depend on each other, the order does not matter.
- **Test.** Cases - for example, not only: a file without findings; a file with a finding that is always visible; an application without the code linter settings file; a file outside the project; a file that is not code; a file in the linter's output folder; a notebook file; a violation through a trial file - by an absolute path, with backslashes, by a path from the current folder. The trial file is deleted at any outcome.

Example (Windows): the language interpreter is not found by name - the path to it is recorded as a constant in the script.

## The run before a commit

Code with a FAIL does not get into a commit, and an agent cannot bypass the run. Designed for git: the pre-commit hook, the hooks folder and the bans on bypassing ("What is always closed") are named by its commands; another version control system has its own.

- **The common launcher.** Git holds one pre-commit hook file, while there are several tools. The launcher lies in the repository under git, its copy is installed into the git hooks folder. It runs the part of each tool that has one (a script in the tool's folder, under git); any part returned non-zero - the commit is stopped, the output says so. The launcher itself names neither the linter nor the map: the tools do not depend on each other, and without the linter's folder the map is assembled anyway.
- **The linter's part.** For each application whose part has the code linter settings file (the same sign as for the run after an edit) - a regular run of the application: new findings in the changed files (`team/tools/linter-findings.md`, "Only new in changed files"). A FAIL in any application or the linter did not start - the commit does not go through, the linter's screen in the output. WARN does not stop a commit.
- **The map's part** assembles the map of each connected application and puts it into the commit (`team/tools/code-map.md`, "Reassembly").
- **The working folder, not the index.** Both parts look at the files as they lie on disk: an untracked code file with a FAIL stops any commit. This is a property, not a flaw.
- **The bypass is closed by the lock:** a commit bypassing the hooks, moving the hooks folder and writing into it ("What is always closed").
- **Specifications are not checked in a commit:** the linter's part calls the regular code run.
- **Warnings are reviewed before the step's commit.** After a commit the run over the changed files is empty, and an unreviewed warning drops out of the display. Who gives a verdict on a warning and who writes the "reviewed" mark - `team/tools/linter.md`, "How the linter is built into the team's work".
- **The test of the linter's part:** the current tree - code 0; a trial file with a violation - code 1 and the check's identifier in the output; the trial file is deleted. The test calls the linter's part directly, not the launcher.

Example (Windows): the path to the interpreter for the parts is an environment variable, without it - the default path in the script.

## Installation

The framework does not install hooks (`team/hooks/README.md`, "The main thing"): the Tech Lead shows the user what is connected and adds it after their "yes".

- The scripts of the lock and of the runs with tests are written by the Developer by a regular mission - before the lock is connected. After the connection they are edited only by the Tech Lead in the main session: they are always closed to agents.
- The Tech Lead shows the user the connection of three scripts (the lock, the run after an edit, the map reassembly) and the command that installs the launcher's copy into the git hooks folder; adds them after "yes" and records it in the project's decisions. `[Claude Code]` Connecting the scripts - `team/SETTINGS_CLAUDE_CODE.md`, "The linter lock and its runs".
- The benefit for the proposal to the user - "The main thing". The cost: the lock and the runs are silent while there is no violation - text gets into the agent's context only on a lock refusal and on a new finding; every write of a code file waits for the linter run and the map assembly.
- The manual run of the linter's part is done by the Tech Lead in the main session: the lock will not let an agent's command with a path into the linter's folder through. Running the whole hook with a git command (`git hook run pre-commit`) is open to an agent.

## How to set it up for the project

For the project, decide and record in the linter's documents (`team/tools/linter-design.md`, "Linter documents"): the folders of the linter, of its output and of the code map tool; the commands to run the linter, the self-check and the map assembly that the lock lets through; the code file extensions; where the key and the log lie; the instructions for the user "how to open and close the linter". The order: first the linter and the map, then the scripts with tests, then the connection - and the check in practice from "Whom it holds".
