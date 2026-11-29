# Role documents list - <project>

[Blank form. The list is set up in every project: the Tech Lead copies this file to `<project>/team/ROLE_DOCS.md` when deploying the team (`team-init`) and fills it in for the project - puts in the real paths, removes the lines in square brackets. A document is not in the project - remove the line; it appears - add it: the list names only what lies on disk. Why in every project: without the list the agent reads only the role and the task, and the other documents depend on whether it remembers the link from the role. [Claude Code] The hooks that keep the list in force are `team/hooks/role-docs-read.md` and `team/hooks/role-docs-list.md`.]

Which documents the agent of each role reads in full by itself before starting work; they are not in the task, which ones it read - in the report (the rule - `team/workflow.md`, "Rules").

**Update rule.** A team document appeared or a document's purpose changed (another role came to need it, it stopped being needed) - the list is edited in the same edit. A new role gets its own section (the `new-role` skill). The list is kept by the Tech Lead; an agent that sees a document missing from the list or an extra one in it writes to the Tech Lead.

How it is read (by the agent, and [Claude Code] by the hook too: section headings and the line "Roles:" - verbatim):
- paths - from the project root (the folder where `team/` lies);
- `## Role: <role>` - the role's documents in all tasks; the role is the file name `team/roles/<role>.md`;
- `## App: <app>` - the application's documents for the roles from the section's "Roles:" line; an application may have several sections with their own roles - a role gets the documents of every section where it is named; a task with the line "App: <app>" - the documents of this application's sections, without the line - of all applications;
- a role without a section - nothing beyond the role and the task; an application from the task without a section - an error of the list, the agent writes to the Tech Lead (the section may be empty);
- a line "path - note" in a role or application section puts the document first among the role's documents, with the note next to it: the note is why to read it first, not a description of the document (in "Optional" the text after the path is a description);
- the task section "Do not read" (`team/task-templates.md`) removes documents, every line has a reason;
- there are no other second-level headings in the list: [Claude Code] the hook does not parse them and stops the launch.

## Role: developer
- `PATTERNS.md`
- `SECURITY.md`

## Role: architect
- `team/architecture-canon.md`
- `PATTERNS.md`

## Role: checker
- `PATTERNS.md`
- `team/architecture-canon.md`

## Role: reviewer
- `SECURITY.md`

## Role: tester
- `SECURITY.md`

## Role: researcher
[The role does not depend on the project: nothing beyond the role and the task, the section is empty.]

## App: <app>
Roles: developer, architect, checker
- `docs/<app>/ARCHITECTURE.md`

## App: <app>
Roles: developer, checker
- `team/tools/linter.md`
[The section - only for an application with a linter; no linter - remove the section. The Developer and the Checker take from the document where the linter lies ("Where it lives") and what to do with the findings ("How the linter is built into the team's work").]

## Watched
A new `.md` here is recorded in a role section, an application section or "Optional"; [Claude Code] without a record the list hook reminds at once and stops the agent launch.
- `team/*.md`
- `team/tools/*.md`
- `docs/*/ARCHITECTURE*.md`
- `docs/*/ARCH_*.md`
[Add the folders where the project's team documents appear, for example patterns per role.]

## Optional
The agent opens them as the situation requires (by a link from the role or by the task); the Tech Lead reads them per its role.
- team/ROLE_DOCS.md - this list
- `team/ROLES.md`, `team/RUN.md`, `team/RUN_CURSOR.md`, `team/workflow.md`, `team/SETTINGS_CLAUDE_CODE.md` - the team's process, for the Tech Lead
- `team/contract-template.md`, `team/contract-example.md`, `team/task-templates.md`, `team/question-template.md`, `team/report-evaluation.md`, `team/onboarding-template.md`, `team/role-docs-template.md` - templates, for the Tech Lead
- `team/security-template.md`, `team/security-example.md` - the blank form and the example of `SECURITY.md`, for the Tech Lead
- `team/deploy-template.md` - the Developer opens it when the mission is deployed
- `team/tools/linter.md` - how to create a linter, for the Tech Lead (for an application with a linter - also in its section)
