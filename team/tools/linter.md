# Tool: the project linter

A linter is a program that, without running the code, checks it against the project's rules: the code writing rules (`<project>/CODE_RULES.md` and its parts), the code canon (`PATTERNS.md`), the security rules (`SECURITY.md`), the roles' rules about code and the architecture. These instructions are how to create a linter for your project: there is no code in them, because the linter is written on the project's stack and from its rules. Read by the Tech Lead (decides whether a linter is needed and when to build it) and the Developer (builds it per the mission assignment); the sections "Where it lives" and "How the linter is built into the team's work" - also the Developer and the Checker, who run the ready linter per their roles.

The instructions are split into parts; this file is the entry.

| Part | What it is about | When to read |
|---|---|---|
| `team/tools/linter.md` (this file) | Why a linter, where the checks come from, where it lives, how it is built into the team's work | Always, first |
| `team/tools/linter-findings.md` | A finding: levels, the rule reference, the "reviewed" mark, the accepted list, showing only the new, the output, the exit code | You build the linter; you review the findings of a run |
| `team/tools/linter-design.md` | The structure: the core and the application part, the check registry, the check agreement, thresholds, commands, how the linter grows and what is not allowed in it, the linter's documents | You build or extend the linter |
| `team/tools/linter-selftest.md` | The self-check on samples, the checks table and the comparison of the checks with the rules | You add or change a check; you check the work on the linter |
| `team/tools/linter-checks.md` | The list of code checks: rule, what it catches, level, what it does not catch | You decide which checks to set up; you write a check |

Neighboring instructions: the functional specifications linter - `team/tools/spec-linter.md`; the lock against edits by agents, the run after every code edit and before a commit - `team/tools/linter-guard.md`; the code map and the module index - `team/tools/code-map.md`.

**What the instructions are designed for.** The linter's mechanisms fit a project in any language and with any code: levels, the rule reference, the "reviewed" mark, the accepted list, showing only the new, the self-check, the completeness table, the check registry. The language appears in them only in labeled examples and in the "In the sample (PHP)" column. What is listed below has a limitation; in the instructions it is marked on the spot with the words "Designed for ...":

- **code per the code rules blank form** (`team/code-rules-template.md`: elements and a header in every file) - the code map and checks 1-30, 35 and 59 of the list. The linter takes the parsed files and the code folders from the code map tool; whether a project without such headers needs this tool, the instructions do not say;
- **code made of functions** - all checks of the list: a file is parsed into tokens and functions. How the checks map onto classes and methods and onto code without functions, the instructions do not say;
- **a property of the language or what the code does** (for example, type declarations, a database, requests to external services) - some of checks 31-56: `team/tools/linter-checks.md`, "Code canon, roles, security";
- **specifications per the framework's template** (`team/functional-spec-template.md`) - the specification linter; it does not depend on the language and the structure of the code;
- **git** - the run before a commit and the bans on bypassing it; **the bash command line** - the lock's parsing of a command; Claude Code mechanics is marked `[Claude Code]` (`team/tools/linter-guard.md`);
- **the framework's layout** (applications in `<project>/dev/<app>/`, documents in `<project>/docs/<app>/`) - the default paths ("Where it lives").

## The main thing

Five things without which a linter does more harm than good:

1. **The linter checks form, not meaning.** A clean linter does not mean correct code: the logic, the data model, "one job per module" - the machine does not see these. The Checker and the Tech Lead remain - the linter takes the mechanical part off them, so that attention goes to meaning.
2. **Every check is proven by a "bad / good example" pair.** Without this a check can formally pass and catch nothing - or catch a violation by an accidental sign. An unverified check gives false reassurance, and that is worse than not having it.
3. **Checks are taken from the project's rules, not invented.** Every check has a source - a rule of one of the project's rules documents ("Where the checks come from and when to build"), and every finding carries a reference to it. No rule - no check: otherwise the linter starts demanding things the team did not agree on.
4. **The linter does not make noise.** A gross violation and a warning differ by whether the sign can be false; a reviewed warning stays silent while its line has not changed; old debt stays silent, the new is shown. Why: a run with a hundred familiar lines stops being read, and a new finding gets lost among them.
5. **It is visible what the linter does not check.** For every rule of the project it is recorded whether the linter catches it, with which check, and if not or not fully - why. Without this a clean run is read as "the rules are followed", although the machine did not look at part of the rules.

## What it is and why

Rules in documents rely on discipline: the Developer checks against them before coding, the Checker - after. The more rules and code, the more often something slips through, and checking the same thing by hand in every mission eats up the agents' context. The linter does the machine part itself and the same way every time: a violation that can be found mechanically does not reach the Checker.

The linter is a development tool, not part of the application: it does not go to the server. It runs by itself - after every code edit and before a commit (`team/tools/linter-guard.md`) - and by a command manually (`team/tools/linter-design.md`, "Commands").

## Where the checks come from and when to build

The sources of the checks are the project's rules documents:

- the code writing rules (`<project>/CODE_RULES.md` and its parts; the blank form - `team/code-rules-template.md`): for each element, in the "Check" section, the "Script" part is a ready list of what the linter counts; "6. Design rules" - what of the six rules can be counted;
- the code canon `PATTERNS.md`, the security rules `SECURITY.md` and the project's architecture;
- the roles' rules about code: the code language, comments, errors, external calls (`team/roles/developer.md`, `<rules>`).

A rule gets into the linter if it can be checked by the text of the code: a name, a file location, a forbidden call, a mandatory option. A rule about meaning stays with the Checker and the Reviewer; which rule the linter checks and which it does not is shown by the completeness table (`team/tools/linter-selftest.md`, "Completeness table"). Checks of comments (mission numbers, absolute paths, a comment above a function longer than one line) are easily caught by a machine - they are worth including.

Where to start the list of checks of your project - `team/tools/linter-checks.md`: checks by the rules of the code rules blank form, by the roles' and security rules, and run integrity checks.

That is why the linter is built after these documents: without them there is nothing to check against, and checks written before the rules lock in accidental decisions. The code map tool (`team/tools/code-map.md`) is also built before the linter: the linter takes the parsed files, the code folders and the map from it. When exactly to build it - the Tech Lead decides per project: for example, as the first item of the development plan, so as to accept all the following items with it, or later, when the rules have settled. The rules change - the linter is extended by the same mission as the rule, otherwise it checks against outdated ones.

## Where it lives

The project has one linter: the core - by default `<project>/dev/lint/`, next to the applications, not inside one of them. Why one: the code rules of the project's applications are common, and the checks are written once; how an application differs is recorded by the data of its part in the linter (`team/tools/linter-design.md`, "Core and application part"), and a new application does not touch the core. The linter's documents - `<project>/docs/lint/`, the run output - a folder inside the linter, it does not go into git. "The application has a linter" means: the application part has a code linter settings file (`team/tools/linter-design.md`, "Core and application part").

Designed for the framework's layout: applications in `<project>/dev/<app>/`, documents in `<project>/docs/<app>/`. The default path is the same for all projects: this way the roles find the linter without a hint. If the project needs another place - the Tech Lead records it in `PATTERNS.md` or in the architecture.

## In what language

In the language of the project's stack. Why: the project's developer can read and extend it, it runs where the code is checked, and it checks itself by the same rules.

A ready-made tool of the stack is used if it covers a rule: a standard check of style, types or complexity is already written and debugged, there is no point rewriting it. It is launched by a step of the core run, not by a check - a check does not go outside (`team/tools/linter-design.md`, "Check agreement"); the run brings its findings to the common form of a finding - with an identifier, a level and a rule reference from the registry: the team has one run command and one report. The registry entry of such a rule is without a check function and without a sample: the self-check compares only the linter's own checks. Own checks are added where the rule is project-specific: a wall between modules, a decision block does not go outside, a mandatory timeout on an outgoing request. A file that does not parse is caught by the same parsing with which the linter reads the code - by a separate check (`team/tools/linter-checks.md`, "Run integrity").

## How the linter is built into the team's work

Applies if the application has a linter:

- **The linter itself** triggers after every edit of a code file and before a commit: the agent sees a new finding right away, and code with a FAIL does not get into a commit (`team/tools/linter-guard.md`).
- **Developer** runs the linter before the report. FAIL = 0: every FAIL is fixed before the report. Puts the screen summary into the report. Does not set the "reviewed" mark: it is set by the Beard Hunter.
- **Beard Hunter** (`team/roles/beard-hunter.md`) reviews every WARN in the step's files - after the Developer and before the Checker: "not a beard" - names the difference and writes in at the spot the ready mark line from the full report with the reason (`team/tools/linter-findings.md`, "The 'reviewed' mark"); "beard" - with proof, the Tech Lead returns the work to the Developer, after the repair the Hunter looks only at the repair's diff; "undecided" - no mark, the Tech Lead decides. There are no warnings in the step's files - the Hunter is not launched.
- **Checker** runs the linter themselves, without relying on the Developer's summary. Any FAIL is a high-severity finding, as is a new "reviewed" mark in the step's diff without a verdict of the Hunter.
- **The review of warnings** is finished when every warning in the step's files has a verdict and it has been acted on: a "beard" is fixed and reviewed again by the Hunter, a "not a beard" is silenced by a mark. An "undecided" and a warning that a mark does not silence (ibid.) stay visible: what to do with them, the Tech Lead decides. The step's commit - only after the review. Why in this order: after the commit the run over changed files is empty, and an unreviewed warning drops out of the display (`team/tools/linter-guard.md`, "The run before a commit"), while a mark without a verdict silences what nobody has reviewed.
- **Tech Lead** reads the screen summary and the Hunter's report, decides on "undecided". Only they rewrite the accepted list, and only after the user's "yes" (`team/tools/linter-findings.md`, "Accepted list"). The Developer, the Beard Hunter and the Checker are led to the linter by their roles (`<workflow>` in `team/roles/developer.md`, `team/roles/beard-hunter.md` and `team/roles/checker.md`), the path - from "Where it lives".

The linter itself is built by a regular mission: a contract (which rules become checks, which levels), the Developer writes, the Checker checks, including that each "bad / good" pair is honest and not tailored to the check, and that the completeness table matches the rules and the check registry.
