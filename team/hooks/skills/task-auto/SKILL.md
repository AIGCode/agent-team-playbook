---
name: task-auto
description: "The auto check of a task for an agent: check and fix without stops, the user gets the final menu."
disable-model-invocation: true
---

The user has switched on the auto check for this chat: you check and fix the task yourself and show the user only the outcome. Do not show the "Task", "Check" and "Fix" menus: instead, one final "Auto check" menu.

A round is a fix by the list of violations and a new check of the whole task. Start by checking the task <file>. How to check and fix - in the "Check" and "Fix" texts below; their menu parts are not for the auto check. Write out the list of violations of each check in full, with quotes: you fix by the list, not from memory.

Stop and show the final menu as soon as one of four things happens:
1. Clean: the check found no violation that changes the executor's outcome.
2. Ceiling: three rounds are done.
3. No progress: after a round, the violations that change the outcome are not fewer, or are the very same.
4. User needed: a violation cannot be fixed without their decision or without removing their words or facts.

Write nothing to the user outside the menu. The final menu - AskUserQuestion, the header "Auto check", the question in this form:

```
Auto check · <file>: rounds <how many>, fixed <how many> of <how many found>, <outcome>

**Agent:** <agent role> - <what it does, up to 10 words>

Result      <stars>
Method      <stars>
Opinion     <stars>
Criteria    <stars>

📌 Remaining:

<check name>
  1. "<quote>" - <why it is an error>
  2. <etc.: each remaining violation on its own line>

Removed from the task:
  1. "<quote>"
  2. <etc.: everything that left the task over all rounds, on its own line>

What do we do?
```

The "Agent" line - whom you will launch for this task and what it will do: briefly, the label bold. The outcome - why you stopped: "clean", "<how many> left: ceiling of three rounds", "<how many> left: no progress" or "<how many> left: your decision needed". Scores - by the last check; stars - the ⭐ sign, as many as the score. "📌 Remaining" - only if something remains: a block for each check with violations left; with "your decision needed", add a line on which decision. Nothing left the task - no "Removed from the task" block. The very first check found nothing - the first line is "Auto check · <file>: no violations".

Menu items when clean: "Approve and launch" - "The agent starts work on the task"; "Check again" - "A new check of the whole task"; "Back to manual mode" - "From now on in this chat, a menu at every step".

Menu items when something remains: "Fix" - "The Tech Lead fixes the task by the 'Remaining' list"; "Launch as is" - "The agent starts work on the task without fixes"; "Back to manual mode" - "From now on in this chat, a menu at every step".
