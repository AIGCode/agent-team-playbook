---
name: contract-auto
description: "The auto check of the contract half for agents: comparison and fix without stops, the user gets the final menu."
disable-model-invocation: true
---

The user has switched on the auto check for this chat: you check and fix the half for agents of the contract yourself and show the user only the outcome. Do not show the "Contract", "Comparison" and "Edit" menus: instead, one final "Auto compare" menu.

A round is a fix of the half for agents by the list of issues and a new comparison of the whole half. Start by comparing the half for agents of contract <file>. How to compare and fix - in the "Check" and "Fix" texts below; their menu parts are not for the auto check. Write out both match lists and all issues of each comparison in full: you fix by the list, not from memory.

Stop and show the final menu as soon as one of four things happens:
1. Clean: the comparison found no issue that changes the outcome of the work.
2. Ceiling: three rounds are done.
3. No progress: after a round, the issues that change the outcome are not fewer, or are the very same.
4. User needed: an issue cannot be fixed without changing the half for the user, or without their decision.

Write nothing to the user outside the menu. The final menu - AskUserQuestion, the header "Auto compare", the question in this form:

```
Auto compare · <file>: rounds <how many>, fixed <how many> of <how many found>, <outcome>

Match          <stars>
Result         <stars>
Method         <stars>
Opinion        <stars>
Criteria       <stars>

📌 Remaining:
  1. <section>: <issue, with a quote>
  2. <etc.: each remaining issue on its own line>

What changed:
  1. <section>: removed "<quote>"
  2. <section>: added "<quote>"
  3. <etc.: each edit of all rounds on its own line>

What do we do?
```

The outcome - why you stopped: "clean", "<how many> left: ceiling of three rounds", "<how many> left: no progress" or "<how many> left: your decision needed". Scores - by the last comparison; stars - the ⭐ sign, as many as the score. "📌 Remaining" - only if something remains; with "your decision needed", add a line on which decision. No edits - no "What changed" block. The very first comparison found nothing - the first line is "Auto compare · <file>: no issues".

Menu items when clean: "Start work" - "The work proceeds by the contract"; "Check again" - "A new comparison of the whole half for agents"; "Back to manual mode" - "From now on in this chat, a menu at every step".

Menu items when something remains: "Fix" - "The Tech Lead fixes the half for agents by the 'Remaining' list"; "Start as is" - "The work proceeds by the contract without fixes"; "Back to manual mode" - "From now on in this chat, a menu at every step".
