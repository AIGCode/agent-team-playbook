# Project linter: structure

> Part of the linter instructions; the entry - `team/tools/linter.md`.

The structure does not depend on the project and the language - the checks and the data change. The linter is the same kind of project code: it is written per the code writing rules and the canon and checks itself as one of the applications (`team/tools/linter-selftest.md`, "Run over its own code"). In the sample it is assembled from modules, each with its own door: commands, the run of checks, the accepted list, specifications; a check is a decision block of the run module, code parsing - shared blocks.

## Core and application part

The core - code parsing, checks, lookups, commands - is one for all the project's applications. Everything by which an application differs is the data of its part, folders in the linter:

- the code linter settings file: folders that are not the application's code (for example, a third-party library); the path to the accepted list, if the application has one; the names of the applications whose code this application's code relies on;
- the accepted list (`team/tools/linter-findings.md`, "Accepted list");
- the specifications' accepted places file (`team/tools/spec-linter.md`, "Accepted places"): by it the "specifications" command recognizes the application, it does not need the code linter settings.

**The sign "the application has a linter"** - the code linter settings file in its part: by it the application is recognized by the commands, the run after an edit and the run before a commit. A part in which there is only the specifications' accepted places file is an application for the specification linter; the code linter does not go over it.

The application root and the list of code folders are recorded once - where the application is connected to the code map (`team/tools/code-map.md`, "Connecting an application"): the linter takes the parsed files and the map (who owns a function, what kind a file has, what is in the module's list) from it in one read.

**A list of code folders, not of exclusions.** The linter opens only code files in the named folders. Why: folders with data (uploaded files, ledgers, exports) do not need to be known and listed, and a new folder with data will not get into the run by oversight. So that code cannot be hidden in an unnamed folder, there is an integrity check: a code file that the version control system tracks outside the list of code folders and outside the "not code" list is a finding (`team/tools/linter-checks.md`, "Run integrity").

**Relying on the code of another application.** The linter reads the code of the applications named in the code linter settings file together with the code of the checked one: the code folders of such an application are taken from its connection to the map and are recorded as paths from the root of the checked application, going outside the root, - and the code is read by the same one read (`team/tools/code-map.md`, "The map and the linter"). A call of their function gets an owner and a kind, and the call checks see it. The run discards the findings of files whose path goes outside the root: they are given by the run of that application, and one finding is not shown twice.

**The linter never opens files with secrets** - not even to check their contents. A finding with a secret would get into the report, and the report is read by agents. Which files are secret (a name pattern) is set in one place by the project's data - determined by the Tech Lead with the user, per `SECURITY.md`. The rules about such a file are checked without reading it: for example (not only), that it does not get into git and that there is a template without values next to it. That is why secrets are kept in a separate file, not together with the settings: the settings file, including the security settings, the linter reads and checks in full, while a mixed file would have to be skipped together with the settings.

## Check registry

The list of checks is data in one file, an entry per check: identifier, the check's file and function, level, the keys of its thresholds and lookups, which version control fact it needs, the rule reference.

- A check is turned on and off by a registry entry, the code is not edited for this.
- The level of a check is recorded only here; the run sets it on a finding. A check names the level itself only for a finding whose level differs from the registry (`team/tools/linter-findings.md`, "Levels").
- Loading by the registry checks that the file and the function of every entry exist (an entry for a rule of a ready-made stack tool has none - `team/tools/linter.md`, "In what language"); the level of an entry is compared with the dictionary of levels. A mismatch is a run error, not a silent substitution: an entry with a typo in the level would otherwise silently stop stopping code.
- The identifier is short and permanent (for example, a letter and two digits): the "reviewed" marks, the accepted list and the self-check samples rest on it.

## Check agreement

A check is a function without trips outside (a decision block): the files and the version control system are read by the run before it. Designed for code made of functions: a check receives a file parsed into tokens and functions, and the subject of a finding is the name of a function or a flow; how this maps onto classes and methods and onto code without functions is not said.

- **Input:** the parsed files (path, tokens, functions, header, parsing error), the code map, the values of only those keys of the linter's library that its registry entry names - thresholds and lookups ("Thresholds and lookups are data"), only its own version control fact (for example, the texts of files at the base revision; for the "code file outside the list of folders" check - the list of tracked files together with the lists of code folders and "not code"). The check takes the dictionary words (level, "whole file", file kind) from the shared block that declares them.
- **Output:** a list of findings. The fields of a finding: file, line, subject - a stable anchor (a function name, a flow name or "whole file"), metric - a number for a measurable violation (lines, complexity, steps), message; if needed - its own level and the "always visible" flag. The check identifier, the level and the rule reference are set on the finding by the run per the registry, the "reviewed" mark line - by the marks step after the checks.

Why so: a check that only counts is checked by a sample without disk and network, and the subject and the metric give a key of the accepted list that does not break from a shift of lines.

A check does not measure a file on which it cannot work (the file's kind is not stated), and the silence does not hide: such a file is named by its own check.

## Thresholds and lookups are data

- **Thresholds** - numbers in one file of the linter's library; a registry entry names the keys of its check's thresholds. A new threshold - a new key, the code of the checks is not touched. The thresholds of the rules are taken from the code rules (`<project>/CODE_RULES.md`, "Thresholds"); the thresholds of the linter itself are starting ones, they are checked on samples and on the applications' code. In the sample: the code copy window - 50 tokens, a copy number - from 10, a value string - from 4 characters, the numbers 0 and 1 are not measured.
- **The outside world lookup** - the language's functions and classes by kind: files, network, database, time, log. By it the checks recognize a trip outside. A new kind or a new function - a line, not code.
- **The secret names lookup** - words by which the checks recognize a key or a parameter with a secret (for example, password, token).
- A value that two parts of the linter rely on (file kind, level, command name, list column) is recorded once, the other parts take it from there; a dictionary word that the data holds as text is compared with the dictionary on reading.

## Commands

The entry point is one; the list of commands is one table "command → function", each command has its own flow:

| Command | What it does |
|---|---|
| application run | new findings in changed files; options - another base revision and "all" (`team/tools/linter-findings.md`, "Only new in changed files") |
| one file | the same for one given file; this is how the run after an edit calls the linter (`team/tools/linter-guard.md`) |
| accept | rewrite the application's accepted list; only the Tech Lead after the user's "yes" |
| specifications | the functional specifications linter (`team/tools/spec-linter.md`) |

The self-check is a separate entry point (`team/tools/linter-selftest.md`). An error in the arguments - text into the error stream and a non-zero exit code.

The run: read the code linter settings file and the code with the map → read the registry and the lookups and verify them → read the version control facts → call each check of the registry, measuring its time → launch the ready-made stack tool, if it is connected, and bring its findings to the common form of a finding (`team/tools/linter.md`, "In what language") → apply the "reviewed" marks → discard the findings of other applications - both from the remaining ones and from those silenced by marks → compare with the accepted list and select the display → screen, report file, exit code.

**Speed.** Each file is parsed once, the checks go over the ready parse, calls to the version control system - a few per run. The time of each step and each check is written into the report: a slow check is visible right away. Why this matters: the linter triggers after every code edit, and a slow run would slow down all the work.

## How the linter grows

| Something new arrives | Added | Not touched |
|---|---|---|
| A new check | the check file, a registry entry, a self-check sample, a row of the checks table, a row or an edit of a row of the completeness table | other checks, the run, code parsing |
| A check needs new code parsing | a new shared parsing block | the existing shared blocks |
| A new threshold | a key in the thresholds file, the key name in the registry entry | the code of the checks |
| A new application | connection to the code map, the application part, the first launch of the "accept" command, a line about the launch in the application's documents; for the specification linter - `team/tools/spec-linter.md`, "How it grows" | the core as a whole |
| The application's code relies on the code of another | the name of that application in the code linter settings file | the core, the checks |
| A new kind of the outside world, a new secret name | a lookup line | the checks |
| A new command | its own flow and a row of the commands table | other flows |
| A new rule in the project's documents | a row of the completeness table: a check or the reason why there is none | code |

## Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| You set up a list of check skips for a mode or an application | Part of the code quietly gets out from under the rules, and a clean run stops meaning anything | A finding is silenced only by the "reviewed" mark and the accepted list: both are visible as a number |
| You exclude a folder inside a check | The exclusion is not visible from outside and diverges from the list of code folders | The list of "not code" folders in the code linter settings file |
| You write a value of a specific application into the core or "if the application is such - otherwise" into a check | The core knows the applications; a new application - an edit of the core | The difference of applications - data of the part |
| You make one flow for all commands | The commands grow together through "if", an edit of one breaks another | Each command has its own flow |

## Linter documents

In `<project>/docs/lint/`; a large document is split into parts (`team/workflow.md`, "Rules"):

- **entry** - how to run, commands, which applications are connected, the main rules of working with the linter;
- **structure** - the linter is itself an application: its architecture is written per the architecture canon;
- **checks** - the checks table and the completeness table (`team/tools/linter-selftest.md`);
- **specification rules** - the table of the specification linter's rules (`team/tools/spec-linter.md`, "Rules");
- **for the user** - how to open and close editing of the linter (`team/tools/linter-guard.md`, "The day key");
- **the linter's problems file** - per the recorded problems rule (`team/architecture-canon.md`, 9.4): tangled places of the linter's code and flaws in the work of the checks - a false finding, a miss, a mismatch of the document with the code. The places are frozen and are not a model: an agent reading the linter's code does not repeat such a solution; the work has run into a recorded place - stop and a question to the Tech Lead. The linter sees part of the recorded places itself: they remain warnings of its run over its own code.
