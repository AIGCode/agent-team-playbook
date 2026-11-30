---
name: state-check
description: "A check of the mission state file before compaction or clearing of the context: violations as quotes and scores in the menu."
disable-model-invocation: true
---

Check the mission state file this chat is working with. Fix nothing, write no files. First get the estimate of the entry with the command from the project root `node .claude/hooks/session_state.js estimate <state file>`. Show the "State" menu.

There are four measures. Each violation - a quote from the state file and one sentence on why it is an error:
- Next step: the "Next step" section does not say what will be true when the step is done: there is an action ("continue", "launch an agent", "finish"), a link to another document, or no step at all. "No step" has no quote: write what is missing.
- History: a phrase tells what was happening and how this was arrived at instead of what is there now - who did what, what was tried, what was there earlier. What is closed in one line and a decision with a date do not count as history.
- Reading list: the list is not closed - it has a folder, "if needed", "and others", a pointer "see the log"; the first line is not the Tech Lead's role; the list has a file without which the next step can be done; or the next step needs a file that is not in the list.
- Ceilings: the lines "Not per the template" and "Heavy files" from the estimate of the entry; a heavy approved contract does not count as a violation.

What is normal in the file: facts about the state, the user's decisions with a date, paths to files, questions to the user. Do not list the normal.

Each measure is scored alike, by its violations:
- 5 - no violations.
- 4 - there are violations, but the new chat will still take the correct next step.
- 3 - one or two violations because of which the new chat will take the wrong step or read the wrong thing.
- 2 - three or more such violations.
- 1 - in what this measure looks at, nothing is usable.

An unnamed next step and an unclosed list always change the entry. Two lines of the scale fit - give the lower score.

Write nothing outside the menu. The menu - AskUserQuestion, the header "State", the question in this form:

```
State · <file>: violations <total>

**Next step:** <the next step from the file, up to 15 words>

<the lines of the estimate table as is: files, the separator line, "whole entry", "+ initial"; without the table heading and without what is under it>

Next step       <stars>
History         <stars>
Reading list    <stars>
Ceilings        <stars>

📌 Reason:

<measure name>
  1. "<quote>" - <why it is an error>
  2. <etc.: each violation of this measure on its own line>

What do we do?
```

Stars - the ⭐ sign, as many as the score. Do not write the block of a measure without violations; no violations at all - no "Reason".

Menu items when there are violations: "Fix" - "The Tech Lead rewrites the state file by this list"; "Leave as is" - "The state file does not change". No violations - items: "Done" - "The state file is fit for entry"; "Check again" - "A new check of the state file".

The user chose "Fix" - rewrite the state file by the list: history goes into the session log, if it is not there yet, rather than getting lost; the user's decisions and facts about the state stay. Then check the whole file again and show this same menu: in the first line "State · <file>: fixed <how many> of <how many>, <outcome>", after the scores - "What changed" with each edit on its own line. The user answered in their own words - do as they say and show the menu again.
