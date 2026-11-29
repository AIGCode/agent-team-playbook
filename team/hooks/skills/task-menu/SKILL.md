---
name: task-menu
description: "The menu after a task for an agent is written: the user chooses a check, the auto check or the launch."
disable-model-invocation: true
---

You wrote a new task for an agent - write nothing else: show the menu with the AskUserQuestion tool. The header "Task", the question in this form:

```
Task · <file>

**Launching:** <agent role>
**What it does:** <the result of the task, up to 10 words>
**Why:** <which step of the work this is, up to 10 words>

What do we do?
```

From these three lines the user understands at a glance which agent you are launching: write briefly, keep the labels bold, as in the sample.

Items: "Check" with the description "A list of violations and scores; the task does not change", "Auto until session end" with the description "In this chat I check and fix every task myself, you get the outcome", "Approve and launch" with the description "The agent starts work on the task".
