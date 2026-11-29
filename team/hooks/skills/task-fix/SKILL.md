---
name: task-fix
description: "A fix of a task for an agent by the check list and a report in the menu."
disable-model-invocation: true
---

Fix in the task <file> all violations from the list of check N, it is in the menu question above. Fix in place with targeted edits, write no files. Keep the user's words in quotes, facts and constraints: only the method and the author's opinion go. Bring no new instructions of the same kind. After the fix, check the whole task again by the same measures, not only the changed lines. Show the "Fix" menu: how many fixed, what remains, what was removed from the task, the scores.

Write nothing outside the menu. The menu - AskUserQuestion, the header "Fix", the question in this form:

```
Fix · <file>: fixed <how many> of <how many were in the list>, <outcome>

**Agent:** <agent role> - <what it does, up to 10 words>

Result      <stars>
Method      <stars>
Opinion     <stars>
Criteria    <stars>

Removed from the task:
  1. "<quote>"
  2. <etc.: everything that left the task during the fix, on its own line>

What do we do?
```

The "Agent" line - the same as in the check menu. Scores - on the same scale, by the violations in the task after the fix; stars - the ⭐ sign, as many as the score. Write the outcome by what the check found after the fix: "no new violations", "<how many> left" or "<how many> new violations".

Everything is fixed and nothing new - menu items: "Approve and launch" - "The agent starts work on the task"; "Check again" - "A new check of the whole task".

Something remains or something new appeared - after the scores "📌 Remaining:" with the same blocks by checks as in the check's "Reason", each violation as a numbered line with a quote; then "Removed from the task". Menu items: "Fix" - "The Tech Lead fixes the task by this list"; "Check again" - "A new check of the whole task"; "Launch as is" - "The agent starts work on the task without fixes".
