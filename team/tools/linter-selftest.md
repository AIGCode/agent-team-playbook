# Project linter: self-check and completeness

> Part of the linter instructions; the entry - `team/tools/linter.md`.

Two questions to the linter itself: does a check catch what it should, and only that - this is answered by the self-check on samples; which rules of the project the linter checks and which it does not - by the completeness table.

## Check sample

Every check of the registry has its own sample, a folder with its identifier. In the sample:

- **bad example** - realistic code with exactly the violation the check catches;
- **good example** - the same code without the violation;
- **expected findings** - a file, a line per finding: level, check identifier, file, line number;
- **sample settings** - which of its folders are code and which are not: the sample is built like a small application;
- if needed - **base revision texts**: a check that needs the history of a file (a changed flow comment) gets them from the sample, not from the version control system, and self-checks without history in the repository.

The list of tracked files is taken from the version control system for the sample too: the samples lie in the repository together with the linter. A sample has no changed files, no accepted list and no display selection: all findings of a side are compared.

## What the self-check compares

A separate command runs the samples and compares what was found with what was expected:

- **The bad example** gives exactly the expected lines of this check - no more and no less, the level is part of the comparison. **The good example** gives not a single finding of this check. Why so strict: a check that catches the bad example by a side sign (by the file name, by the neighboring line) will stay silent on real code; an exact match and a good example "the same code without the violation" cut this off.
- **An empty expected file is a failure.** Otherwise a sample without expectations would always pass.
- Lines are compared without repeats: the self-check does not count how many findings a check gave on one line.
- **Every check goes over every sample**, not only its own: only its own findings are compared, but a crash or a runtime warning on someone else's sample is a failure of a separate line of the total. Why: a check must not crash on code it was not written for.
- **The sample of the one file option.** It has no folder of its own: the bad example of one of the checks where there are findings in two files is taken; which sample and which of its files is named changed - constants of the self-check. Compared: the arguments are parsed as the "one file" command, findings of only the named file are shown, the "outside changed" counter is greater than zero. This way the display selection, on which the run after an edit rests, self-checks.
- **Every check of the registry has a sample.** The self-check goes by the identifiers of the registry: there is no sample folder, its settings, the expected file or one of the sides - a failure of this check. The entry of a rule of a ready-made stack tool - without a sample, the self-check does not compare it (`team/tools/linter.md`, "In what language"). It does not notice an extra sample folder without an entry in the registry, it does not read the linter's documents.

**The total** - a line per check "passed" or "did not pass" with details (what was received and what was expected), a line about crashes on others' samples, a line about the one file option, then the parts of the specification linter (`team/tools/spec-linter.md`); last - how many checks there are and how many did not pass. The self-check is not passed on any mismatch: the exit code is non-zero.

## Samples outside the run

The bad examples break the rules on purpose, so they do not get into the regular linter run or into the project's tests: the samples folder is named in the "not code" list of the linter's own part, the project's tests do not include it. Otherwise every run would give FAILs on the training code, and the real findings would get lost among them.

## Run over its own code

The linter is one of the applications with its own part and is checked by the regular run command: the tool cannot demand what it does not comply with itself.

- Only the samples folder is excluded from its code. There is no mode of skipping checks - the same checks go as over any application.
- The linter has no accepted list: its findings are not silent.
- Code cannot be hidden in an unnamed folder: this is caught by the run integrity check (`team/tools/linter-design.md`, "Core and application part").
- The Checker of the work on the linter verifies that in the "not code" list of its part there are only the samples.

## Checks table

In the linter's checks document - a row for each check of the registry:

| Column | What is in it |
|---|---|
| Identifier | as in the registry |
| What it catches | the sign in the code by which a finding appears; separately - "silent": legitimate code similar to a violation, on which the check deliberately does not trigger |
| What it does not catch | violations of the same rule that the check does not see. Honestly shows where the machine ends and the Checker begins |
| Level | for WARN - why: legitimate code on which the sign triggers (`team/tools/linter-findings.md`, "Levels") |
| Rules | which rules it checks - the same as in its rule reference |

The framework's list of checks in this form - `team/tools/linter-checks.md`.

## Completeness table

The comparison in the opposite direction: not "where the check comes from", but "what about each rule". In the same document - a row for each rule of each source document (`team/tools/linter.md`, "Where the checks come from and when to build"): each piece of the "Script" part of the "Check" section of each element of the code rules (a piece with two statements - two rows), each of the six design rules, each item of the code canon and of other documents from which the project takes checks.

| Column | What is in it |
|---|---|
| Rule | a short code of the rule and a reference to its place - an item of the document or a verbatim piece. Without retelling: one rule - one place |
| Caught | yes / partially / no |
| How | which checks and by which sign |
| Why not fully | for "partially" and "no" - what is not visible in the text of the code |

- "Yes" and "partially" name checks from the registry, and each of them names this rule in its reference. And back: a rule from a check's reference stands as a row of the table, and this row names the check. This way a finding's reference leads to exactly one row.
- "No" - always with a reason. The reasons are of four kinds: a rule about meaning, which is not in the text of the code; a fact is needed that the linter does not read (the application's documents, the code of another application); the sign is there but makes noise - then it is recorded on which legitimate code; the check has not been built yet - then the row names the work that will build it ("waiting").
- A new rule in the project's documents - a new row of the table in the same mission: a check or the reason why there is none.
- The checks table and the completeness table are maintained by hand, the self-check does not read them. That they match the registry and the rules documents is verified by the Checker of the work on the linter or on the rule.

Example rows (hypothetical):

| Rule | Caught | How | Why not fully |
|---|---|---|---|
| BLOCK-2: "a module's block does not call another block of the module" (`CODE_RULES_BLOCK.md`, "Check") | yes | R03: a call of a function of another blocks file; a shared block - an exception by the file kind | - |
| MODULE-1b: "and does not read others' data bypassing the door (per the module's list)" (`CODE_RULES_MODULE.md`, "Check") | partially | R02: a string with a name from the data list of another module | A name assembled from pieces or coming in a variable is not visible |
| DESIGN-4: `CODE_RULES_DESIGN.md`, rule 4 | no | - | That an operation is massive and needs a queue is a decision of the architecture, it is not in the text of the code |

## Order of adding a check

Check → registry entry → sample with expected findings → row of the checks table → row or edit of a row of the completeness table → the self-check passes in full.
