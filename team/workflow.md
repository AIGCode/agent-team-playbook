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
Tech Lead → Developer: coding task
  ↓
Tech Lead → Checker: regression and consistency check
  ↓ (if regressions or inconsistencies)
Tech Lead → Developer: fix → Checker: re-check
  ↓ (loop until there are no regressions and inconsistencies)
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

- One writer (Developer, Architect) at a time. Read-only roles (Checker, Reviewer, Tester, Researcher) run in parallel if their scopes do not overlap. Exception - the Tester on production (RUN): its requests reach the live site, so during that time it works alone
- The Tech Lead does not go back to the user for routine decisions. Return to the user on: a blocker, going beyond the contract scope, a user's choice. What the Tech Lead decided themselves, the user sees in the "My initiative" block at the end of every final answer (`team/roles/techlead.md`; hook - `team/hooks/initiative.md`)
- A user's choice on how the application is built (the answer does not follow unambiguously from the architecture and from what was verified) - as a question per `team/question-template.md`: five parts (the gist as for a friend → terms → data chain → options → question), before sending - a retelling by a fresh agent; the answer - into the "Answers from the user" section, into the architecture - only after the Architect's proposal and the user's approval
- Agents do not edit team/ files (roles, workflow, templates). The Tech Lead edits them only when the user explicitly asks for it because the document does not fit the project's tasks
- The Tech Lead keeps track of when it is time to commit and proactively tells the user: before launching the Developer (a clean state), after the Developer's work, after a closed part of the contract. Commit and push - only after the user agrees
- A mission is a container of work; the contract inside it is drafted when a result is being made from it (plain research - no contract). Plans are flexible: a large plan - many missions, a small one - a single mission; the size is set by the Tech Lead
- An agent is launched only from a task file and by the user's choice; the work under the contract begins by their choice after the half for agents (`team/roles/techlead.md`; [Claude Code] hook - `team/hooks/task-review.md`)
- An agent of any role reads in full by itself before work the documents of its role - from the role documents list, which is set up in every project (`<project>/team/ROLE_DOCS.md`, blank form - `team/role-docs-template.md`): this way it starts work with the rules of its role, not with what it remembered. These documents are not in the task; which ones it read - in the report ("Read from the list"). The list is kept by the Tech Lead, who without a hook checks the reading by the report (`team/roles/techlead.md`; [Claude Code] hooks - `team/hooks/role-docs-read.md`, `team/hooks/role-docs-list.md`)
- If the project has an onboarding (`ONBOARDING.md`, template `team/onboarding-template.md`), it is the only startup procedure for a new Tech Lead chat. When the context is running out - not compact, but a handoff to the session log and a fresh chat per the onboarding; the mission continues from the same place because its state is on disk (contract, tasks, reports), while the previous chat's agents are not available in the new one
- The project's patterns (`PATTERNS.md`, if it exists) - the canon of "how", the project's code writing rules (`<project>/CODE_RULES.md`, if it exists; blank form - `team/code-rules-template.md`) - what parts the code is assembled from and what is not allowed in them: the Developer checks against them before coding, the Checker verifies conformance
- The code is built by the rows of the functional specification's tables (`team/functional-spec-template.md`), not by its "The idea"; functionality is written by the Architect in the specification, not in the architecture. Nothing is built on top of a problem (`team/architecture-canon.md`, "The root, not on top"). The Checker checks the code against the specification's rows (`team/roles/checker.md`, step 5g); the Checker and the Reviewer check in any work whether the edit is built on top of a problem (the Checker's step 5h, the Reviewer's step 3b)
- The architecture canon `team/architecture-canon.md` is mandatory for any architecture edit; the roles that write, edit and check the architecture lead to it: the Architect writes per it, the Checker checks against all its sections (including - no new repeats and no tangled places, `team/roles/checker.md`, step 5d); a deviation = `[HIGH]`, the edit is not accepted
- End-to-end chain run: whether it is needed and which chains from the application's list - decided by the executor, who runs through them after the work (`team/roles/techlead.md`, "End-to-end chain run"), the Checker checks their choice and runs through the same ones independently, and if the run was skipped when it was needed, or the choice is incomplete - the missing ones too (`team/roles/checker.md`, step 5f), the Reviewer / final check - all chains (mandatory; who does it is decided by the Tech Lead based on the project's complexity); in a simple application without a list of chains there is no run
- A user-AI interaction document longer than 200 lines is split into parts by meaning, not by line count. The main file is a short table of contents: which part is about what and when to read it; the AI reads only the part it needs. Interaction documents are the ones the user and the AI work on together and that the AI rereads as the work goes on: `DEPLOY.md`, `ARCHITECTURE.md`, `PATTERNS.md`, `ONBOARDING.md`; the rule also applies to new documents of this kind, even if they are not in this list. Roles and skills are not interaction documents - roles have their own limit in `new-role`. Why: otherwise the whole document goes into the context anew on every access

## Artifacts

Missions are numbered sequentially. A number + a short description: `team/missions/<NNN>_<name>/`. This is the only tree of the mission folder in the framework - the other documents refer here. The number is the next in order (to see the last one: `ls team/missions/`).

```text
team/missions/
  001_short-name/
    contract.md              Mission contract (team/contract-template.md)
    DEPLOY.md                Deploy instructions for the user (if the mission is deployed)
    agents.md                IDs of launched agents and launch errors (if the launch document says to record them)
    research/                Research within the mission (if any)
    tasks/
      <role>.md              Task for a role: developer.md, checker.md, reviewer.md, tester.md, architect.md, researcher.md
    reports/
      developer.md           Developer's report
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
| Checker | The changes are isolated (a new file, no consumers) and do not introduce their own variant of something the project already has (a second helper, a different name for the same concept): otherwise the consistency check is lost. Except work where an end-to-end chain run is needed (the executor's report, "End-to-end chain run") |
| Reviewer | A small edit already covered by the Checker |
| Tester | No deploy, preparation only |
| DEPLOY.md | The changes do not go to the server (local analysis only / a one-off CLI artifact not copied to production) |
