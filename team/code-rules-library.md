# Code writing rules of <project>: library

A part of the code writing rules: read together with the entry - "Order of creating and changing code", "Terms", "Thresholds" (in the framework - `team/code-rules-template.md`, in the project - `<project>/CODE_RULES.md`). In the project this file is `<project>/CODE_RULES_LIBRARY.md`.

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
