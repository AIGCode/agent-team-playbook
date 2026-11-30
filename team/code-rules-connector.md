# Code writing rules of <project>: connector

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_CONNECTOR.md`.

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
