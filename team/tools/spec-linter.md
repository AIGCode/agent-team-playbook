# Tool: the specification linter

The specification linter is a command of the project's linter (`team/tools/linter.md`) that checks the tables of cases of functional specifications (`team/functional-spec-template.md`): it searches the rows for steps, mechanism and code where the template requires a result. Designed for specifications per the framework's template: the form and the rules are taken from it; the linter does not depend on the language and structure of the project's code. This file is instructions on how to set up such a linter for your project: there is no code in it, because the linter is written on the project's stack, and searches for words in the language of its specifications. Read by the Tech Lead (decides when to build, and maintains the accepted places), the Developer (builds it per the mission assignment), and the Architect and the Checker, who write and check specifications, - the section "Run, screen and exit code".

What it shares with the code linter is described in its instructions: where the linter lives and how it is built by a mission - `team/tools/linter.md`; finding levels and the rule reference - `team/tools/linter-findings.md`, "Levels" and "Rule reference"; the core, the application part and the commands - `team/tools/linter-design.md`. Here - how the specification linter differs.

## The main thing

1. **The linter sees the form of a row, not its truth.** It finds a step word, a piece of code, a repeated result. Whether a row is true to its source, whether the cases are complete and whether they overlap, the machine does not see: the check of each row (template, rule 13) stays with the one who checks.
2. **Everything a person changes is data, not code.** The template's form, the word list, the thresholds and the accepted places lie in data files: a new word or a new form of the template is a line in a file, the rules' code is not touched. Why: words and form are changed by a person, and such an edit must not break a rule.
3. **Every word of the list and every rule is proven by the self-check.** A word that is in the list but is not found in the text gives false reassurance - like a code check without a pair of examples.
4. **A finding is silenced only by an accepted place with a reason from a person.** There is no command that accepts specification findings in bulk: places are accepted one by one, and each has it recorded why the logic in the row is legitimate.

## What the linter reads: own text

The linter looks only at the specification's "own text" - what goes to the code per the template:

- the "Case (all conditions)" and "What should come out" cells of each table of cases;
- the "For all rows" line above the table.

It does not look at: the "The idea" section with its subsections (it is for the user, the code is not built by it - template, rule 2), the "Source" cells (there is someone else's text there - a quote or an address), code blocks in fences.

A table of cases is a table whose header has the template's three columns; extra and rearranged columns are allowed. For each piece of own text the linter keeps the file, the line number, the nearest heading, the place (case, result or "For all rows") and the text as is: by them a finding is built and the comparison with the accepted places goes.

### Mask

Before the search, part of the own text is covered with spaces of the same length - the line length does not change, so the finding's place in the cell stays right for the comparison with the accepted places:

- a quote `⟦…⟧` with its text - from the opening bracket to the next opening one or to the end of the cell;
- references to a decision and to code (`⟦decision: …⟧`, `⟦code: …⟧`) - only the brackets with the address;
- the cross-references `(see rule: …)` and `(see specification: …)`;
- pieces in backticks.

Why: a word in a quote of old text, in an address or in an exact name is not the row's logic. The words rule works on the full mask; the rules that need the pieces in backticks themselves (code in text, identical result) cover only quotes and references.

## Rules

The identifier is given to a rule by the project (a letter and a number). For each rule the linter's documents (`team/tools/linter-design.md`, "Linter documents") name what it catches, what it does not catch and which template rules it checks: the "what it does not catch" column shows where the machine ends.

| Rule | Level | What it catches | What it does not catch | Template rules |
|---|---|---|---|---|
| Logic words | FAIL or WARN - as recorded for the word in the list | A word or phrase from the word list: steps, mechanism, result-action. A FAIL-level word is searched for in the case and result cells and in the "For all rows" line; a WARN-level word - only in the "For all rows" line: per the template the common result is written in each row, and a result word in the line above the table is a sign that it was moved there. The list's exceptions are cut out of the text before the search. A match inside a longer match is discarded | Steps and mechanism in words that are not in the list; order without a word (numbering, arrows); text under the mask | 6, 7, 10 |
| Code in text | FAIL | A piece in backticks of own text with a code sign in the project's language, or a piece that is entirely the name of a standard function or class of the language from the names list. The finding is named by the first matching sign. A row's condition is written in the words of the subject area, not as a path in the data | Names of files, paths, fields, keys; exact texts that a person or an external system sees; names of the application's own functions and classes (they cannot be told from field names); code in a quote, in "Source" and in "The idea". False edges where the sign triggers not on code are listed in the linter's documents | 7, 10 |
| Identical result | WARN | Rows of one table of cases whose result matches after removing quotes and references, pieces in backticks, texts in guillemets and numbers; a group - from the rows threshold (the starting threshold - 3). The finding - on the first row of the group: its result and the numbers of the group's rows. The repeat itself is not a violation - it is an occasion to look at the table per the template's rules | Rows of different tables; a group smaller than the threshold (pairs often legitimately differ by a condition); results that differ by even a word outside an exact text; a result empty after removal | 6, 7 |

Code signs are the language's syntax, they are recorded in the rule's code; the names list is a data file.

Example (a project in PHP; another language has its own signs): code signs - a call `name(` without a space before the bracket, a variable `$name`, `->` and `::` between words, a comparison `==`, an index with a quote or a digit in brackets, `=>`; the names list - a snapshot of the language's functions with `_` in the name and of its classes. One-word functions (`count`, `date`) and constants are not in the list: in specifications these are words, values and fields.

### Findings without a rule

Two findings are given not by a rule but by the parsing itself; accepted places do not silence them - they have no cell.

- **Form not recognized** - FAIL. Three kinds: a table header not in the template's form - any table outside the "The idea" section and fenced blocks whose header lacks at least one of the three columns, including a table without a single template column: the linter does not tell extraneous tables apart; a "For all rows" line not in the form (not at the beginning of a line - in a list or in bold) or without a table of cases under the same heading; the file has tables, but not a single table of cases - a separate finding per file, on top of the findings on the headers. Why FAIL: text the linter did not recognize it did not check, and silence would look like "clean". Not a finding: a table of cases with extra or rearranged columns; a table without a separator row - it is not a table.
- **Accepted place without context** - FAIL on the line of the places file ("Accepted places").

### Input errors

A corrupted input stops the run: exit code 1, the error text - to the error stream, the bad line is named by number. Stopped by: wrong command arguments (in reply - a usage line); an application without an accepted places file ("unknown application"); a file that cannot be read; a data file line of a different width or with an empty column; a word with an unknown level or form; a one-word exception; a template form line of an unknown kind, a repeated key with one value or a missing key; a registry rule without a file, a function or a reference. Why a stop and not a skip: a linter that silently skipped a bad line of the list checks not what is recorded.

## Linter data

The data is the library of the linter's module (the blank form of the code rules `team/code-rules-library.md`, "4. Library"): files without logic that an action block reads and passes to the rules as input. A rule does not read files itself.

- **Template form.** The headers of the three columns of a table of cases, the beginning of the "For all rows" line, the "The idea" heading, the quote signs, the beginnings of references and cross-references - lines of one data file. The template changed its form - this file changes, the code is not touched. The values are taken from the project's template and change together with it.
- **Word list.** A line per word: level (FAIL, WARN or exception), group (the name on the screen: steps, mechanism, result; for an exception - what it means), form, text. Forms: a whole word or phrase, any case; the beginning of a word; part of a word; a word with the exact case. The words of a phrase match across any spaces and signs ("after that" also finds "after, that"). An exception is always of several words: a one-word exception would turn off a word of the list everywhere. The list is one per project, not one per application: the specification rules are common.
- **Rule values and lists.** Each value and list has a key. A rule registry line names the keys the rule receives, and where a key lies is told by the library's two lists. The list of values: key → values file - the identical result threshold, the size of the text piece around a finding (the starting ones - 120 characters, of them 50 before what was found). The list of long lists: key → table file (for example, the names of the language's functions and classes) and the names of its columns by roles. A role is the name under which a rule takes a column (for example, "name column"); the real column name is recorded only in the list, it is not in the rule's code: a column was renamed - the list changes. The word list and the form of the template's references the rule receives the same way, by key. Each data file is also named in the list of the module's library.
- **Rule registry.** A line per rule: identifier, file, function, list keys, rule reference. A rule is a decision block: it receives its own text of one file and only its own lists, returns findings, sets the finding's level itself (for words - from the list line). Rules are called through the registry: a new rule touches neither the run order nor other rules.
- **Rule reference.** Each finding and each accepted finding carry a reference, like code findings (`team/tools/linter-findings.md`, "Rule reference"): for a rule's finding - from the registry (the linter document with the rule's identifier; the template with the rule numbers), for a finding without a rule - from its own references table by the finding's kind. The table is compared with the kinds of findings without a rule on loading; a mismatch is an input error.

Words in the language of the specifications live only in data files: the linter's code does not hold them.

An example of a word list (specifications in English; a starting one, not complete): steps, FAIL - "first", "then", "next", "after that", "before that", "right after", "the first one", "the last one", the beginning of the word "step"; mechanism, FAIL - word parts "transact", "rollback", the beginning of the word "lock", the query language keywords with the exact case (`SELECT`, `UPDATE`), database error numbers; result-action, WARN - the beginning of the words "written", "sent", the phrase "is not written"; exceptions - "no later than" (a deadline), "sequence number" (numbering), a name from the subject area that contains a word of the list.

## Accepted places

Logic in a row is sometimes legitimate - for example, order as a requirement (template, rule 8). Such a place is accepted: the finding is printed as information and does not change the exit code.

- **File.** An application has its own accepted places file in its linter part (`team/tools/linter-design.md`, "Core and application part"). A line per place, five columns: the specification file (the name without the folder), the table heading (as on the screen), the found word (exactly as on the screen), a verbatim piece of the same cell or line, the reason. The header is comment lines. An application without accepted places keeps a file with just a header: by this file the linter recognizes the application.
- **Comparison.** A finding is accepted when the file, the heading and the word match, and the piece occurs in the same cell and covers what was found. The first suitable place is taken. For an "identical result" finding the found text is the whole result cell of the group's first row: there is no piece with context around it in the cell, and it cannot be accepted by a place - it stays a warning.
- **Place without context.** A piece that does not contain the found word or contains nothing but it - FAIL: such a place would cover the word everywhere.
- **Place without a finding.** A place that no finding met is printed as information with the line number of the places file. The piece in the specification was changed - the place has ended, the finding is visible again.
- **Who writes.** The Tech Lead in the main session, after the user agrees: the reason is given by a person. To an agent the file is closed by the lock together with the linter's code; the day key opens it to agents too, so an edit of the places file is checked by the Tech Lead and the Checker by git (`team/tools/linter-guard.md`, "The second layer - git").

This is a separate mechanism, not the code linter's accepted list (`team/tools/linter-findings.md`, "Accepted list"): there the key is the line fingerprint and the entry is made by a command, here - a piece covering the word and a reason from a person.

## Run, screen and exit code

- **Command.** One more command of the project's linter (`team/tools/linter-design.md`, "Commands"), not a separate program: the application name and the paths of specification files. Why: the lock lets an agent run only the linter's entry point, a separate file the agent could not run. An argument that starts like an option is not a path: in reply - a usage line. Whether the command supports paths with spaces is said in the linter's documents.
- **Application.** The command finds the accepted places file by the application name. The code linter settings are not needed for this: the specification linter is set up even for an application whose code the linter does not check yet.
- **Run by a command, does not trigger by itself.** The run after a code edit and the run before a commit (`team/tools/linter-guard.md`) take code files and do not call the specification linter. The command is recorded in the application's documents; after a specification edit it is run by the Architect and the Checker per their roles.
- **Screen.** Only a screen, there is no report file: a header (how many files, table rows, "For all rows" lines); a finding as a line - level, file and line, heading, place, group, found text, the piece around it, rule reference; two information lists - accepted findings with the reason and accepted places without a finding; the total `FAIL n / WARN n`.
- **Exit code.** 0 - no FAIL; 1 - there is a FAIL or an input error. WARN does not change the code.

## Self-check

The linter's self-check (`team/tools/linter-selftest.md`, "What the self-check compares") runs the specification part too; it has its own samples folder, separate from the code checks samples.

- **Word list probes.** A trial specification is built from the word list: each word stands in the "For all rows" line, in a case cell and in a result cell under its own heading. The expected is computed from the list: a FAIL word - three findings, a WARN word - one (in "For all rows"), exceptions - a separate probe without a single finding. The comparison - by lines "heading, place, word" in order. Why: each word is proven, and a new word is checked without a new sample.
- **Cases.** The self-check's table of cases - a line per case: name, kind, rules, specification files, places file, word list, expected file. Kinds: a run of specifications with a places file; a check of a corrupted word list; parsing the command's arguments. A case names the rules it checks and compares only their findings and the findings without a rule; the screen and the exit code - also by them. Why: a new rule comes with its own cases and does not change the expected of the old ones.
- **Expected.** A file per case: the exact lines in order (a finding - line, level, place, found text; accepted; a place without a finding; the header counters; exit code; the reply of the argument parsing), pieces of the screen or of the error text, the length limit of the piece around a finding. It is written by hand per the sample's intent and compared with the sample line by line, not copied from the output: a copied output proves only that the linter repeats itself.
- **Pairs.** A rule, other than the words one, has a "bad / good example" pair. The accepted places have a sample with places for each outcome: accepted, not met, another table, another file, the wrong word, the piece equals the word, the word is not in the piece.
- **A failure of the linter itself.** A runtime warning during the part is a failure of a separate line of the self-check outcome: a rule that crashes on someone else's sample does not count as working.

The set of cases - for example, not only: a specification without findings; findings with accepted places; only WARN; form not recognized; no table of cases; two files, FAIL in one; mask; no specification file; a places file of a different width; three corrupted word lists; three argument parsings; a pair per rule.

The linter is moved over from an old tool - the measure of the move: on the same files with the same accepted places the same output line for line and the same exit code; differences - as a table "was, became, why" in the linter's documents.

## How it grows

| Something new arrives | Added | Not touched |
|---|---|---|
| A new word of steps, mechanism or result, a new exception | A line in the word list | Code |
| A new rule | A rule file, a registry line, "bad" and "good" cases with the expected, a line in the rules table in the linter's documents | The run order, other rules, table parsing |
| A new threshold or rule list | A value or list file, a list line | The rules' code |
| The template changed its form | Lines of the template form file | Code |
| A new application | An accepted places file with just a header in the application's part, a command line in the application's documents | The linter's core |
| An accepted place | A line in the application's places file with a reason | Code, word list |

Not allowed: "if the application is such - otherwise" in a rule; a word of the list in a rule's code; a one-word exception. The difference between applications - only their places files.

## How to set it up for the project

The specification linter is built by a regular mission, like the code linter (`team/tools/linter.md`, "How the linter is built into the team's work"), after the project has a specification template - the form and the rules are taken from it:

1. The mission contract names which template rules become linter rules, their levels and the starting word list in the language of the specifications.
2. The Developer builds per these instructions: the template form and the lists - as data, the rules - through the registry, the screen, the exit code, the self-check.
3. The linter's documents get a rules table: what it catches, what it does not catch, template rules, level.
4. Each application gets an accepted places file and a command line in its documents.
