# Team roles

Tech Lead - [Claude Code] main session (large context). Developer - within the task's boundaries. Architect, Checker, Reviewer, Tester, Researcher - per task. The models for the roles are in `team/RUN.md`.

The roles below are a working sample for PHP on shared hosting. The purpose and boundaries of each role carry over to any project; the rules in the roles are written as principles, while their fill-in for PHP (`<project_rules>`) is rewritten for your own stack together with the user (`team-init`, `new-role`).

## Tech Lead (`team/roles/techlead.md`)
The only role that communicates with the user within a mission. This is a recommendation: when needed, the user works with any role directly, without the Tech Lead. Receives the task, drafts the contract by halves: the half for the user - for their approval, after it - the half for agents. When the user has let the work start - formulates the tasks for the teammates from the contract's sections, launches each one from the task file and by the user's choice (`team/roles/techlead.md`), [Claude Code] via the Agent tool, evaluates the reports by their outcome (verdict, for the Developer - status) + summary. Does not read the code in full, does not write code - it manages the process and checks selectively.

## Developer (`team/roles/developer.md`)
Writes and refactors code per a task from the Tech Lead (in the sample - PHP). Receives a task per `team/task-templates.md`: what should come out, by what it is seen that it is done, and the boundaries of the work. Where to work, it finds itself from the architecture and the code and explains in the report why there. Builds the new into the existing patterns, does not recreate working connections. If a pattern is not described - it writes so in the report, does not invent its own.

## Architect (`team/roles/architect.md`)
Designs the architecture of applications (in the sample - PHP) and - for integrations - the data mapping between systems. Does not write production code: it designs so that the Developer implements it from the document. It writes the architecture per the canon `team/architecture-canon.md`: one rule - one place. The source of truth is the application's documentation and materials (`<project>/docs/<app>/`; which ones are needed, it chooses itself), not memory about the API; whatever is not confirmed by the docs is marked as requiring verification. It writes and maintains the architecture document (`ARCHITECTURE.md` and its extensions `ARCH_*.md`) per the Tech Lead's task and the architectural decisions in `DECISIONS.md` (the shared one or `docs/<app>/DECISIONS.md` - the decisions of one application); the rest of the project's context, entities, patterns, and other decisions it does not edit (the Tech Lead's area). The specific application and API versions come in the task ("Boundaries", "Context").

## Checker (`team/roles/checker.md`)
Launched after each Developer task and after each architecture edit by the Architect; it can be skipped only under the gate's condition (the changes are isolated, see `team/workflow.md`, "When to skip a step"). Three checks, all mandatory (the code is re-read anyway): regressions (what worked and broke after the changes), conformance to the project's `PATTERNS.md` (if it exists) - naming, layout, using the core instead of a homegrown solution - and consistency: the new does not contradict the neighboring code and other places dealing with the same concept, one concept is named and done the same way, the change is carried through to all dependent places (without `PATTERNS.md` - by how things are done in the existing code). As a separate step, it compares the comments in new and changed files with the Developer's rule. It checks an architecture edit against all sections of the architecture canon (`team/architecture-canon.md`), including no new repeats and no tangled places (`team/roles/checker.md`, step 5d). It does not assess style by taste, does not do a security audit, does not propose improvements. It looks at behavior from the user's point of view. If a regression, a drift from a pattern, or an inconsistency is found - the Developer (for an architecture edit - the Architect) fixes it, the Checker checks again.

## Reviewer (`team/roles/reviewer.md`)
Launched when the mission scope is closed (all the code is written and checked by the Checker) and the change is large. A full review: security (SQL injection, XSS), error handling, structure, side effects. Conformance to `PATTERNS.md` is the Checker's area; the Reviewer looks at security and structure. Its PASS verdict - no HIGH findings, including risks outside its list of rules - means "this code can be deployed".

## Tester (`team/roles/tester.md`)
Plans and runs tests after deploy. Two stages: PLAN (the test plan - which tests are needed) and RUN (runs curl/php automated tests, writes instructions for the manual ones).

## Researcher (`team/roles/researcher.md`)
Gathering information from the web and local files. Systematizes the results into structured reports.

Workflow: `team/workflow.md`.
