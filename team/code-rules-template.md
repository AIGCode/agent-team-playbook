# Code writing rules of <project>

**Read by the Developer before any creation or change of code, by the Checker - when checking an edit, by the Architect - on a module boundary and when checking an edit of the rules.**

[1-2 sentences about the project: the language, what applications it consists of, where in the code the modules, shared blocks, libraries and entry points lie, whether there is a check script.]

What the rules are for: parts of the code do not grow a beard when new things build up in them.

The rules of the blank form are common to a project in any language and go into the project's rules as is. Filled in for the project are the "> As in the project: [...]" places - how the rule looks in the project's code. A filled-in sample - `team/code-rules-example.md`.

The blank form lies in parts, and the rules lie in parts in the project the same way: this file is the entry ("How to read", "Order of creating and changing code", "Terms", "Thresholds", "Open questions"), in the project it becomes `<project>/CODE_RULES.md`; each other section is its own file of the blank form and its own file of the project next to the entry, the names - in "How to read" (the "Blank form file" column is not carried over into the project). A reference to a rule of a part - to its file, for example `<project>/CODE_RULES_SHARED.md`, "Copy measure"; between the parts - by the section name.

---

## How to read

| Section | Blank form file | File in the project | When to read |
|---|---|---|---|
| "Order of creating and changing code", "Terms", "Thresholds" | `team/code-rules-template.md` | `CODE_RULES.md` | Before any creation or change of code - always, first |
| "1. Module" | `team/code-rules-module.md` | `CODE_RULES_MODULE.md` | You create or change a module: a door, an event, the module's data, a new business area |
| "2. Block" | `team/code-rules-block.md` | `CODE_RULES_BLOCK.md` | You create or change a block |
| "3. Connector" | `team/code-rules-connector.md` | `CODE_RULES_CONNECTOR.md` | You create or change a connector: a new connector, a new flow, a new step, a split of a connector |
| "4. Library" | `team/code-rules-library.md` | `CODE_RULES_LIBRARY.md` | You create or change settings or lookups; you write into the code a value that someone may want to change |
| "5. Shared block and repeats" | `team/code-rules-shared.md` | `CODE_RULES_SHARED.md` | Code is needed a second time; technical code is needed (connection, log, login); you create or change a shared block |
| "6. Design rules" | `team/code-rules-design.md` | `CODE_RULES_DESIGN.md` | You create or change an action block, a flow or a log |
| "New element or an edit of the rules" | `team/code-rules-edit.md` | `CODE_RULES_EDIT.md` | The Tech Lead adds to or changes these rules, the Architect checks the edit |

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
- **Module index** - the list of the module's blocks and flows that the code map tool (`team/tools/code-map.md`) assembles from the headers of their files: the blocks' phrases, the flows "launch → result". Not written by hand.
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

## Open questions (not rules)

Each one is decided by the user.

[...]
