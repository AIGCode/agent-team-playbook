# Templates

The Tech Lead reads this file before delegating. Two templates: the task for an agent and the output format. A written task is checked and launched at the user's choice (`team/roles/techlead.md`).

## Task for an agent

A task says what should come out, not how to do it. How to work, the agent decides itself by its role and the documents of its role from the project's list (`<project>/team/ROLE_DOCS.md`; `team/workflow.md`, "Rules"): it reads them itself, so they are not in the task. Where to work (areas, files), whether an end-to-end chain run is needed and which chains, which checks to run (for example, a linter) - the agent chooses itself by its role and explains in the report.

Order from top to bottom: result → done when → boundaries → context → report. The agent loses the rules that stand after long details, so the important goes at the top. The task has no "how to do it" sections (method, files to work with, areas, linter, chains); no other sections except these five and the optional "Do not read" either. A constraint the agent cannot know about (a hook, a context limit) - in "Context" with a reason.

```markdown
# Task: [name]

## Result
[What should come out and why - 3-5 lines: what result is needed and what it leads to. A task under a contract is cut from its section (`team/contract-template.md`, rule 10)]

## Done when
- [ ] [What the result will be - its property, not the agent's work, - and by which artifact this is visible: a file, an output, a quote. Checking the line: the agent has done it, but the result is bad - can that be? It can - the line describes the work, not the result: rewrite it as a property without which the result cannot be bad. Not what to prove it with: which probes, scripts and format of verification, the agent chooses itself]
- [ ] [Edge case handled]

## Boundaries
- [Work in an application - a separate line, without explanations in it; no line - the agent reads the documents of all applications:] App: <app>
- Area of work: [what changes - a function, an area, a document - in the words of the result, without a list of files]
- Do not touch: [modules, applications, documents outside the work]
- [What the agent does not decide itself but writes as a question]
- [A task on code or its check - the line as is:] The code is not built or checked by the specification's "The idea": only the rows of the tables go to the code. The code goes differently than "The idea" - into the report, a row's result is not changed without coordination (`team/functional-spec-template.md`, rule 2).

## Context
[What the agent cannot find on its own: the mission contract - what should come out; the contract's "Context" section - the user's decisions, API versions, environment, the state the work starts from; a constraint it cannot know about - with a reason. Steps and the method are not carried over into the task: how to do it, the agent decides itself by its role]

[Work in an application - the line as is:] Recorded problems (comparison of the area of work with the application's problems file, `team/architecture-canon.md`, 9.4): [entries of the problems file that the area of work touches] or "none"

What I know along the way (a hint, not an instruction):
- [What the Tech Lead already knows about the place of work, without a search for the sake of the task. Nothing to say - remove the line]

## Do not read
[An optional section - the Tech Lead's option, not an obligation: by default the agent reads all documents of its role from the list `<project>/team/ROLE_DOCS.md`. A document can be removed only when the work goes outside the project documents (for example, a task about hooks that does not concern the applications). The path - from the list, each line has a reason why the work does not concern the document. Not needed - remove the section]
- <path from the list> - <reason>

## Report
To `team/missions/<NNN>_<name>/reports/<role>.md` per the output format below.
```

## Output format

Every role must have its own prescribed response format - without a template the agent answers chaotically. Below is the base format for roles with a yes/no result (Checker, Architect). The other roles have their own format, see their roles, but all of them have an outcome at the top - the Tech Lead reads it first: Developer - `Status: DONE / PARTIAL / BLOCKED` and a table "'Done when' line - met - how verified"; Reviewer - `## Verdict` (PASS = no HIGH, including risks outside the list) + violations by severity (HIGH/MEDIUM/LOW) + `## Summary`; Tester - `## Verdict` in PLAN and in RUN (PASS only if the tests cover the contract's rows); Researcher - an outcome at the top (what is covered, what was not found, sources), without a verdict. The executor (Developer, Architect) also has the sections "Where it was done and why" and "End-to-end chain run" in the report: it chooses the place of work and the chains itself, and the Tech Lead sees why they are such.

```text
## Verdict
PASS | FAIL | NEEDS_REVIEW

## Issues
- [HIGH] file:line - description
- [MEDIUM] file:line - description

## Action Items
- [ ] What needs to be done

## Read from the list
- [the documents of your role from the list; none - "none"]

## Summary
Up to 100 words.
```
