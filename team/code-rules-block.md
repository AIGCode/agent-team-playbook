# Code writing rules of <project>: block

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_BLOCK.md`.

## 2. Block

**What it is.** One logic with its own input and output. Two kinds: decision block and action block. A module's blocks do not know about each other - the connector joins them.

**Why.** A block is understood, changed and checked separately. As long as the input and output are the same, the neighbors do not notice the edit.

### How it is built

- In code, a block is an entry function with its internal functions. The internal ones serve the same phrase and are called only from it; a piece with its own phrase is already another block. In a file - blocks of one kind and one topic; the file header - the kind (decision or action) and the list of entry functions with their phrases.
- A block is of one kind: either a decision or an action. The decision is then checked without the outside world, and a trip outside does not hide logic in itself (a ready approach - "functional core, imperative shell").
- A decision block does not go outside: neither files, nor the database, nor the network, nor mail, nor the current time, nor the log. Everything needed comes to the input as data; the answer is returned with a reason, the log is written by an action block or the connector as a step of the shared log block.
- An action block decides nothing: read, write or send - and return the result or an error. Checking whether the action succeeded (response code, retry, next page) is part of the action; choosing by the data what to do and where is a decision.
- A block's job is one phrase without "and". It is also the block's name: to the point (for example, "load records for a period", "decide which records to take"), not "service" or "utils". A general verb without an object ("process", "prepare") is not a phrase: an "and" hides under it.
- A module's block does not call another block - only the connector does. Otherwise the link is hidden inside the block and the order of work is not visible. The exception is a shared block ("5. Shared block and repeats").
- A block is the same for all who call it: it does not know who calls it and does not behave differently.
- The cases of a decision block - as a table "situation → answer" (`team/architecture-canon.md`, "A block's decision rule"): for each input exactly one row or an "everything else" row. Not as a chain of "if"s.
- Function length and complexity, file size - "Thresholds".

### How it grows

Restructuring - before the code, per "Order of creating and changing code" (item 3).

| Something new arrives | Check | Do |
|---|---|---|
| New work | Is there a block with this phrase in the module index? Does it fit into the phrase of the block you are changing, without "and"? | It is in the index - the connector calls it, a second one is not written. It fits - into this block. No - a new block; the connector calls it as its own step. A common part with the old one - per the row "A piece of another block is needed" |
| A new case for a decision block | The same input, a different answer? | Yes - a row in the "situation → answer" table. A new input is needed - an agreement change or a new decision block, if its cases do not repeat the rows of the old one. A case with its own work - its own block; which one to call is said by the decision block's answer |
| A new case needs the old block to do things differently | - | Not a switch: a new block for the new case. The choice between them - the decision block's answer, the connector follows it |
| A decision block needs data from outside, the time or a setting | - | An action block gets them, the connector passes them to the input as data |
| A decision asks to go into an action block ("if the answer is such - write there") | - | The decision - into a decision block; the action block does one action |
| A new caller wants it a bit differently | - | The difference - in the caller's connector: its own step before or after the block, or a new block |
| A piece of another block is needed | Is it technical code or module logic? | Technical code - a shared block. Module logic - a separate block, the connectors of both call it as their own step. No copy is made |
| A block's input or output changes, including a new optional parameter, a new output field or a new answer of a decision block | Who calls it? | An agreement change: stop, coordinate ("Order of creating and changing code", item 4) |
| A function is above the threshold in length or complexity - or will be after the edit | Which pieces are separate logics with their own phrase? | Pieces with their own phrase - new blocks. Pieces of one phrase - internal functions of the block |
| A file is larger than the norm or will be after the edit | Which blocks are of one subtopic? | The subtopic's blocks are moved to a new file whole as the first step, before the code (decided by the Developer and the Tech Lead); a block is not cut in half. No subtopic - a report to the Tech Lead with the list of blocks, the subtopic is chosen by them. An exception from the norm - only when the file has one block |
| A file in the red zone | - | Every change of this file starts with a report about it |

### Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| A block both decides and goes outside | The decision cannot be checked without the outside world; an edit of the trip breaks the decision, and vice versa | Split into a decision block and an action block |
| You pass a connection, a client or a function into a decision block, so that it goes outside or calls another block itself | The trip outside and the link are hidden in the input: the script does not see them, the decision cannot be checked | To the input - only data; getting them - an action block as a connector step |
| You add a switch - a parameter that chooses a code branch (a flag, a mode, an optional one with a default value). Data - when with any value the block does the same job | The block does two things; each new case - one more branch, an edit of one case breaks another | A new case - a new block |
| A new case - one more "if" branch in a long function | The branches grow, the order of checks imperceptibly changes the answers | A row in the "situation → answer" table |
| You call another block of the module from a block | The link is hidden: the order is not visible in the connector, an edit of one block breaks another | Through the connector |
| A block distinguishes who calls it | An edit for one breaks another; the block cannot be checked separately | The difference - in the caller's connector |
| You silently change the input or output | Everyone who calls the block breaks | Coordinate before the code |
| You bypass the threshold: squeeze lines, glue functions, move a piece into a "helper" outside the block that other blocks call, declare an exception from the norm when there are pieces with their own phrase | The threshold is formally passed, but the logics are just as mixed | Split by logics: the new block has its own phrase |

### Check

Script: a decision block does not call the outside world (files, network, database, time, log) and does not receive connections and functions to the input; a module's block does not call another block of the module; an internal function is called only from its own block; the file has its kind stated; a parameter with a default value or a boolean - a "switch?" warning; a function above the threshold in length or complexity; a file larger than the norm - a "reconsider" warning, in the red zone - on every run; the entry functions of one file serve different flows without a common call site - a "two tasks in a file?" warning.

Checker: a block's job is one phrase without "and" and not a general verb; there is no choice by data in an action block; a file was split by moving whole blocks; a new case did not become a branch or a switch; the block does not distinguish callers; an agreement change is coordinated.

> As in the project: [how a block looks in code: entry function and internal functions, blocks file, file header with the kind and the list of entry functions]
