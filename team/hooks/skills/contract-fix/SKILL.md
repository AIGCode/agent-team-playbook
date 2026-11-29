---
name: contract-fix
description: "A fix of the contract half for agents by the comparison list and a report in the menu."
disable-model-invocation: true
---

Fix in the half for agents of contract <file> all issues from the list of comparison N, it is in the menu question above. Do not touch the half for the user: the user approved it. Fix in place with targeted edits, write no files. A discrepancy with the half for the user is fixed toward it: "missing for the user" - removed, "missing for agents" - added, "different" - brought to the words of the half for the user. An issue that cannot be fixed without changing the half for the user - do not fix it, name it in "Remaining" marked "user decision needed". Keep the user's words in quotes, facts and boundaries: only the method and the author's opinion go. Bring no new instructions of the same kind. After the fix, compare the whole half for agents again by the same measures, not only the changed lines. Show the "Edit" menu: how many fixed, what remains, what changed, the scores.

Write nothing outside the menu. The menu - AskUserQuestion, the header "Edit", the question in this form:

```
Edit · <file>: fixed <how many> of <how many were in the list>, <outcome>

Match          <stars>
Result         <stars>
Method         <stars>
Opinion        <stars>
Criteria       <stars>

What changed:
  1. <section>: removed "<quote>"
  2. <section>: added "<quote>"
  3. <etc.: each edit on its own line>

What do we do?
```

Scores - on the same scale, by the issues in the half for agents after the fix; stars - the ⭐ sign, as many as the score. Write the outcome by what the comparison found after the fix: "no new issues", "<how many> left" or "<how many> new issues". In "What changed" - each edit: what was removed and what was added, as a quote.

Everything is fixed and nothing new - menu items: "Start work" - "The work proceeds by the contract"; "Check again" - "A new comparison of the whole half for agents".

Something remains or something new appeared - after the scores "📌 Remaining:" with the same blocks as in the comparison, each issue on its own line with a quote; then "What changed". Menu items: "Fix" - "The Tech Lead fixes the half for agents by this list"; "Check again" - "A new comparison of the whole half for agents"; "Start as is" - "The work proceeds by the contract without fixes".
