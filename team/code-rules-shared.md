# Code writing rules of <project>: shared block and repeats

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_SHARED.md`.

## 5. Shared block and repeats

**What it is.** A block outside the modules, used by all: for example, send a request to an external service, write a log line, check a user's right. Only technical code, without business meaning. Here too - the repeat rule: code that is needed a second time.

**Why.** Code that is needed in several places lives in one place.

### How it is built

- A shared block is a block: its rules are in "2. Block". Here only what distinguishes it.
- Code is needed a second time - stop: it is moved into a separate block (who calls it - the row "Code is needed a second time" below). A copy within the application is forbidden: copies are edited separately, and they diverge.
- **Copy measure.** A copy is a piece of code with the same phrase as one that already exists in another place of the application. A piece's phrase is what it decides or does: a rule, a formula, a list, a parsing step (like a block's phrase, "2. Block"). The measure is the same for the one who writes code and the one who checks: name a change at which both places would have to be changed the same way. Named it - a copy; the places change for different reasons - not a copy. The change is named by a project rule, a specification row or a data agreement: what can only be assumed ("what if it changes") does not prove a copy. The size of the piece does not change the measure: a one-expression formula can be a copy, and three similar lines - not.
  - Not a copy - what is not changed by us: a language device without its own phrase (for example, a loop, a comparison, a call of a standard function) and a fact of someone else's specification (for example, the grammar of a language, a function's signature, the order of its arguments).
  - The comparison base is also one: new code is compared with itself (the whole edit) and with the catalog - the application's code map (blocks with phrases; `team/tools/code-map.md`) and the list of shared blocks. The insides of old functions are not part of the base: going through them by eye cannot be done reliably.
- A shared block is a tool: it is called by a connector as a step or by any block from inside; another shared block can too - as part of its phrase, without cycles. Two or more shared blocks in a row, where the output of one is the input of another, is an order of calls: its place is a connector or a sub-connector. A decision block calls only a shared block that does not go outside (for example, parsing, formatting). This is the only exception from "a block does not call a block": a shared block knows nothing about modules, so the link does not hide business logic.
- Only technical code: the input and output are technical (for example, an address, text, bytes, an error code). A shared block does not know the names of the modules' entities and record types; to the input - data, not module functions: a function at the input is the same call of a module, only hidden. Otherwise all modules depend on the logic of one.
- A shared block does not call modules: modules call it.
- Technical data (for example, log lines, cache) - at the shared block; business data - at the modules. The shared block's settings - from the shared library or to the input; it does not read a module's library.
- The list of shared blocks (each has a kind: decision or action) and the list of accepted repeats - a list file in the shared blocks folder. A file - shared blocks of one topic, the file name - a noun by topic.

### How it grows

Restructuring - before the code, per "Order of creating and changing code" (item 3).

| Something new arrives | Check | Do |
|---|---|---|
| Technical code is needed: connection, log, login | Is it in the list of shared blocks? | It is - call it, do not set up a second mechanism next to it. It is not - a new shared block and a line in the list |
| Code is needed a second time | Is it technical code, business logic or an order of calls? | Technical code - a shared block. Business logic of one module - a block of that module. An order of calls - a sub-connector. A value - into the library ("4. Library"). Technical code is called by both places, a module's block - by the connectors of both as their own step; the copy is removed |
| A shared block from the list does almost what is needed (a different format, retry, method) | Is the difference data at the input or a different behavior? | Data - the block's input; a new input - an agreement change ("Order of creating and changing code", item 4). A different behavior - a new shared block of the same topic and a line in the list. Not a switch in the old one and not its own technical code in the module |
| Similar business logic is needed by two modules | One rule that changes together, or the rules coincide now but change for different reasons? | One rule - one owner, the second module takes it through its door. Different reasons - each module has its own block: the decision before the code, coordinate with the Tech Lead; an accepted repeat - into the list of accepted repeats, the script skips it |
| The same order of calls in two modules | One rule that changes together, or different reasons? | Together - one owner, the second module through the door or an event. Different reasons - its own sub-connector in each module: the decision before the code, coordinate with the Tech Lead; the repeat - into the list of accepted repeats |
| A topic file is larger than the norm or will be after the edit | Which blocks together are one subtopic? | The subtopic in whole blocks - into a new file with the subtopic's name, update the list (decided by the Developer and the Tech Lead). No subtopics - a report to the Tech Lead with the list of blocks, the subtopic is chosen by them. An exception from the norm - only when the file has one block |
| Business meaning asks to go into a shared block ("if this is such a record, then…") | - | This is module logic - into the module; the shared block gets only technical data |

### Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| You copy code instead of moving it out, or fix one of the copies | Copies are edited separately, an error is fixed in one - it remains in the other | A separate block, both places call it |
| You change a copy (names, order of lines) so that the script does not find it | The copy remains, only hidden: an error is fixed in one, it remains in the other | Moving out or a coordinated repeat |
| A module reads the log or cache of a shared block as its own state | The log becomes the module's second database: an edit of the log format breaks the module | State - the module's data |
| You set up a second mechanism next to an existing shared block | Two technical mechanisms for one thing: one is edited, half of the calls break | Call the existing one |
| You put business meaning into a shared block | All modules depend on the logic of one; an edit for one breaks the others | Into the module |
| You move into a shared block business logic that is similar in two modules | The modules grow together through the common piece, they cannot be changed separately | One owner and a door, or its own block in each module |
| You call a module from a shared block | The shared block depends on the module, all modules - through it on each other | The module calls the shared block, not the other way round |

### Check

Script: search for code copies - a new copy does not pass; a shared block does not call modules, does not mention the names of their entities and does not receive functions to the input; a shared block does not read a module's library; a decision block does not call a shared block that goes outside.

Checker: there is no business meaning and no switches in a shared block; technical code is taken from the list, not set up a second time; the edit did not go into one of the copies; each new piece with its own phrase is compared by the copy measure and the comparison base.

> As in the project: [shared blocks folder, files by topic, list file (shared blocks with their kind, accepted repeats), where the code map is and with which tool it is assembled (`team/tools/code-map.md`)]
