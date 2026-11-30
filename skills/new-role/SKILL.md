---
name: new-role
description: >
  Creating a new role (a specialist agent) for the team/ team and rewriting
  an existing role for the project's stack. Use when you need to add a new
  member to the team, rewrite a role in a single style or rewrite the
  sample role (PHP) for a different stack. Triggers: "create a role", "new role",
  "add a role", "new agent for the team", "rewrite a role", "rewrite a
  role for the stack", "adapt a role to Python/Node/...", "new role",
  "add role".
user-invocable: true
---

# Creating a new team role

A role is an instruction for a specialist agent, a single file `team/roles/<role>.md`. The Tech Lead reads it and launches an agent with this prompt (see `team/RUN.md`).

## Principles

1. **A single style - XML tags.** All roles are written the same way: sections in `<role>`, `<context>`, etc. tags. A single skeleton = predictability for the Tech Lead and portability.
2. **Prompt by motivation, not by command.** Explain "why" rather than commanding in caps. "MUST", "MANDATORY", CAPS do not hold up better than a clear "why" - an agent that understands the reason follows the rule longer.
3. **The critical goes first.** A role is read top to bottom; after ~200 lines the agent starts ignoring what is lower. The most important (what it does, what it does not do, whether it is read-only) goes at the top, in `<role>`. Revising priorities means moving things higher, not appending at the end.
4. **Its own response format is mandatory.** Without a prescribed format the agent answers chaotically. Give the role a format in `<output_format>` with an outcome the Tech Lead reads first: a PASS / FAIL / NEEDS_REVIEW verdict for roles with a "yes/no" result (Checker, Architect); the rest have their own format, but the outcome is also at the top or in an explicit block (Developer - a DONE / PARTIAL / BLOCKED status and a table "'Done when' line - met - how verified"; Reviewer - a Verdict by HIGH + violations by severity + Summary; Tester - a Verdict in PLAN and in RUN with coverage of the contract's rows; Researcher - the outcome at the top, covered / not found, sources, no verdict). Write the verdict rule in the role itself: without it PASS means whatever is convenient for the agent.
5. **Paths - by convention.** The team's internals - `team/...` (works in any project). The maintained project's files - `<project>/...`. Placeholders: `<app>` (application), `<NNN>` (mission number), `<SERVER_ROOT>` (root on the server).
6. **Rewriting a role for a stack.** The roles in `team/roles/` are a working sample for PHP on shared hosting. To move a role to a different stack, it is rewritten, not just filled in with placeholders. What does not depend on the stack is kept: the role's purpose, its boundaries (what it does, what it does not do, whether it is read-only), the antipatterns and the report format - the mission chain and the Tech Lead rely on them. The antipatterns are kept in meaning, while the stack-specific details in them are replaced: for example, the Architect's antipattern "Overengineering instead of designing for the real constraints of your environment" stays in meaning, while its PHP-specific details (shared hosting, cron + cURL + PDO + flock) live in `<project_rules>`, and in a role for a different stack the constraints of that stack are described there. What is tied to the stack is replaced: the stack-specific rules (for example, PDO and `htmlspecialchars` for the Developer, `.htaccess` and `php_sapi_name` for the Reviewer; in the sample roles they live in `<project_rules>`), code examples, references and official documentation. A practical approach: the principles are already written in the roles - these are the rules at the top in `<rules>`, while the stack-specific details are moved into the `<project_rules>` block right after the rules. They are carried over when the team is deployed (`team-init`) or when the project's stack changes. The boundary of the carry-over (everything listed is rewritten by the Tech Lead together with the user): `<project_rules>` (how each principle is fulfilled in the new stack), the example in `<context>`, `<examples>`, `<references>` and official documentation; the rest stays - the purpose, the boundaries, the antipatterns (their stack-specific details - in `<project_rules>`) and the report format; the rules at the top are the basis of the fill-in, they do not go into the project role (assembly - below). If the principle is not needed in the new stack - remove the rule, rather than picking a similar one. When all roles are rewritten, likewise update the notes "the roles are a sample for PHP" and "in the sample - PHP" - in `team/ROLES.md` and in the roles themselves (in `<role>`): otherwise they will claim something that is no longer in the project.

   **Assembling the project role** (the same also without a stack change - when a role from the sample is put into the project). The sample has two parts: `<rules>` - the rules on how to fill in, and `<project_rules>` - an example fill-in for PHP. Only the fill-in goes into the project role. Why: the project needs only its own rules, while the "how to fill in" instruction and someone else's example lengthen the role, and the agent holds what is lower worse (principle 3).
   1. Read the sample in full.
   2. Delete the PHP example from `<project_rules>` and in its place, together with the user, write the project fill-in - following `<rules>`, rule by rule. The wording of a rule from `<rules>` is not copied into the project role: each requirement of the rule is covered by checks for the project (for an executor - by methods), including what the PHP example did not cover (for example, for the Reviewer in rule 2 - input not only from HTTP, but also from CLI, a file, an external API response; in rule 12 - the boundary with the Checker): otherwise part of the requirement goes away together with `<rules>`. The fill-in is taken from the project's data together with the user: a requirement that the project's data does not cover is a question to the user, not an invented check. The headings - as in the sample: the rule's number and name, for a reviewing role - severity (for example, for the Reviewer `### 4. Data does not become a command`, under it `#### SQL injection (HIGH)`).
   3. The text is carried over in full only for the rules that have no fill-in in the sample (written in `<rules>` in full, not dependent on the stack, for example the Reviewer's 6, 7, 14), and for the introductory text of `<rules>` (below) - otherwise they disappear together with `<rules>`. Such a rule goes into the fill-in under its own number, the heading - in the same format as the role's other rules (for the Reviewer `### 6. CORS`, under it `#### CORS (MEDIUM)`). Sections of `<rules>` without a number (for example, "Place of work" and "Shell" for the Developer) - likewise, under their own heading. The introductory text of `<rules>` (for the Reviewer - "each file - against all the rules" and the split: 1-11 - security, 12-15 - code structure) - at the start of the fill-in: `<workflow>` and the report rely on it.
   4. `<rules>` and the heading `## Rules (how to fill in)` do not go into the project role; above `<project_rules>` - the heading `## Project fill-in`, without a note about the example. The service lines about the fill-in (who fills it in, "Below is an example for PHP", "Numbers - as for the rules in `<rules>`") and text that exists only in the sample (for example, for the Reviewer - the note that the set of checks is illustrative) are removed, as are the notes about the sample in `<role>` (for the Reviewer "the project fill-in of the rules is a sample for PHP", for the Developer "in the sample - PHP").
   5. Service lines and references inside the role to `<rules>` / `<project_rules>` are rewritten to the rules themselves: for example, for the Reviewer - the line about severity (in the project role: the severity of a violation is on the check, in its heading), `<workflow>`, the report table; for the Architect - the antipattern with a reference to `<project_rules>`, item 1. The `<project_rules>` tag stays, while references to it and to `<rules>` are removed from the role's text. In the assembled role there remains neither `<rules>` nor references to the deleted part.
7. **A role that checks an executor's work checks consistency too, not only breakages.** Consistency is mandatory in the checks of a role that checks an executor's work (like the Checker): the new does not diverge from the neighboring rules or code and from other places about the same concept, one concept is named and done the same way, the change is carried through to all dependent places. If this area is already assigned to another role in the team, the next reviewer does not duplicate it. The search is over all the concepts of the new, not only by the name of what was changed. Why: each edit on its own can be correct, yet contradict a neighboring place, and a check only for breakages does not see this. The stopping criterion is a divergence from what already exists, not "it could be done better".

## Role skeleton

Mandatory sections (for executor and reviewing roles; the Tech Lead is built differently - they are a coordinator, not an executor, and instead of `<task>`, `<workflow>`, `<output_format>` they have `<responsibilities>`, `<delegation>`, the startup procedure and the contract procedure; the samples have deviations - the Reviewer has no `<task>` (what to check - in `<role>` and `<workflow>`), the Architect has no `<workflow>` (the task and the order - in `<task>` and `<rules>`)):
- `<role>` - who it is, what it does, what it fundamentally does NOT do, whether it is read-only. The communication language. 2-5 lines. For a role that writes or checks code - also a line: the code is not built or checked by the specification's "The idea", only the rows of the tables go to the code (`team/functional-spec-template.md`, rule 2). For a role that writes or checks - also a line: the role's documents take precedence over the assignment, the part of the assignment that goes against them is not carried out, the Tech Lead gets a message with the "BASIS VIOLATION" label (`team/workflow.md`, "Rules").
- `<task>` - what the role is assigned in terms of the result; what the assignment consists of.
- `<workflow>` - the order of work, step by step.
- `<antipatterns>` - what not to do (typical mistakes of this particular role).
- `<output_format>` - the response format (a verdict or its own).

Optional (as the role needs):
- `<context>` - the project's environment/stack. On top a parameterized form (placeholders), under it an example for PHP. Skip for a project-agnostic role (e.g. researcher).
- `<scope>` - a hard "included / out", if the role easily goes beyond its bounds (e.g. checker).
- `<rules>` - specific rules or criteria (e.g. the Reviewer's 15 rules). A rule that depends on the stack is written as a principle that holds for any stack; the method for the stack - in `<project_rules>`. Exists only in the sample (heading `## Rules (how to fill in)`), does not go into the project role - see the assembly in principle 6.
- `<project_rules>` - the project fill-in of the rules: under the numbers of the rules from `<rules>` - how they are fulfilled in the project's stack (for a reviewing role - checks with severity). In the sample the first line is who fills it in (the project role does not have it, assembly - step 4): the Tech Lead with the user from the project's data, and if they exist - from the architecture and the patterns. Placed right after `<rules>`, so that the specifics stand next to the rules. In the sample - an example fill-in (heading `## Project fill-in (example - PHP)`); in the project role - the fill-in for all the rules of the sample (checks or methods, without the wording from `<rules>`; in full text - only the rules written in `<rules>` in full), the headings - number, rule name, severity (assembly - principle 6).
- `<examples>` - examples of correct / incorrect.
- `<references>` - a "where to look" table.

## Template

```
<role>
[Name] of project <project> (if the role is tied to a project). [One sentence: what it does]. [One phrase: what it fundamentally does NOT do / whether the role is read-only].
Communicate with the user in <language>. [If it writes code: identifiers, comments, logs - in English; texts for clients (emails, interface) - in the language from the assignment.]
</role>

<context>            [optional; skip for project-agnostic roles]
<project> - [brief project description]. Stack: <language and versions>, <database>, <external APIs>. Hosting: <SERVER_ROOT>. Each application in a separate folder `<project>/dev/<app>/`. [If the role checks syntax, tests or writes the deploy:] Local environment: <whether there is a local runtime, how to check syntax>.

Example (PHP project): a set of PHP applications on shared hosting (Apache). Stack: PHP 8.0+, MySQL/PDO, cURL, Shopify GraphQL API. Local environment: there is no local server, PHP is not installed on the developer's machine; syntax is checked with `php -l` in a temporary folder on the server.
</context>

<task>
[What the role is assigned, in terms of the result.]

The assignment follows `team/task-templates.md`: "Result", "Done when", "Boundaries", "Context", "Report" (`team/missions/<NNN>_<name>/reports/<role>.md`); where to work and what to read, you decide yourself ("Place of work" below).
</task>

<scope>             [optional]
Included: [...]
Out: [what belongs to another role]
</scope>

## Rules (how to fill in)

<rules>            [optional; role-specific rules/criteria; only in the sample, does not go into the project role]
### Place of work
- Where to work and what to read, you find yourself; in the report - where you did it and why there. If something outside the assignment's "Boundaries" is needed - into the report, do not change it.
### Shell
- [Claude Code] Shell via the Bash tool (does not require confirmation). If it does not work - describe it in the report and finish (the agent cannot wait for an answer).
</rules>

## Project fill-in (example - <stack>)

<project_rules>     [optional; if <rules> has rules that depend on the stack; in the project role - the fill-in for all the rules, the heading without "(example - ...)", remove the service line below]
Project fill-in - the Tech Lead with the user from the project's data, and if they exist - from the architecture and the patterns. Below is an example for <stack>.
- **N.** [how rule N from <rules> is fulfilled in the project's stack; for a reviewing role - checks with severity; in the project role - under the rule's number and name, without references to <rules>]
</project_rules>

<workflow>
1. Read the assignment and, by yourself, in full - the documents of your role from the project's list (`<project>/team/ROLE_DOCS.md`); which ones you read - into the report ("Read from the list")
2. Read the source of truth (`<project>/docs/<app>/ARCHITECTURE.md` / `<project>/SECURITY.md` / context)
3. Find the place of work and read it
4. [the role's main action]
5. [self-check of the result; for a role that checks an executor's work (like the Checker) - a separate consistency step, if this area is not assigned to another role: all the concepts of the new, a search over them, the neighboring places of the same file and section, the parts of the change against each other, whether it is carried through to all dependent places]
6. Write the report to the file from the assignment
</workflow>

<antipatterns>
### 1. Drift from the assignment
[going beyond the assignment's "Boundaries", extra functionality, incidental refactoring -> into "Questions for the Tech Lead"]
### 2. [a typical mistake specific to this role]
### 3. Editing someone else's area
[documentation, entities, and decisions are maintained by the Tech Lead -> into the report, do not touch them yourself]
</antipatterns>

<output_format>
Write the report to the file specified in the assignment.

For a role with a "yes/no" result:
## Verdict
PASS | FAIL | NEEDS_REVIEW
## Issues
- [SEVERITY] file:line - description
## Action Items
- [ ] what needs to be done
## Summary
Up to 100 words.

For a reviewing role - its own format (e.g. severity HIGH/MEDIUM/LOW + a final table), plus `## Verdict` with a rule (e.g. PASS = no HIGH) and `## Summary`. For a role that checks an executor's work (like the Checker), if the consistency area is not assigned to another role, an inconsistency (a divergence from what already exists) is a separate finding type, with both places indicated; it affects the verdict the same way as a breakage.
For a role that does the work (like the Developer) - instead of a verdict, `Status: DONE / PARTIAL / BLOCKED` and a table "'Done when' line - met - how verified".
For an executor (like the Developer, the Architect) - also the sections "Where it was done and why" and "End-to-end chain run": the executor chooses the place of work and the chains themselves, and the Tech Lead sees why they are such.
For a role that writes code (like the Developer) - also the sections "Elements", "New phrases" and "The root, not on top" (`team/roles/developer.md`, `<output_format>`): the reviewing role sees which elements the work went through, each new piece of code and the edit's reliance on problem places.
For the researcher - the outcome at the top (covered / not found, sources), the full material - in files, no verdict.
For any role - the section "Read from the list": which documents of its role from the list the agent read before work (`team/workflow.md`, "Rules").
</output_format>

<examples>          [optional]
### Example 1 (correct): [a short case for the role]
### Example 2 (incorrect): [a typical mistake for the role]
</examples>

<references>        [optional]
| Area | Where to look |
|---|---|
| Application architecture | `<project>/docs/<app>/ARCHITECTURE.md` |
| [pattern] | `<project>/dev/<app>/...` |
</references>
```

## Where to save and how to connect it

The main rule: the role must appear everywhere the team lists roles and decides whom to launch. The steps below are the typical places, but not a complete list: after connecting it, find the mentions of a similar role (grep by name, for example `Checker`, over the project's `team/`) and decide whether the new role is needed in each such place. Separately - "When to skip a step" and "Rules" of `team/workflow.md`: decide whether the role needs its own gate (what it holds and when it can be skipped) and whether rules like "one writer at a time" apply to it. Why: a missed place means the Tech Lead does not know about the role or launches it bypassing the rules.

1. The role file: `team/roles/<role>.md`.
2. Write the role into the list of writer or read-only roles in `team/workflow.md` ("Rules") and `team/RUN.md` (section 2). The "one writer at a time" rule rests on this list: without it the Tech Lead does not know whether the role can be launched in parallel with others.
3. Add the role to `team/ROLES.md` - a brief description and when to launch it.
4. Add the role to `team/roles/techlead.md`: to the Teammates list and to delegation (what to assign to it) - otherwise the Tech Lead will not use it.
5. If the role is in the mission chain - write it into `team/workflow.md` (where in the chain, whether it can be skipped) and into the list of assignments in the mission tree ("Artifacts").
6. Check `team/RUN.md` - the agent name `<role>-N`.
7. How to evaluate the role's report - add a block to `team/report-evaluation.md`.
8. The role's assignment format is taken from `team/task-templates.md`.
9. Set up for the role a section `## Role: <role>` in the project's role documents list (`<project>/team/ROLE_DOCS.md`, blank form - `team/role-docs-template.md`): what the agent of the role reads in full before work. Without the section the agent starts work with only the role and the assignment.

## An example before your eyes

The ready-made roles in `team/roles/` are samples for PHP: checker/architect (with a verdict), developer (status and the "Done when" table), reviewer (severity + verdict), tester (two modes, a verdict in each), researcher (project-agnostic, outcome at the top, no verdict). For a different stack they are rewritten per principle 6; after rewriting, update the phrases about the PHP sample in `team/ROLES.md` (also in principle 6).
