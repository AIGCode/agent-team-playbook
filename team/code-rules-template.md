# Code writing rules of <project>

**Read by the Developer before any creation or change of code, by the Checker - when checking an edit, by the Architect - on a module boundary and when checking an edit of the rules.**

[1-2 sentences about the project: the language, what applications it consists of, where in the code the modules, shared blocks, libraries and entry points lie, whether there is a check script.]

What the rules are for: parts of the code do not grow a beard when new things build up in them.

The rules below are common to a project in any language and go into the project's rules as is. Filled in for the project are the "> As in the project: [...]" places - how the rule looks in the project's code. A filled-in sample - `team/code-rules-example.md`.

In the project the rules are split into parts, like an interaction document longer than 200 lines (`team/workflow.md`, "Rules"): the main file `<project>/CODE_RULES.md` is the entry point ("How to read", "Order of creating and changing code", "Terms", "Thresholds", "Open questions"), the other sections - each in its own file next to it, the file name - in "How to read". A reference to a rule of a part - to its file, for example `<project>/CODE_RULES_SHARED.md`, "Copy measure"; between the parts - by the section name.

---

## How to read

| Section | File in the project | When to read |
|---|---|---|
| "Order of creating and changing code", "Terms", "Thresholds" | `CODE_RULES.md` | Before any creation or change of code - always, first |
| "1. Module" | `CODE_RULES_MODULE.md` | You create or change a module: a door, an event, the module's data, a new business area |
| "2. Block" | `CODE_RULES_BLOCK.md` | You create or change a block |
| "3. Connector" | `CODE_RULES_CONNECTOR.md` | You create or change a connector: a new connector, a new flow, a new step, a split of a connector |
| "4. Library" | `CODE_RULES_LIBRARY.md` | You create or change settings or lookups; you write into the code a value that someone may want to change |
| "5. Shared block and repeats" | `CODE_RULES_SHARED.md` | Code is needed a second time; technical code is needed (connection, log, login); you create or change a shared block |
| "6. Design rules" | `CODE_RULES_DESIGN.md` | You create or change an action block, a flow or a log |
| "New element or an edit of the rules" | `CODE_RULES_EDIT.md` | The Tech Lead adds to or changes these rules, the Architect checks the edit |

## Order of creating and changing code

A beard is not searched for later - it is not let in at the moment code is created or changed. The order is the same for all elements:

1. **Before the code.** Name the elements you create or change, and go through "How it is built", "How it grows" and "Not allowed" in their sections.
2. **"Not allowed" has triggered or "How it grows" requires restructuring - stop.** "Not allowed" has also triggered when the violation is already in the code you touch: nothing is added on top of it.
3. **Restructuring - per the "The root, not on top" rule** (`team/architecture-canon.md`, "The root, not on top"); the new goes into what has already been fixed.
4. **The element's agreement changes - first coordinate** with the Tech Lead through the report, then change: others rely on the agreement.
5. **A threshold is not bypassed.** Shortening lines or gluing code together for the sake of a threshold is not allowed - split per the element's rules.
6. **Who checks.** The Developer - before the code. The script (the project's linter, `team/tools/linter.md`) - on every code change, what can be counted (the element's "Check" section); no script - the Checker looks at this. The Checker - after: what the script does not count, and that the restructuring went before the code, not on top.

## Terms

- **Beard (mixed responsibilities)** - different tasks or links are mixed in one element: an edit of one breaks another.
- **Module** - a business area of the application with its own data. Only it writes and reads them directly; with other modules it talks through a door or an event.
- **Module index** - the list of the module's blocks and flows that the script assembles from the headers of their files: the blocks' phrases, the flows "launch → result". Not written by hand.
- **Door** - a short list of what the module gives to others. Everything that is not in the door is hidden.
- **Event** - a module's message about what has happened. The module does not know who listens to it.
- **Listener** - a flow in a module's connector that is launched by an event of another module.
- **Block** - one logic with its own input and output; in code - an entry function with its internal functions.
- **Decision block** - only thinks: received data, returned an answer. Does not go outside.
- **Action block** - only goes outside: read, write, send. Decides nothing.
- **Connector** - manages the data flows between the blocks of its module and shared blocks: calls blocks in order, passes the output of one into the input of another. Itself decides nothing and does nothing.
- **Flow** - the path of data inside a connector from the launch to the result: what launches it, which steps in order, how it ends. Other data over the same steps - the same flow.
- **Entry point** - a place where the application launches flows: on a schedule, an external signal, a user request or an event (per the subscription list). Itself decides nothing.
- **Step** - one call of a block or a sub-connector in a flow.
- **Sub-connector** - a piece of a flow moved out separately; the flow calls it in one step.
- **Library** - values that a person changes during setup without touching the logic: settings, lookups. Without logic.
- **Shared block** - a block outside the modules, used by all. Only technical code, without business meaning.
- **Element's agreement** - what others rely on: the input and output of a block and a sub-connector, the purpose, the door and the events of a module, the launch and the result of a flow, a library key (name, meaning, unit).
- **Restructuring** - a change of an element's structure (a split, moving a part out) as a separate step before the code.
- **Threshold** - a norm of size or complexity (lines in a file, steps in a flow); above it, the element is reconsidered.

## Thresholds

Function length and the file norm - per the Developer role (`team/roles/developer.md`, "Code"). In addition: function complexity (McCabe) - up to 15; a file over 300 lines - the red zone; steps in a flow - no more than 15. Why: in a small file and a short function AI works well, and above the threshold the element is reconsidered before a beard has grown.

> As in the project: [what measures function complexity]

---

## 1. Module

**What it is.** A business area of the application: its own data, its own blocks and connectors.

**Why.** A new module is connected without touching the old ones. An edit inside a module breaks no one.

### How it is built

- A module's purpose is one phrase without "and", it names the area, not a general word (for example, "data", "processing"): an "and" hides under a general word. Something new that does not fit into it - not into this module.
- In code, a module is its own folder with a list file; the door - the functions of this file, a neighbor calls them as a step of its connector. A door function only launches a flow of its module and returns its result: it does not decide itself, does not read the storage. Otherwise decisions and switches pile up in the door for every neighbor.
- There are walls between modules: a module does not touch other modules' blocks, connectors and data. Otherwise a neighbor's edit breaks you, and the modules cannot be changed separately.
- A module is the owner of its data: only it writes and reads them directly. Others ask through the door. Then the data format changes without breaking the neighbors.
- A module has one door - a short list. The door's answer is the module's own format, the fields are named in the door, not storage rows: the storage changes, the answer does not. Everything that is not in the door is hidden and changes freely.
- A module lists in one place its purpose, its data, its library, the door, its events and its subscriptions to others' events. Otherwise "others' data" and "bypassing the door" cannot be checked.
- The module's blocks and flows are visible in the module index; the list of blocks is not kept by hand: the file headers and a second list will diverge.
- Two ways of communication: ask through the door - when the answer is needed now; listen to an event - when something has happened and no answer is awaited. The module does not know who listens to its events.
- An event is a fact from the announcer's area (for example, "order paid"): what happened and with which record. The rest the listener asks through the door. Otherwise the event becomes a second door.
- A new reaction to an event is a new listener in the module that needs it. The module that announces the event is not touched.
- An event is the same launch of a flow as a schedule or an external signal: the application's entry point launches listener flows per the subscription list. The subscription - a line in the list - is added by the listener module. A listener's error does not go back to the announcer.
- A module has no line threshold: it consists of blocks and connectors, the thresholds are theirs.

### How it grows

Restructuring - before the code, per "Order of creating and changing code" (item 3).

| Something new arrives | Check | Do |
|---|---|---|
| A new business area | Does it fit into the purpose phrase of an existing module? | Yes - into that module. No - a new module, not a section of the old one |
| For the new to fit, the purpose phrase needs to be widened | - | Stop: an agreement change ("Order of creating and changing code", item 4); usually the answer is a new module |
| Work is needed on events or data of many modules (for example, notifications, a summary) | - | This is its own module: listeners of events, data - through doors |
| A module needs a neighbor's data or work | Is it in the neighbor's door? | It is - through the door. It is not - a line in the neighbor's door, edited by its owner (an agreement change). Technical code without business meaning - not a door, but a shared block ("5. Shared block and repeats") |
| Need to react to what has happened at a neighbor | Does the neighbor announce such an event? | Yes - a listener in your own module. No - the neighbor adds an event about what has happened at it (an agreement change); what to do about it is decided by the listener |
| The event's data is not enough for the listener | - | Ask through the door; an event is not widened for one listener |
| A neighbor needs something from us | Whose data is it by nature? | Ours - a line in our door. The neighbor's - it becomes the owner: the data moves to it - a boundary change (the row below) |
| An edit of one module requires an edit of another | Does the piece change together with its own or with others'? | The boundary is drawn wrong: stop, the piece moves to where it changes together with its own. This is an agreement change of both modules: stop and a report to the Tech Lead, the boundary is decided by the Architect with the user |
| Need to write in two modules together (all or nothing) | - | The boundary is drawn wrong - as in the row above. Not one write over others' data and not a connection through the door |
| Two modules constantly ask each other or answer each other's events with events | - | The same: this is one module, or a piece lies in the wrong place |
| The door grows for every new need of a neighbor | Does the line give out our data or do the neighbor's work? | The neighbor's work - goes to it. The neighbor's data - it becomes the owner (a boundary change, the row above) |

### Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| You take others' data, block or connector directly | The wall disappears: a neighbor's edit breaks you, its data cannot be changed | Through the neighbor's door or event |
| You set up a second door so as not to touch the first | The module's agreement spreads across places, the neighbors do not know what they are allowed | A line in the single door - an agreement change |
| The module itself calls those interested in its event | The module knows all listeners; a new listener - an edit of the module, the links grow | Announce an event; listeners in their own modules |
| You name an event by the listener's need (for example, "send", "recalculate") | The announcer knows the listeners, the list of events grows for each one | An event - a fact of the announcer's area |
| You wait for an answer through an event | A hidden call: the order is not visible, the answer may not come | The door |
| You add a new business area as a section into an old module | The module accumulates different areas, there is no wall inside - an edit of one breaks another | A new module |
| You give out storage rows through the door as they are | The neighbors depend on the storage, an edit of the storage breaks them | The door's answer - fields named in the door |
| You widen the door for data that is by nature someone else's | The door grows, the owner of the data is unclear, two write the same thing | The owner - the one whose data it is |
| You silently change a door or an event, including adding a field of an answer or of an event | Everyone who asks or listens breaks | Coordinate before the code ("Order of creating and changing code", item 4) |

### Check

Script: a module does not call others' blocks and connectors and does not read others' data bypassing the door (per the module's list); a door function only calls a flow of its own module.

Checker: the new fits into the purpose phrase of its module, the phrase was not silently widened; the door's answer - the door's fields, not storage rows; the door is one and has not grown for others' data; an event is a fact and does not wait for an answer; a change of a door or an event is coordinated.

> As in the project: [how a module looks in code: folder, list file, door, events, subscriptions; where the module index is and what assembles it; where the entry point's subscription list is]

---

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

---

## 3. Connector

**What it is.** Joins the blocks of its module and shared blocks: calls them in order, passes the output of one block into the input of another. Holds several flows between these blocks. Itself decides nothing and does nothing - the blocks do this.

**Why.** The order of work is visible in one place, and the work itself - in the blocks.

### How it is built

- A connector decides nothing. An "if" is needed - this is a decision block, the connector follows its answer: a table "answer → sub-connector", one entry per answer, not a chain of "if"s.
- Order is not a decision: stopping a flow when a step has returned an error, and repeating steps for each element of a list - a connector may. Choosing by the data where to go next - it may not: this is a decision block. Otherwise "if"s return to the connector in the guise of order. Retrying a step on an error is part of the action block; what to do with an element's error other than stopping (skip, notify) - the decision block's answer; the log - a step of the flow, a call of the shared log block.
- The header of the connector file: what connector this is, which blocks it manages, the group feature of its flows (a common launch, result or blocks) and the list of its flows - a line per flow: launch → result.
- Each flow is a separate function. Before it, a comment: the flow's name and "launch → result" - a specific launch and a specific result: what exactly became of what, not a general verb ("processed", "prepared").
- A sub-connector - in the file of the connector that calls it. Needed by the flows of two connectors of the module - into a separate sub-connectors file of the module, both call it from there. No copy is made.
- Flows do not mix: they do not take data from each other, do not insert steps into another flow, do not put an "if" inside another. There is more code because of this - that is the normal price.
- A step takes data only from the input of its flow or from the output of its steps. A step has no other sources.
- A connector belongs to one module and does not get into another module. With a neighbor - through the door or an event.
- File size and the number of steps in a flow - "Thresholds".

### How it grows

Each new flow or new step of a flow is checked before it is written: does it continue one of the connector's flows, or is it a new flow. Restructuring (splitting the connector, a sub-connector) - before the code, per "Order of creating and changing code" (item 3).

| Something new arrives | Check | Do |
|---|---|---|
| A new block in a flow | Does it change the launch or the result from the flow's comment? | No - a new step of the flow. Yes - it is a new flow (the row below) |
| A new flow (a different launch or a different result) | The group feature of which connector of the module does it share? | A separate piece in this connector with its own comment and a line in the header's list. The existing flows are not touched. Similar to an existing one - still separate |
| A piece is needed by two flows | - | The piece - into a sub-connector, both flows call it whole |
| One flow needs a shared sub-connector a bit differently | - | Not a flag and not an "if" in the shared one: for this flow - its own sub-connector or its own step before or after the shared one. The shared one is not touched |
| An "if" is needed | Is there a decision block that gives the answer? | The decision - into a decision block. A branch with its own work - its own sub-connector; the connector follows the answer |
| Several steps in a row serve one subtask | - | The subtask's steps - into a sub-connector, the main one calls it in one step |
| A step needs data that is neither at the flow's input nor at its steps | Is it data of its own flow, of a neighboring one or of another module? | Its own - add a step that gets it. A neighboring flow's - do not take it from it, get it with your own step. Another module's - through the door or an event |
| A step needs work or data of another module | - | Through the door of that module |
| Need to react to what has happened in another module | - | A new listener flow of its event in this connector ("1. Module") |
| The steps in a flow have exceeded the threshold | Which steps together serve one subtask? | Split by subtasks into sub-connectors |
| The connector file is larger than the norm or will become larger after the edit | Which group of flows can be moved? | It can - the split as the first step, before the code (decided by the Developer and the Tech Lead, the user is not asked): a group of flows with a common feature (a common launch, a common result, common blocks or sub-connectors) is moved to a new connector whole, not one flow at a time. Sub-connectors called only by the moved flows move with them; those shared with the remaining ones - into the module's sub-connectors file. The flows' code is not rewritten, a flow is not cut in half. No feature, or the group comes out of one flow - a report to the Tech Lead with the list of flows, the group is chosen by them. The file is bloated by the sub-connectors of one flow - they go into the module's sub-connectors file. An exception from the norm - only when there is one flow and there is nothing to move into sub-connectors |
| The connector file is in the red zone | - | Every change of this file starts with a report about it |
| A new module | - | Its own connector; another's is not widened |
| For the new to fit, the launch or the result of a flow needs to be rewritten | Is the old result still needed? | Yes - a new flow next to it. No - an agreement change: replacing the flow is coordinated with the Tech Lead ("Order of creating and changing code", item 4); two flows on one launch with one meaning are not set up |

### Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| You add an "if" to a connector | The decision is smeared between the connector and the blocks, it cannot be checked separately; each new case - one more "if" | The decision - into a decision block, the branches - sub-connectors |
| You mix flows: take data from a neighboring one, insert a step into another, put an "if" inside another, call another flow as a step, add a flag for one flow into a shared sub-connector | The flows grow together: an edit of one breaks another, where one ends and the other begins is not visible, they can no longer be separated | Each flow - a separate piece with its own comment; the common part - into a sub-connector |
| A step takes data not from the input and not from the steps of its flow | A hidden link: from the connector it is not visible where the data comes from, an edit elsewhere breaks the step | Data - through the flow's input or a separate step |
| You call a block of another module or widen another's connector | The wall between modules disappears: a neighbor's edit breaks yours, yours - theirs | Through the neighbor's door or event; a module has its own connector |
| You rewrite the launch or the result of a flow so that the new fits | The flow stops being responsible for one thing - a beard begins | A new flow or coordinate with the Tech Lead |
| You move one flow into a new connector so as not to touch the others | After a couple of edits - a connector per flow: the order of work is again scattered across files | A split - by a group of flows with a common feature |
| You repeat an action block for each element of a list when the service accepts a batch | Hundreds of requests instead of one: the flow is slow and runs into the service's limit | In a batch in one step ("6. Design rules", rule 3) |
| You bypass the threshold: squeeze lines, glue flows or steps, remove the flows' comments, declare an exception when flows can be moved | The threshold is formally passed, but the connector is just as overloaded; without comments the next split by moving can no longer be done | File - a split by moving a group of flows into a new connector; steps - sub-connectors by subtasks |

### Check

Script: there are no conditions in the connector code except the stop on an error (the form of the stop - "As in the project"); a connector file larger than the norm - a "reconsider" warning, in the red zone - on every run; the number of steps in a flow is not above the threshold; the connector does not call other modules; each flow has a separate function, a comment and a line in the header's list; a flow does not read the variables of another flow and does not call another flow; a changed flow comment or list line - an "agreement change?" warning.

Checker: a new step does not change the launch and the result of its flow; the flows are not mixed; the steps' data comes only from the input and from the steps of their flow; the split went by moving a group of flows, without rewriting; an action block is not repeated per element when the service accepts a batch; the restructuring went before the code, not on top.

> As in the project: [connector file and its header, flow function and the comment above it, the module's sub-connectors file, the form of the stop on an error]

---

## 4. Library

**What it is.** Values that a person changes during setup without touching the logic: settings, lookups. Only values, without logic.

**Why.** A value changes in one place, and the logic is not touched.

### How it is built

- Into the library goes what is changed without editing the logic (for example, periods, thresholds, addresses, frequencies), and what will be different for another installation of the application (`team/architecture-canon.md`, "The mechanism, not the installation values"). A value nobody changes is a named constant in the code, not a setting "just in case".
- A block does not keep such values as a literal in the code. A decision block gets the value to the input: the library is read by an action block as a connector step - only the file of its own module or of the shared library. To the block's input - the needed values by keys, not the whole set of settings: otherwise the block imperceptibly takes others'. Then the decision still does not go outside.
- A kind is a group of values with a common meaning (for example, periods, addresses, limits). In each library (of a module or the shared one) one kind - one file. The list of files - in one place. Then a value is found without going through everything.
- A value of one module - in the library of that module; the shared library - for what several modules and shared blocks need. Otherwise the shared one grows with others' values.
- A lookup is a value by one key; a "key → handler" map is also a lookup (a new variant - a new entry). A default answer, several conditions, "as for another entry" - already a decision rule: a decision block's table.
- Who writes: a person in a settings file - library. The application writes (including on a person's command through the interface) - this is data: business data - at the owner module, technical data (for example, cache, log) - at the shared block.
- Secrets - separately from the library: everyone reads the library, a secret - not.
- A file larger than the norm - reconsider whether kinds are mixed; one kind cannot be split - an exception from the norm and a report.

### How it grows

Restructuring - before the code, per "Order of creating and changing code" (item 3).

| Something new arrives | Check | Do |
|---|---|---|
| A new value | Is it changed without editing the logic, or is it different for another installation? | No - a named constant in the code. Yes - into the file of its kind |
| A new value is a secret (for example, a key, a password, a token) | - | Into the secrets file, not into the library |
| The value does not fit any kind | - | Into the module's general settings file. A new kind file - only with the Tech Lead |
| A group of values with a common meaning has accumulated in the general settings file | - | A new kind: the group is moved whole, with the Tech Lead (an agreement change) |
| A value is needed in a new place in the code | Is it already in the library? | Take it from there, through the block's input; do not copy it into the code |
| A value needs to be changed, but it is written into the code | - | First move it into the library as a separate step, then change it in one place. A value from a decision block becomes its input - an agreement change of the block |
| A value asks to be a behavior switch (on/off, mode) | - | This is a choice between cases: the value - to the input of a decision block, its answer chooses the block |
| A condition, a calculation or a default answer asks to go into a lookup | - | The rule - into a decision block's table; values by key stay in the library |
| The application starts writing the value | - | This is data: business data - at the owner module, technical data - at the shared block |
| A module's setting is needed by a second module | Is it a common value, or does each have its own? | Common - into the shared library. A value of the first module's area - the second takes it through its door. One name, different values - two settings, each module has its own |
| A key, the meaning or the unit of a value changes, a key moves to another file | Who takes it? | An agreement change: coordinate ("Order of creating and changing code", item 4). A new unit - a new key |

### Not allowed

| If you do this | What breaks | Do this instead |
|---|---|---|
| You write a value directly into the code or write one value in two places | The values diverge, which one is correct is unknown | One place in the library, the others take it from there |
| You put a condition or a calculation into the library | Logic is hidden in the settings: not visible, not checked as a block | A decision block |
| You set up a flag and an "if" on it in a block | A block switch hidden in the settings: each mode - one more branch | A decision block's answer, a branch with its own work - its own block |
| A decision block reads a library file itself | The decision goes outside, it cannot be checked without files | The value to the input |
| You write into the library what the application writes | Settings and data are mixed: the work overwrites a setting, a person - data | Data - at the owner module |
| You set up a new kind for one value | A file per value: the list grows, the value is again searched for by going through everything | A kind - a group of values with a common meaning |
| You put one module's setting into the shared library | The shared library grows with others' values, the module's wall is leaky | The setting - at the module |

### Check

Script: in library files there are no functions and conditions; a decision block does not read files; a module does not read another module's library; in library files there are no keys with secret names; a string in the code that is already in the library - a violation, the same number - a warning (numbers coincide by chance); an address, a path, a mail or a number other than 0 and 1 without a constant name - an "into the library?" warning.

Checker: a new value is not a constant "just in case" and fits into its kind; it is not application data; a flag has not become a switch; one module's setting has not gone into the shared library.

> As in the project: [where the files of the module's library and of the shared one are, the format of a kind file, where the list of files is, who reads the library, where secrets are kept]

---

## 5. Shared block and repeats

**What it is.** A block outside the modules, used by all: for example, send a request to an external service, write a log line, check a user's right. Only technical code, without business meaning. Here too - the repeat rule: code that is needed a second time.

**Why.** Code that is needed in several places lives in one place.

### How it is built

- A shared block is a block: its rules are in "2. Block". Here only what distinguishes it.
- Code is needed a second time - stop: it is moved into a separate block (who calls it - the row "Code is needed a second time" below). A copy within the application is forbidden: copies are edited separately, and they diverge.
- **Copy measure.** A copy is a piece of code with the same phrase as one that already exists in another place of the application. A piece's phrase is what it decides or does: a rule, a formula, a list, a parsing step (like a block's phrase, "2. Block"). The measure is the same for the one who writes code and the one who checks: name a change at which both places would have to be changed the same way. Named it - a copy; the places change for different reasons - not a copy. The size of the piece does not change the measure: a one-expression formula can be a copy, and three similar lines - not.
  - Not a copy - what is not changed by us: a language device without its own phrase (for example, a loop, a comparison, a call of a standard function) and a fact of someone else's specification (for example, the grammar of a language, a function's signature, the order of its arguments).
  - The comparison base is also one: new code is compared with itself (the whole edit) and with the catalog - the application's code map (blocks with phrases) and the list of shared blocks. The insides of old functions are not part of the base: going through them by eye cannot be done reliably.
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
| Similar business logic is needed by two modules | One rule that changes together, or the rules coincide now but change for different reasons? | One rule - one owner, the second module takes it through its door. Different reasons - each module has its own block: the decision before the code, coordinate with the Tech Lead; an accepted repeat - into the list of accepted ones, the script skips it |
| The same order of calls in two modules | One rule that changes together, or different reasons? | Together - one owner, the second module through the door or an event. Different reasons - its own sub-connector in each module: the decision before the code, coordinate with the Tech Lead; the repeat - into the list of accepted ones |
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

> As in the project: [shared blocks folder, files by topic, list file (shared blocks with their kind, accepted repeats), where the code map is and what assembles it]

---

## 6. Design rules

Six places where code written by AI breaks unnoticed by the functional specification and the tests. The Developer writes per the rules below; what can be counted is double-checked by the script, the rest - by the Checker.

### 1. A repeated launch does not breed duplicates (idempotency)

A flow can fall over in the middle and be launched again. Each write or send to the outside world rests on a unique operation key (for example, a record number, an event hash): before the write, a check - an operation with this key has already been done - skip or update, not create a new one. Why: otherwise a restart from the beginning creates duplicate records and repeated notifications.

> As in the project: [the operation key and where it is marked that the operation is done]

### 2. Related writes - all or nothing (transaction)

Related writes of one step into several tables inside one module - in one transaction: any part fails - the database rolls back all changes. Why: otherwise a failure on the last table leaves the first ones half-written. Writing into two modules together - "1. Module", "How it grows".

> As in the project: [how a transaction is opened and which writes are in it]

### 3. A batch instead of a request per element (N+1)

In a loop over one element - only decision blocks: they do not go outside and work instantly. An action block takes the list whole in one connector step and makes one batch request to the database or the service; one element at a time - only a service that does not accept batches. Why: a hundred elements one at a time - a hundred network requests instead of one, the flow is hundreds of times slower and runs into the service's limit.

> As in the project: [how an action block takes a batch]

### 4. External service limits (queues)

External services limit the number of requests per second or minute. Mass operations and heavy exchanges with external services go through a background queue: the flow puts jobs into the queue, the handler processes them in small portions with a pause and retries on a temporary failure of the service. Why: a direct flow on a large volume runs into the limit (the answer "too many requests") or into the server timeout and fails.

> As in the project: [queue, handler, portion, pause, retries]

### 5. A file - as a stream, not whole in memory (streaming)

An action block passes a file as a stream, in chunks of a few kilobytes: the read stream is immediately redirected into the write stream, the file is not loaded into memory whole. Why: on a large file or with several flows at once, memory runs out, and the server falls over.

> As in the project: [how files are passed, chunk size]

### 6. The log shows violations without reading the code (observability)

The shared log block itself writes three metrics on each flow launch: the execution time of the flow and its steps (ms), peak memory (MB), an external calls counter - how many times per run the flow went to the database and external services. Why: an anomaly in the numbers (for example, a hundred database requests in one launch or a memory jump) shows the step where a loop with requests is written or streaming is forgotten - without reading the code.

> As in the project: [where the log is, how the metrics are counted, what counts as an anomaly]

---

## New element or an edit of the rules

Written by the Tech Lead. The goal is a text by which an agent creating or changing an element does not pile up a beard, neither directly nor by a short bypass; the text is not ready while the check finds paths to a beard.

- **Element section:** "What it is" (1-2 lines, without definitions from "Terms"), "Why" (1 line), "How it is built", "How it grows" (the main part: each event of growth - a row), "Not allowed" (including bypasses of the threshold and short paths found by the check), "Check" (script - what can be counted, Checker - what the script does not see), the "As in the project" place (how the rule looks in the project's code). A new element - its own part next to `CODE_RULES.md` and a line in "How to read". "How it grows" - an action on an event: something new arrives - the Developer takes specific steps. "Not allowed" - a state the element is not brought to, and what breaks.
- **Text yardstick** (common; an element also has its own provisions from the user's words): the element does not grow a beard when new things build up in it; the text is short but complete - read it and carried it out; without history and references to sources; thresholds - common, from "Thresholds"; each rule has a goal or a row in "Not allowed" with a consequence - a bare prohibition does not work; each row of "How it grows" - event → check → action, executable without guessing; restructuring - per "The root, not on top", the order is not retold but given by a reference; a new term - in one line in "Terms", one concept - one word in all sections; there are no examples from existing applications in the text of the rules (the "As in the project" places are filled in with the project's code); what makes the team follow the rule (script, roles, tasks) - in their documents, not here. A rule that is not in the user's words - into "Open questions", not silently.
- **Check - by the Architect** as a separate mission per element, fresh for each round: the previous one looks at what was fixed with the author's eyes. In the task - only the yardstick, without the Tech Lead's opinions. The Architect looks for: whether the yardstick is met; at least five growth situations, among them - where the agent's shortest path violates a rule; discrepancies with the architecture canon (`team/architecture-canon.md`) and the project's `PATTERNS.md`; for each hole - a pointwise proposal.
- **A finding is not taken on faith:** play out what the agent will do by the text and where the beard is; unrealistic - the reason in one line to the user. Common to all elements - into "Order of creating and changing code" or "Terms". Close it with the shortest text that removes the path to a beard; a rule of your own that is not in the user's words - into "My initiative". A question to the user - only about the element's model (what it is allowed, what it is not) or its control, with context: what the problem is, what breaks, options, a recommendation. Code and the split of files are decided by the Developer and the Tech Lead.
- **Rounds:** pointwise edits, the structure is not rebuilt; after the edits - a new round of the Architect, until they give a PASS. After the third round without a PASS - stop: to the user, what remains and why it does not close.
- **After PASS:** comparison with the other sections (no contradictions and repeats, "How to read" is correct) and briefly to the user: the verdict, how many rounds, what was closed without them (with a rollback), the size, questions, if any remain.

---

## Open questions (not rules)

Each one is decided by the user.

[...]
