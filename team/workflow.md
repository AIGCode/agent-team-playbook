# Workflow: Mission

## Chain

```text
User → Tech Lead: request
  ↓
Tech Lead: interview
  ↓ (if the project needs an architecture (there is an application or a system of several components), and it is missing or outdated)
Tech Lead: a separate architectural mission with its own contract (the result - ARCHITECTURE.md) → task for the Architect (and the list of chains, if the Tech Lead decided it is needed - `team/roles/techlead.md`, "End-to-end chain run") → Checker per the architecture canon → the user reads and accepts the document → mission closure. The first mission of a new application is an architectural mission. Then the chain continues with the contract of the original task
  ↓
Tech Lead: the "FOR THE USER" contract half (team/contract-template.md)
  ↓
Tech Lead → User: approves the "FOR THE USER" half
  ↓
Tech Lead: the "FOR AGENTS AND ACCEPTANCE" half → the user's choice → the contract is `approved`, the work begins
  ↓
Tech Lead: task for an agent (team/task-templates.md) → the user's choice → agent launch from the task file. The same before every agent launch below; the user's choice - `team/roles/techlead.md`
  ↓
Tech Lead → Developer: coding task (for an application with a linter - a linter run before the report, FAIL = 0)
  ↓ (if the linter left warnings on the step's files)
Tech Lead → Beard Hunter: a verdict on each warning - "not a beard" (the "reviewed" mark at the place), "beard" or "undecided"
  ↓ (if "beard")
Tech Lead → Developer: repair → Beard Hunter: again only on the repair diff
  ↓
Tech Lead → Checker: regression and consistency check (for an application with a linter - its own run; a mark without the Hunter's verdict - a finding)
  ↓ (if regressions or inconsistencies)
Tech Lead → Developer: fix → Checker: re-check
  ↓ (loop until there are no regressions and inconsistencies)
Tech Lead: the step's commit - after the warnings are reviewed ("Rules")
  ↓
Tech Lead → Reviewer: scope review (for large changes)
  ↓ (if issues)
Tech Lead → Developer: fix
  ↓ (if the mission changes files on the server)
Tech Lead → Tester: test preparation (before deploy, [Claude Code] no Bash)
  ↓
Tech Lead → Developer: step-by-step deployment instruction (template team/deploy-template.md)
  ↓
Tech Lead → User: result + deployment instruction (what to verify and deploy by hand)
  ↓ (after the user has deployed)
Tech Lead → Tester: test run on production (automated + instructions for the manual ones, B/C)
  ↓
Tech Lead → User: test results + manual steps (B/C)
  ↓
Tech Lead: accepts the work → hands it over to the user (team/contract-template.md, rule 11)
  ↓ (the user has accepted the result)
Tech Lead: mission closure - in the contract `status: closed`, `closed_at`; the project's plan and decisions updated (`PLAN.md`, `DECISIONS.md`); a commit proposed to the user (commit and push - after the user agrees)
```

Closure is a separate step, because without it the next session cannot tell a finished mission from one in progress: the contract stays in `approved` (approved, work in progress), and the plan shows the old state.

## Rules

- One writer (Developer, Architect) at a time; the Beard Hunter writes only "reviewed" marks into the code and works in its own step - after the Developer, before the Checker. Read-only roles (Checker, Reviewer, Tester, Researcher) run in parallel if their scopes do not overlap. Exception - the Tester on production (RUN): its requests reach the live site, so during that time it works alone
- The Tech Lead does not go back to the user for routine decisions. Return to the user on: a blocker, going beyond the contract scope, a user's choice. What the Tech Lead decided themselves, the user sees in the "My initiative" block at the end of every final answer (`team/roles/techlead.md`; hook - `team/hooks/initiative.md`)
- A user's choice on how the application is built (the answer does not follow unambiguously from the architecture and from what was verified) - as a question per `team/question-template.md`: five parts (the gist as for a friend → terms → data chain → options → question), a retelling of the question by a fresh agent - only at the user's request; the answer - into the "Answers from the user" section, into the architecture - only after the Architect's proposal and the user's approval
- Agents do not edit team/ files (roles, workflow, templates). The Tech Lead edits them only when the user explicitly asks for it because the document does not fit the project's tasks
- The Tech Lead keeps track of when it is time to commit and proactively tells the user: before launching the Developer (a clean state), after the Developer's work (for an application with a linter - after the warnings on the step's files are reviewed, the item about the linter below: after a commit the run over the changed files is empty), after a closed part of the contract. Commit and push - only after the user agrees
- A mission is a container of work; the contract inside it is drafted when a result is being made from it (plain research - no contract). Plans are flexible: a large plan - many missions, a small one - a single mission; the size is set by the Tech Lead
- An agent is launched only from a task file and by the user's choice; the work under the contract begins by their choice after the half for agents (`team/roles/techlead.md`; [Claude Code] hook - `team/hooks/task-review.md`)
- An agent of any role reads in full by itself before work the documents of its role - from the role documents list, which is set up in every project (`<project>/team/ROLE_DOCS.md`, blank form - `team/role-docs-template.md`): this way it starts work with the rules of its role, not with what it remembered. These documents are not in the task; which ones it read - in the report ("Read from the list"). The list is kept by the Tech Lead, who without a hook checks the reading by the report (`team/roles/techlead.md`; [Claude Code] hooks - `team/hooks/role-docs-read.md`, `team/hooks/role-docs-list.md`)
- The role documents from the project's list (for example, the code writing rules, the architecture canon) take precedence over the task. If the task requires breaking them - the agent does not carry out that part and reports to the Tech Lead with the "BASIS VIOLATION" label: what is being broken and which item of the document; the Tech Lead passes the message on to the user verbatim. Why: the role documents are approved by the user, and an error in the task would otherwise break them silently - the Checker checks the work against the same task. [Claude Code] The reading hook names this rule to the agent (`team/hooks/role-docs-read.md`)
- If the project has an onboarding (`ONBOARDING.md`, template `team/onboarding-template.md`), it is the only startup procedure for a new Tech Lead chat. When the context is running out - not compact, but closing the session and a fresh chat per the onboarding; the mission continues from the same place because its state is on disk (mission state file, contract, tasks, reports), while the previous chat's agents are not available in the new one
- The mission state file (`team/state-template.md`) is a new chat's entry into the mission: what is needed to take the next step, and a closed reading list; there is no history in it, it is in the session log, and the log is not read on entry. The Tech Lead closes the session themselves per the procedure from the same document ("Closing the session"), the user does not enter commands. Mistakes and lessons of previous chats are not recorded anywhere: a new chat gets the goal and the rules. Why: a recorded mistake is not avoided by the next chat but inherited. [Claude Code] The state file hooks - `team/hooks/session-state.md`
- The project's patterns (`PATTERNS.md`, if it exists) - the canon of "how", the project's code writing rules (`<project>/CODE_RULES.md`, if it exists; blank form - `team/code-rules-template.md`) - what parts the code is assembled from and what is not allowed in them: the Developer checks against them before coding, the Checker verifies conformance
- The code is built by the rows of the functional specification's tables (`team/functional-spec-template.md`), not by its "The idea"; functionality is written by the Architect in the specification, not in the architecture. Nothing is built on top of a problem (`team/architecture-canon.md`, "The root, not on top"). The Checker checks the code against the specification's rows (`team/roles/checker.md`, step 5g); the Checker and the Reviewer check in any work whether the edit is built on top of a problem (the Checker's step 5h, the Reviewer's step 3b)
- The project's linter (if set up; `team/tools/linter.md`) checks the code against the project's rules by machine: the Developer runs it before the report, the Checker - themselves; FAIL - the work is not accepted. The warnings on the step's files are reviewed by the Beard Hunter (`team/roles/beard-hunter.md`) - after the Developer, before the Checker and before the step's commit: on each one a verdict - "not a beard" with the "reviewed" mark at the place, "beard" with proof, or "undecided". "Beard" - the Tech Lead returns the work to the Developer for repair, the Hunter looks again only at the repair diff: the Tech Lead does not order a full re-check of the same code. "Undecided" and a warning that the mark does not silence stay visible: what to do with them is decided by the Tech Lead. Only the Hunter sets the mark: a new mark in the step's diff without its verdict in the report - `[HIGH]` from the Checker. No warnings on the step's files - the Hunter's step is skipped. The step's commit - after the review. The run is in the Developer's and the Checker's roles, it is not written into the task. Specifications are checked by the specification linter (`team/tools/spec-linter.md`): it is run by a command after a specification edit. The code map (`team/tools/code-map.md`) is an inventory of the application from the headers of the code files: the roles that write and check code read it first
- Agents do not edit the linter, the code map tool and their data, and do not bypass the check: editing is opened by the user with a day key, the list of accepted findings is kept only by the Tech Lead after the user agrees. This is held by the lock, the linter run after every code edit and the run before a commit - code with a FAIL does not get into a commit (`team/tools/linter-guard.md`); the Tech Lead proposes them to the user, like hooks, and installs them after the user agrees, without them the rule is held by the roles and the comparison by git. Why: a check that the executor can weaken stops checking
- The architecture canon `team/architecture-canon.md` is mandatory for any architecture edit; the roles that write, edit and check the architecture lead to it: the Architect writes per it, the Checker checks against all its sections (including - no new repeats and no tangled places, `team/roles/checker.md`, step 5d); a deviation = `[HIGH]`, the edit is not accepted
- End-to-end chain run: whether it is needed and which chains from the application's list - decided by the executor, who runs through them after the work (`team/roles/techlead.md`, "End-to-end chain run"), the Checker checks their choice and runs through the same ones independently, and if the run was skipped when it was needed, or the choice is incomplete - the missing ones too (`team/roles/checker.md`, step 5f), the Reviewer / final check - all chains (mandatory; who does it is decided by the Tech Lead based on the project's complexity); in a simple application without a list of chains there is no run
- A user-AI interaction document longer than 200 lines is split into parts by meaning, not by line count. The main file is a short table of contents: which part is about what and when to read it; the AI reads only the part it needs. Interaction documents are the ones the user and the AI work on together and that the AI rereads as the work goes on: `DEPLOY.md`, `ARCHITECTURE.md`, `PATTERNS.md`, `ONBOARDING.md`; the rule also applies to new documents of this kind, even if they are not in this list. Roles and skills are not interaction documents - roles have their own limit in `new-role`. Why: otherwise the whole document goes into the context anew on every access

## Artifacts

Missions are numbered sequentially. A number + a short description: `team/missions/<NNN>_<name>/`. This is the only tree of the mission folder in the framework - the other documents refer here. The number is the next in order (to see the last one: `ls team/missions/`).

```text
team/missions/
  001_short-name/
    contract.md              Mission contract (team/contract-template.md)
    STATE.md                 Mission state file (team/state-template.md), if it is set up
    DEPLOY.md                Deploy instructions for the user (if the mission is deployed)
    agents.md                IDs of launched agents and launch errors (if the launch document says to record them)
    research/                Research within the mission (if any)
    tasks/
      <role>.md              Task for a role: developer.md, beard-hunter.md, checker.md, reviewer.md, tester.md, architect.md, researcher.md
    reports/
      developer.md           Developer's report
      beard-hunter.md        Beard Hunter's report
      checker.md             Checker's report
      reviewer.md            Reviewer's report
      architect.md           Architect's report (also when the result is ARCHITECTURE.md itself or its extensions ARCH_*.md)
      researcher.md          Researcher's report
      tester-plan.md         Test plan (Tester PLAN)
      tester-run.md          Test results (Tester RUN)
      questions.md           Questions to the user per team/question-template.md (if any)
      retell.md              Retellings of the questions by a fresh agent (retelling check)
  002_short-name/
    ...
```

## When to skip a step

| Step | Can be skipped if |
|---|---|
| Contract | The task is trivial (1-2 files, no risks) |
| Checker | The changes are isolated (a new file, no consumers) and do not introduce their own variant of something the project already has (a second helper, a different name for the same concept): otherwise the consistency check is lost. Except work where an end-to-end chain run is needed (the executor's report, "End-to-end chain run"), and a step whose diff has new "reviewed" marks |
| Beard Hunter | The application has no linter or there are no warnings on the step's files: a repeat in the new code is then checked by the Checker by the copy measure (`team/roles/checker.md`, step 5a) |
| Reviewer | A small edit already covered by the Checker |
| Tester | No deploy, preparation only |
| DEPLOY.md | The changes do not go to the server (local analysis only / a one-off CLI artifact not copied to production) |
