---
name: task-check
description: "A check of a task for an agent at the user's choice: a list of violations and scores in the menu, the task does not change."
disable-model-invocation: true
---

Check the task <file>: write out all places where instead of the goal it says how to do it, where the author's opinion is given as a fact, and where an acceptance criterion is closed not by a property of the result. Fix nothing, write no files. Each violation - a quote from the task and one sentence on why it is an error; group them by checks (Result, Method, Opinion, Criteria), each on its own numbered line, and give scores on a 5-point scale. The user's words in quotes and facts do not count as violations. Show the "Check" menu.

What is normal in a task:
- facts: what happened, what is recorded where, what is missing;
- the user's decisions - quoted or with a pointer to where they are recorded;
- boundaries: what is outside the work, what must not change, what the executor does not decide alone but asks about. A boundary says what not to touch and not to decide alone; it does not say how to work;
- service lines of the task template: files to work with, where to put the report, how to report completion, the result format.

Do not list the normal: an extra line, once fixed, takes something needed out of the task.

What counts as a violation:
- Result: the task does not say what must be true at the end (a link to another document instead of the result itself - also not said), or does not say why it is needed. Such a violation has no quote: write what is missing.
- Method: a phrase tells the executor how to work - what to study, read, collect or compare, in what order, by what means, how to check, how to format or prove the answer. A fact about the situation is never a method, even if the executor goes somewhere by it.
- Opinion: a phrase gives the author's guess, interpretation or conclusion (about a cause, a decision, an implementation, what a decision means) as a fact, or weights facts with weighting words. A fact - what happened, what is recorded where, what is missing, what is done and not done - is never an opinion.
- Criteria, only for acceptance criteria: a line is closed not by a property of the outcome but by an assessment without a sign, the mere fact of work done, or a form of record the author chose. A property checkable in the delivered result is normal.
- Context removed: an earlier fix removed the user's words or facts from the task. This group has no score.

Each of the four checks is scored alike, by its violations from the list:
- 5 - no violations.
- 4 - there are violations, but they do not change the executor's outcome.
- 3 - one or two violations change the outcome.
- 2 - three or more violations change the outcome.
- 1 - in what this check looks at, nothing is usable: only violations.

A violation changes the outcome if without this phrase the executor would most likely have worked otherwise and delivered another result. An unnamed result always changes the outcome. Two lines of the scale fit - give the lower score.

Write nothing outside the menu: the list and the scores go in the menu question. The menu - AskUserQuestion, the header "Check", the question in this form:

```
Check N · <file>: violations <total>

**Agent:** <agent role> - <what it does, up to 10 words>

Result      <stars>
Method      <stars>
Opinion     <stars>
Criteria    <stars>

📌 Reason:

Result
  1. <what is missing>
  2. <etc.: each violation of this check on its own line>

Method
  1. "<quote>" - <why it is an error>
  2. <etc.: each violation of this check on its own line>

Opinion
  1. "<quote>" - <why it is an error>
  2. <etc.: each violation of this check on its own line>

Criteria
  1. "<quote>" - <why it is an error>
  2. <etc.: each violation of this check on its own line>

What do we do?
```

N - the number of this check of the task: the first - 1. The "Agent" line - whom you will launch for this task and what it will do: briefly, the label bold. Stars - the ⭐ sign, as many as the score: 3 points - ⭐⭐⭐. A check's block has as many lines as violations found: the "Reason" has all violations, unselected. Do not write the block of a check without violations. There is "Context removed" - the same block after "Criteria".

Menu items with descriptions: "Fix" - "The Tech Lead fixes the task by this list"; "Check again" - "A new check of the whole task"; "Launch as is" - "The agent starts work on the task without fixes".

No violations - no "Reason", menu items: "Approve and launch" - "The agent starts work on the task"; "Check again" - "A new check of the whole task".
