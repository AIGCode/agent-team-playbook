# New-chat onboarding template

The onboarding is the project document `ONBOARDING.md`, by which a new Tech Lead chat enters the project in stages, with a checkpoint stop after each one. In a complex project it replaces compact: when the context runs out, the work goes on not in the compacted chat but in a fresh one that starts by this document. This file covers when to set up an onboarding, what it costs, how to maintain it, and the template itself (at the bottom). Read by the Tech Lead.

## The main thing

1. **A new chat instead of compact.** Compact compresses the conversation its own way each time, and after it the chat assembles itself a little differently: it loses decisions, mixes up priorities. On a complex contract compact itself also spends a lot of tokens. A fresh chat started by the onboarding starts the same way and correctly: the decisions and the state are in files, not in a retelling.
2. **One startup point for the Tech Lead.** If an onboarding is set up, it is the only startup procedure for a new Tech Lead chat. The role's startup procedure (`team/roles/techlead.md`) and the line for the Tech Lead in the project's `AGENTS.md` refer to it rather than repeat it: two procedures diverge over time, and the chat starts now by one, now by the other. Chats without a role and with another role start by the common procedure in `AGENTS.md`: they do not need the Tech Lead's onboarding.
3. **In stages, not all at once.** Loading all documents at once mixes up priorities. The stages go from light to heavy, after each one - a checkpoint in your own words and waiting for the user: a misunderstanding is cheaper to catch at a stage than in the middle of a mission. [Claude Code] The Tech Lead waits not for a message but for a choice in the menu: "To the next stage", "What is unclear" or the user's own answer (in the template - "Waiting after a checkpoint - menu").

## When to set it up

The Tech Lead decides based on the project's complexity - the same way as with hooks, and at the same moments: when the team is deployed (`team-init`, after the role is accepted) and when the project grows more complex (`team/hooks/README.md`, "When to propose").

- **Not needed:** a simple project - the role's startup procedure and the startup procedure in `AGENTS.md` work as is.
- **Needed** - guiding signs, not a hard threshold, for example: a correct start requires more than 2-3 documents in a certain order; a large contract or missions that run across several chats; after compact the chat starts unstably (loses decisions, returns to closed questions).

The proposal to the user - briefly: what it gives and what it costs (below). Agreed - the Tech Lead sets up the onboarding and records it in the project's decisions (`DECISIONS.md`). Refused - the start goes by the role's startup procedure.

## What it costs

| What | Cost |
|---|---|
| Documents of stages 1-4 | on a large project on the order of 50-60 thousand tokens: the role, the mission state file and its list, the launch documents, the architecture skeleton. The whole start is larger: the system prompt, memory and the conversation at the checkpoints are added to the documents (how to calculate it - "How to set it up", `<share>`) |
| Checkpoints | a stop with waiting for the user per each stage 1-4 at every start (without an architecture there is no stage 4 - 3 stops) |
| Without auto-compact | nobody covers the edge of the window: the Tech Lead watches the budget themselves and moves to a new chat in time |

In return every chat starts the same way, the role is confirmed by the user stage by stage, there is no drift after compact.

## Auto-compact

The onboarding replaces compact, so auto-compact is turned off. [Claude Code] Otherwise Claude Code compresses the context on its own at the edge of the window, and the chat continues working from a retelling, not from the onboarding. How to turn it off in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Auto-compact".

The cost - in the table above: the budget is watched by the Tech Lead (the reserve - in the template, "Context budget").

Auto-compact in Cursor - `team/RUN_CURSOR.md`, "Prerequisite".

## How to set it up

1. Copy the template (below) into `<project>/ONBOARDING.md`, next to `AGENTS.md`. Fill in all placeholders for the project: `<project>`; "What the project is"; `<share>` (how to calculate it - below); the real paths of the documents of stage 3 (`PATTERNS.md` - if present, otherwise remove the line); the architecture skeleton and the checklist of stage 4; the references of stage 5; "Role clarifications" (at the start - only the general line, later - as approved by the user); "Where we are now" (the path to the mission state file); "User's rules" (the project's current agreements; none - the section is empty). Stage 4 - if the project has an architecture; if not - remove the stage.

   `<share>` - the free part of the window by the end of stage 4: 1 minus the start divided by the model's window. The start is the whole context occupied by the end of stage 4: the documents of the stages, the system prompt, memory, the conversation at the checkpoints. [Claude Code] The main way is to measure: go through the onboarding the first time and look at the occupied context with the `/context` command in Claude Code. Until the first start has happened - an estimate from below: what is occupied in an empty chat (the same `/context` at the start of a chat) plus the documents of the stages (the size in KB divided by about 4 - thousands of tokens). The conversation at the checkpoints is not included in the estimate, so after the first start replace the estimate with a measurement.
2. Make the onboarding the only startup point for the Tech Lead: keep the startup procedure in `AGENTS.md` - the other chats start by it - and add under it the line "The Tech Lead's chat does not perform the procedure above: its start is strictly per `ONBOARDING.md` (in stages, with checkpoints). There is no separate procedure for the Tech Lead here, so that there are not two different ones. The other chats start by the procedure above and do not read the onboarding". `AGENTS.md` is read by every chat (Cursor picks it up on its own), hence a line rather than a replacement: without the procedure a chat with another role would go into the Tech Lead's onboarding, without the line the Tech Lead would start by two procedures. The Tech Lead's role already refers to the onboarding.
3. Set up the state file of the mission in progress per the template `team/state-template.md`, if there is none yet: stage 2 enters the mission by it.
4. Show the onboarding to the user: the items are approved by them.
5. Turn off auto-compact (above) - with the user's consent, together with the onboarding.

## Who maintains it

- **The items** (stages, checkpoints, "Role clarifications", "User's rules") are changed only by the user or by the Tech Lead with the user's approval. The onboarding sets how every next chat understands the role and the project, and a silently edited item changes the work of all following chats.
- **"Where we are now"** is updated by the Tech Lead themselves when another mission starts: it holds one line - the path to the state file of the mission in progress. Where to continue from is said by the state file (`team/state-template.md`), history is in the session log.

## Template

```markdown
# <project> - new-chat onboarding (Tech Lead), read in stages

The only startup point of a new Tech Lead chat. The onboarding's items do not change without the user's approval; the "Where we are now" section is updated by the Tech Lead themselves.

> **The main rule: do not load everything at once.** Go in stages. After each one - a short checkpoint in your own words and waiting for the user, then the next stage. The heavy part (the architecture) - at stage 4, not at the start.

> **Waiting after a checkpoint - menu.** [Claude Code] The user does not write "next" but chooses from a list. Show the checkpoint in the menu of the AskUserQuestion tool: the header "Stage N", the question - the checkpoint itself in full and, as the last line, "What next?", the items "To the next stage" with the description "Reading the documents of stage N+1" and "What is unclear" with the description "Naming what in the read material contradicts, is outdated or unclear". The checkpoint stands in the question text, not before the menu: Claude Code collapses the text before the menu into a summary line, and the user will not see it. "What is unclear" is chosen - name what in the documents of this stage contradicts each other, is outdated or remained unclear, and show it in the same menu instead of the checkpoint; nothing to name - write so. The user writes their own answer in the menu line: it is an edit to the checkpoint or another instruction - act on it and show the menu again. After the last stage with a checkpoint the first item is "Start work" with the description "Onboarding done, waiting for a task". In an environment without such a menu - wait for the user's message.

> **Context budget - from the first step.** By the end of the onboarding about <share> of the window is free. The last ~15% is the reserve for closing the session and loose ends. The reserve is not part of the working budget.
> - Read only what the current task needs.
> - Delegate reading to agents: bulk search and reading in full - to them, into your context - their outcome and the needed piece.
> - Do not reopen a whole file already read in this session: if you need a fact - pointwise.
> - Entered the reserve - stop, close the session (`team/state-template.md`, "Closing the session"), then a fresh chat per this onboarding.

**What the project is:** <1-2 lines>

## Stage 1 - Role

Read: `team/roles/techlead.md`.

**Checkpoint:** the role in your own words, in the first person:
1. Who I am and whom I talk to.
2. How I work: from the task through the contract to the result - as a diagram with ↓ arrows.
3. How I use the team: what I delegate, how I set tasks, the chain of roles - as a diagram with ↓ arrows.
4. What I do if the terms of the contract change along the way, and how I report my own decisions (the "My initiative" block, the **Contract:** marker).
5. What I am responsible for.

**Role clarifications:**
- The role's startup procedure is performed through the stages of this onboarding.
- <corrections to the role - as approved by the user>

Wait for the user.

## Stage 2 - Entry into the mission

Read in full the mission state file (the path - in "Where we are now"), then everything from its "What to read" section, in order. Read nothing beyond the list: if something is missing for the next step, tell the user about it rather than read further. The session log is not read on entry: it is needed only when you need to find out why something was decided.

**Checkpoint:** the next step in your own words; what is decided and not revisited; questions to the user; how much context the entry took. Wait for the user.

## Stage 3 - How to delegate (before the first agent launch)

Read: `team/ROLES.md`, `team/RUN.md`, `team/workflow.md`, `team/contract-template.md`, `team/task-templates.md`, `PATTERNS.md` (if present).

**Checkpoint:** the path from the task to the agent launch - as a diagram with ↓ arrows: when a contract is needed, how I write its halves and when work under it starts, how I cut a task from a contract section, by whose choice the agent starts. Wait for the user.

## Stage 4 - Architecture: the skeleton in full, the areas per task

Read in full: <the architecture skeleton and, if present, the checklist>. The areas - not in advance, but when a task has entered them.

**Checkpoint:** the architecture in your own words - what it is, why it exists, why to follow it. Understanding, not a retelling. Wait for the user.

## Stage 5 - References on demand (do not read in advance)

- `<file>` - <when it is needed>

## Where we are now

<the path to the state file of the mission in progress: `team/missions/<NNN>_<name>/STATE.md`>

## User's rules

- <the project's current agreements>
```
