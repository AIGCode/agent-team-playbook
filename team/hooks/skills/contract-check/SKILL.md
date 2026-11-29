---
name: contract-check
description: "A comparison of the contract half for agents with the approved half for the user: a list of issues and scores in the menu."
disable-model-invocation: true
---

Check the half for agents of contract <file> - "FOR AGENTS AND ACCEPTANCE". The half for the user ("FOR THE USER") is approved by the user: do not check or fix it, it is the measure. Compare against the file, not memory: the half for the user was edited during approval, and the chat holds its old versions. Not read the contract since the last edit of the half for the user - read it in full once. Fix nothing, write no files. Show the "Comparison" menu.

There are five checks.

Match. A general answer "matches" is not accepted. Go through the half for the user in order and for each result in "What you will get" write one line: what it is and what became of it in the half for agents. Then go through the half for agents in the opposite direction: for each of its sections, for the condition "For all rows" above the table and for each table row - one line: is it in the half for the user. A match issue:
- missing for agents: a result of the half for the user is not expanded in the half for agents;
- missing for the user: the half for agents has a result, step or decision the user did not approve;
- different: the half for agents says otherwise than the half for the user - another result, check or place. Write two quotes: from both halves.

The other four checks go by the sections of the half for agents - as a task for an agent is checked:
- Result: the section does not say what must be true at the end (a link to another document instead of the result itself - also not said). Such an issue has no quote: write what is missing.
- Method: a phrase tells the executor how to work - what to study, read, collect or compare, in what order, by what means, which file or block to change, how to check, how to format or prove the answer. A fact about the situation is never a method, even if the executor goes somewhere by it.
- Opinion: a phrase gives the author's guess, interpretation or conclusion (about a cause, a decision, an implementation, what a decision means) as a fact, or weights facts with weighting words. A fact - what happened, what is recorded where, what is missing, what is done and not done - is never an opinion.
- Criteria, only for what the work is accepted by (the "What should come out" column): a row is closed not by a property of the outcome but by an assessment without a sign, the mere fact of work done, or a form of record the author chose. A property checkable in the delivered result is normal.

What is normal in the half for agents:
- facts: versions, field names, addresses, constraints, what is recorded where;
- decisions of the user and the architecture - quoted or with a pointer to where they are recorded; a method the user or the architecture named is normal too;
- boundaries: what is outside the work, what must not change, what the executor does not decide alone but asks about. A boundary says what not to touch and not to decide alone; it does not say how to work;
- the "Context" section. An instruction to the executor on how to work is an issue there too.

Do not list the normal: an extra line, once fixed, takes something needed out of the contract.

Each of the five checks is scored alike, by its issues from the list:
- 5 - no issues.
- 4 - there are issues, but they do not change the outcome of the work.
- 3 - one or two issues change the outcome.
- 2 - three or more issues change the outcome.
- 1 - in what this check looks at, nothing is usable: only issues.

An issue changes the outcome if without this phrase the executor would most likely have worked otherwise and delivered another result. The issues "missing for agents", "missing for the user", "different" and an unnamed result always change the outcome. Two lines of the scale fit - give the lower score.

Write nothing outside the menu: the list and the scores go in the menu question. The menu - AskUserQuestion, the header "Comparison", the question in this form:

```
Comparison N · <file>: issues <total>

Match          <stars>
Result         <stars>
Method         <stars>
Opinion        <stars>
Criteria       <stars>

Approved → for agents:
  <start of a "What you will get" item> - <what became of it in the half for agents>
  <etc.: a line for each "What you will get" item>

For agents → approved:
  <section, condition or table row of the half for agents> - <is it in the half for the user>
  <etc.: a line for each section, condition and table row>

📌 Reason:

Result
  1. <section>: <what is missing>
  2. <etc.: each issue of this check on its own line>

Method
  1. <section>: "<quote>" - <why it is an error>
  2. <etc.: each issue of this check on its own line>

Opinion
  1. <section>: "<quote>" - <why it is an error>
  2. <etc.: each issue of this check on its own line>

Criteria
  1. <section>: "<quote>" - <why it is an error>
  2. <etc.: each issue of this check on its own line>

What do we do?
```

N - the number of this comparison of the contract: the first - 1. Stars - the ⭐ sign, as many as the score: 3 points - ⭐⭐⭐. In both match lists each item gets a line, a matching one too: matched - "present" and the section, not matched - "missing for agents", "missing for the user" or "different" with two quotes. The "Reason" has all issues of the four checks, unselected; do not write the block of a check without issues. The number in the first line - all issues: match lines other than "present", and the "Reason" lines.

Menu items with descriptions: "Fix" - "The Tech Lead fixes the half for agents by this list"; "Check again" - "A new comparison of the whole half for agents"; "Start as is" - "The work proceeds by the contract without fixes".

No issues - the match lists stay, no "Reason", menu items: "Start work" - "The work proceeds by the contract"; "Check again" - "A new comparison of the whole half for agents".
