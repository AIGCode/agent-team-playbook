# Code writing rules of <project>: module

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_MODULE.md`.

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

> As in the project: [how a module looks in code: folder, list file, door, events, subscriptions; where the module index is and with which code map tool it is assembled (`team/tools/code-map.md`); where the entry point's subscription list is]
