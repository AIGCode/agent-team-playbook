# Project linter: findings

> Part of the linter instructions; the entry - `team/tools/linter.md`.

What the linter says about what it has found and what of the found it shows: the level of a finding, the rule reference, the "reviewed" mark, the accepted list, showing only the new, the output and the exit code. All the mechanisms serve one thing: the run is short, and every line of it requires an action.

## Levels

A finding has one of two levels:

- **FAIL** - a gross violation: the violation is unambiguous. Code with a FAIL is not accepted and does not get into a commit.
- **WARN** - a warning: a sign has been found, and whether it is a violation or not is decided by a person. Every warning is reviewed (`team/tools/linter.md`, "How the linter is built into the team's work").

The level of a check is chosen by two questions:

1. **What the rule says.** The rule itself calls the finding a warning (in the code rules blank form - a "switch?" warning) - WARN; the rest - FAIL.
2. **Whether the sign can be false.** The sign cannot be false - FAIL; it can - WARN. A way to answer: name legitimate code on which the sign will trigger. Named it - WARN, and this code is recorded as the reason for the level in the checks table (`team/tools/linter-selftest.md`, "Checks table").

Why so: a FAIL with a false sign stops correct code, and people start bypassing the check; a WARN on an unambiguous violation lets it through further.

**The level of an individual finding.** One check with two signs of different reliability sets its own level on a finding, and it is stronger than the registry level: in the code rules blank form, a string that is already in the library is a violation, and the same number is a warning, because numbers coincide by chance.

The dictionary of levels has a third one - **INFO**, information without an assessment: the run total counts it too, but the code checks of the list do not give it.

## "Cannot verify"

Where a check does not see the target or the content (a call whose name is computed; the text of a query that came entirely in a variable), the linter does not stay silent: this place is named by a separate WARN-level check with the message "cannot verify". Why: silence here looks like "clean", and the violation goes unnoticed; while a finding of the same check with a lowered level would mix the unambiguous with a suspicion.

## "Always visible"

A finding with the "always visible" flag is silenced neither by the accepted list nor by the "reviewed" mark: in a changed file it is shown on every run, however many times it has been accepted. Outside changed files it, like any finding, gets into the display only with the "all" option ("Only new in changed files"). This is how the red zone of a file behaves in the code rules blank form - "on every run": so that it does not get lost, the number of the application's files in the red zone stands as a separate line of the screen and of the report of every run. The flag is set by the check in the finding itself.

## Rule reference

Every finding on the screen and in the report ends with a reference to the rule it checks: `- rule: <document>, <rule>`; if the rules are from different documents - a reference to each, separated by `;`. The warning counter of a check has the same reference. Why: the finding itself leads to the rule, and the one reading it does not search for where the requirement comes from.

- The reference is data of the check registry (`team/tools/linter-design.md`, "Check registry"), not text in the check's code: a rule has moved - one entry is edited.
- The rule in the reference is named as it stands in the completeness table (`team/tools/linter-selftest.md`, "Completeness table"): there the rule has exactly one row. The run integrity checks have no rule in the project's documents - their reference leads to a row of the checks table.
- A check that catches rules of two documents names both.

Example (hypothetical): `R07  app/modules/rentals/blocks_fees.py:41  parameter "strict" has a default value - a switch? - rule: CODE_RULES_BLOCK.md, BLOCK-5`.

## The "reviewed" mark

A reviewed warning that is not a violation stays silent while the line of its place is the same.

- **Form.** A comment line in the finding's file: the mark word, the check identifier, a fingerprint, a reason. Example (hypothetical): `# lint-ok R07 3fa9: fee table key, not a switch`. The fingerprint is a short beginning of the hash of the text of the finding's line without spaces at the edges (in the sample - the first 4 characters of SHA-256). The key of the mark is the identifier and the fingerprint; there is no line number in it, so a shift of lines does not break the mark.
- **What it silences.** One warning with the same identifier and fingerprint in the same file read by the run. Several warnings of one check on one line - a mark for each.
- **What it does not silence.** A FAIL, an "always visible" finding and a finding on the whole file (it has no code line): such findings have no mark line either. Why: a mark is a person's verdict on a disputed sign, and a gross violation has no dispute.
- **When it stops working.** The finding's line was changed - the fingerprint is different: the warning is visible again, already with a new mark line, and the old mark remains without a finding. The mark was erased - the warning is visible again.
- **A mark without a finding** (an extra one, left after an edit of the line, placed above a FAIL or above a finding on the whole file) is itself a warning on its own line: "the mark silences nothing - remove it". It goes under the identifier of the check named in the mark and with that check's rule reference.
- **A malformed mark** - without a reason, with an unfilled reason stub, with a malformed identifier or fingerprint - silences nothing and gives the same warning under the mark's service identifier (in the sample - the mark word itself); its reference leads to the row about the mark in the linter's checks document. Both warnings are ordinary findings: the "accept" command would write them into the accepted list, so extra marks are removed before it. The linter does not see a mark in the form of a comment it does not read (in the sample - a documentation block): the warning remains.
- **Where the silenced goes.** It does not go into the display, into the finding counters or into the accepted list; the run after an edit is silent on it.
- **How it is visible.** In the full report the line of a warning that a mark can silence ends with a ready mark line with a reason stub: it is inserted at the spot and the stub is replaced with the reason. The number of findings silenced by marks across the application's whole code - in the line of silent findings of the screen and of the report: from it one can see how many warnings have been closed by a verdict.
- **Who sets it.** The verdict on a warning is issued by the Beard Hunter (`team/roles/beard-hunter.md`), and they also write the mark line into the code - only on a "not a beard" verdict: the ready line from the full report, with the reason for the verdict in place of the stub; after that the run is repeated (`team/tools/linter.md`, "How the linter is built into the team's work"). Why not the executor: a mark from the one who wrote the code would silence a warning that nobody has reviewed. The mark is set at the place of the warning; the linter does not check the place - the mark works from any place of the file.

## Accepted list

The application's old debt does not make noise, while the new and the grown are visible.

- **What it is.** A file in the application part: a line per finding key. Columns - check, file, the subject of the finding, the fingerprint of the finding's line, the number of occurrences with this key, the largest accepted metric, the first message (for a person); the header - comment lines. A line of a different width is an error, the run stops: a corrupted list is not read as empty.
- **Key** - check, file, subject (a function name, a flow name or "whole file") and the fingerprint of the text of the finding's line (in the sample - the first 16 characters of SHA-256 of the line without spaces at the edges and with spaces inside collapsed); for a finding on the whole file the fingerprint is of an empty line. There is no line number in the key: the code above the finding has shifted - the key is the same. The finding's line was changed - the key is new, the violation is visible again.
- **Comparison** - by a table, the first matching row gives the answer:

| Finding | Answer |
|---|---|
| "always visible" | show |
| the key is not in the list | new |
| the key is there, more occurrences than the accepted number | new, "extra copy" |
| the key is there, the metric is larger than the accepted one | new, "grew: was N" |
| the rest | accepted, silent |

- **Extra copy.** The findings of one key are numbered in the order of file and line; an occurrence with a number greater than the accepted number is an extra copy.
- **Who writes it.** The "accept" command rewrites the list entirely by a run over the application's whole code: a line for each key, the header stays; an "always visible" finding is written like any other, the comparison shows it anyway; on the screen - how many lines were added and removed. It is launched only by the Tech Lead after the user's "yes"; the command and writing the file are closed to an agent (`team/tools/linter-guard.md`). Why: accepting a finding is a decision about debt, not a way to pass the run.
- For an application without an accepted list all findings are new. The linter itself has no list: its findings are not silent (`team/tools/linter-selftest.md`, "Run over its own code").

## Accepted repeats

The code copies check skips a repeat recorded in the list of accepted repeats (`<project>/CODE_RULES_SHARED.md`, "How it is built": the list file in the shared blocks folder). The entry names the fingerprint of the repeating piece and the files where it stands. This is not the accepted list: there - debt that has not been reviewed yet, and here - a decision coordinated with the Tech Lead before the code: the two places change for different reasons (ibid., "How it grows"). Designed for code per the code rules blank form (`team/code-rules-template.md`): the list of accepted repeats is set by its part "5. Shared block and repeats" (`team/code-rules-shared.md`).

## Only new in changed files

A regular run shows new and "always visible" findings in files changed against the base revision, and in new files that are not yet in the version control system. The base is the last commit; for a mission with commits - the revision of the mission start, by an option. New findings outside the changed files are not hidden: the screen shows their number, the "all" option - their list. The version control system could not be read - the run stops with the error "cannot determine changed files", and does not go on with an empty list.

Why: the executor answers for what they touched and sees only that; the rest of the debt is visible as a number and does not get lost.

## Output

- **Screen** - short, it is read by the Tech Lead and the executor: each shown FAIL as a line `<check>  <file>:<line>  <message> - rule: <reference>`; WARN and INFO - as a counter per check with the rule reference; the total `FAIL n / WARN n / INFO n`; the number of files in the red zone; the line of silent findings - new outside changed files, accepted, silenced by marks; the run time; the path to the full report. The screen does not grow with the number of warnings.
- **Full report** - a file in the output folder, it is read by the Beard Hunter and the Checker: the scope and the base, the total and the same counters, the time of each run step and each check, all shown findings by levels - with the rule reference and the mark line. The report is the result of a run, it is not needed in git.

## Exit code

Non-zero if there is a FAIL among the shown findings, and on a launch error (the error text - into the error stream); otherwise zero. An accepted FAIL and a FAIL outside changed files do not change the code. Why a launch error is also non-zero: a failure cannot be taken for a clean run.
