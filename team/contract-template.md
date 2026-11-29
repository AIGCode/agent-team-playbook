# Contract template

The Tech Lead writes the mission contract by the rules below, in the form from the "Form" section. A filled-in example - `team/contract-example.md`. The model of the form is the functional specification (`team/functional-spec-template.md`): "The idea" for the user, tables for AI.

## Rules

1. **The contract says what should come out, not how.** It has no method of work, order of steps, executors or method of verification: the agents know these from their roles and role documents. Every sentence of the half for agents - the goal, the table rows, the condition "For all rows" - passes two checks: (a) the method can be changed - the sentence stays true however the result is built; with another method it becomes false - this is a guide to action, it is not in the contract, even if that is how an agent's report puts it; (b) visible from the result - whether it is met can be understood by looking at the finished result and not knowing how it was made. A negation is allowed only as a property of the result ("the check is not noisy"), but not as a ban for the executor ("do not create…"): a ban on a method is a rule, its place is in the architecture or the canon. *Why:* a signed contract outweighs the agent's knowledge; a method written down by the Tech Lead becomes binding for the one who knows better.
2. **Two parts with different weight for the user.** "The idea" - so that the user understands what we are up to and what it consists of; nothing is demanded or built by it. "What you will get" - a binding list: by it the user demands, by it the Tech Lead delivers the work.
3. **Each "What you will get" item is expanded by its own section in full: a goal, a table under it.** The goal says what this result is for and what the executor strives for; the table - "part of the result → what should come out". The rows are closed, but the goal is not reached - the work is not done; a row conflicts with the goal - the executor reports it rather than closing the row. There is no item without a table and no row that does not lead to an item of the list. *Why:* the user sees what the promised result consists of and can recheck it; the Tech Lead accepts the work row by row, not "overall".
4. **The goal is the state after the work, not the way to it.** The goal says what will become true when the work is done, and who benefits from it and how. It is written through the eyes of the one who uses the result, not the one who builds it.
5. **A row is one part of the result in full.** "What should come out" - the end state and what shows it (a file, an output, behavior). A row is clear without its neighbors.
6. **There are no sources in the contract.** A row is written from what the Tech Lead already knows: from the approved half for the user, the user's decisions and what has already been read. The table has no "Source" column, and there is no need to dig up a source for a row. The Tech Lead does not write technical content of their own: what they do not know is not in the row - the executor will find it out. If a row is taken from an agent's report, only the result comes from it - what will come out and what shows it - in the words of the "What you will get" list; how the report proposes to build it (the numbers and count of code parts, file names, which block, the order) does not go into the row. *Why:* requiring a source for every row forces launching agents only to fill in the contract.
7. **No research is done for the sake of the contract.** There are no questions in the contract; the unresolved matters without which the result cannot be named, the Tech Lead brings to the user as one list. Research comes in two kinds. Needed for the work itself - it is written in the contract as a row, it is the first stage of the work on the item. Without it it is unclear what to do at all - this is separate work before the contract, and it is launched at the user's word. An agent launched only to complete the contract is an error.
8. **Order - only as a requirement of the result.** If the result depends on the order, this is one sentence in the row: what must come earlier and what depends on it.
9. **A constraint - only a boundary of the user or a link to a rule.** A ban that is in neither the user's decision, nor the architecture, nor the canon is not in the contract.
10. **A task for an agent is cut from the sections.** The task's "Result" (`team/task-templates.md`) - the goal of the section, "Done when" - the rows of its table; the task's "Context" - the contract's "Context" section. The agent does not work by "The idea".
11. **Acceptance - every row and the goal.** The Tech Lead checks every row against the artifact, a sample does not count, and looks at whether the goal of the section is reached; the work is delivered to the user by the "What you will get" list.
12. **The parts fold.** The half for the user is open, each section of the half for agents and "Context" - a folded block: the user opens what they want to check.
13. **The halves are written in turn.** First the half "FOR THE USER" is written, then a stop and approval by the user, and only after it the half "FOR AGENTS AND ACCEPTANCE". Until the approval there is no half for agents in the contract at all. *Why:* the sections for agents expand the "What you will get" list item by item; written before the approval, they diverge from what the user corrected, and they have to be rewritten.

## Form

~~~~
# DRAFT - Contract: <name>

> <Provisional basis, if any: what to treat as a hypothesis.>

---

# FOR THE USER

<details open>
<summary><b>The idea and what you will get</b></summary>

## The idea

<What we are up to and why - the way you would tell a friend. In human words, without file names and rule numbers.>

<What it consists of - as a tree or a diagram ↓: each result broken down into parts.>

## What you will get

1. <what will exist after the mission - not an action>
2. <...>

**What you do** - <each user action and the document they follow to do it>.

**Server** - <what goes to the server and when / "we do not touch it">.

**What is not here:** <the boundaries of the mission>.

</details>

---

# FOR AGENTS AND ACCEPTANCE

Tables are for AI: the work does exactly what is in their rows. Nothing is built or accepted by "The idea".

<details>
<summary><b>1. <item 1 of the "What you will get" list, word for word></b></summary>

**Goal.** <What will become true when the item is done, and who benefits from it and how - per rule 4. Several sentences.>

For all rows: <what is true for every row of the table>.

| Part of the result | What should come out |
|---|---|
| <part> | <the end state and what shows it> |

</details>

<details>
<summary><b>2. <item 2></b></summary>

...

</details>

<details>
<summary><b>Context</b></summary>

- <The user's decisions with a date.>
- <Facts the agent cannot find on its own: versions, environment, the state the work starts from.>

</details>

---

```yaml
status: draft
approved_by: none
approved_at: none
closed_at: none
```
~~~~

Statuses: `draft` - a draft, work not started; `approved` - the contract is approved, work in progress: the half for agents is written, and the user let the work start (in the contract menu - "Start work" or "Start as is", `team/hooks/task-review.md`); `closed` - the result is accepted, the mission is closed (set by the Tech Lead at the closure step, `team/workflow.md`).
