[English](CODE_IDEOLOGY.md) · [Українська](CODE_IDEOLOGY.uk.md) · [Deutsch](CODE_IDEOLOGY.de.md)

# How code is built here and why

While the projects were small, the code worked stably for months, and the question "how to build it" did not come up. On a large project I ran into spaghetti code; for myself I call it a beard. Different tasks and links are mixed in one place, and an edit of one breaks another. When a new block needs to be built into a function that already works, there is nowhere to connect it: there are no connection points, there is scattered code where one and the same thing is written in several places.

Tools do not cure this. I had to change the very way of building code.

## The idea

The application is laid out into layers. Each layer has one responsibility and a ban on someone else's. There is nowhere to mix them, because every piece of code is assigned its place in advance.

A beard is not searched for later. It is not let in at the moment code is written or changed.

## The chain: what depends on what

```text
Architecture: what the application is assembled from (modules, their doors, events)
   there is no logic in it, so a beard has nowhere to settle there
↓
Functional specification: what the application does in each case
   tables "case → what should come out"; the result, not the logic
   logic is written only in code, the code is built by the rows of the tables
↓
Module: a business area with its own data
   walls: does not touch others' blocks and data; outwards - one door and events
   → an edit inside a module does not break the neighbors
↓
Connector: the order of work inside a module
   calls blocks in turn, passes the output of one into the input of another
   itself decides nothing and does nothing; the flows do not mix with each other
   → all links are visible in one place, not hidden inside functions
↓
Block: one logic, one phrase without "and"
   ├─ decision block: only thinks, does not go outside
   └─ action block: only goes outside, decides nothing
   a block does not call a block; a new case - a new block, not a branch and not a flag
   → a block changes separately, the neighbors do not notice it
↓
Library: values that a person changes, without logic
Shared block: technical code for everyone, without business meaning
   → a value and technical code live in one place
```

For every layer it is written down in advance how it grows: for every "something new arrives" there is an answer where to put it, and what breaks if it is put otherwise. A ban has triggered - stop: first restructuring as a separate step, then the new goes into what has been fixed. Nothing is built on top of a problem: neither copies nor patches.

## Why code is rarely written this way

This way there are more layers, more files and more lines. A developer remembers their project, and it is easier for them to write shorter:

- in one place of the code both make a decision and go straight to the database or an external service;
- for a new case, add a condition to what already works instead of creating something new;
- move identical code to a shared place not right away, but once it has repeated several times;
- take the data they need from a neighboring part of the application directly;
- not move the order of work out separately: one function calls the next one itself.

It is convenient for a person: less code, a faster result, and they remember where everything is.

AI does not remember the project. In every session it reads the code again and sees only a part of it. Short code where everything is connected inside it edits blindly and touches what is next to it. A layer with one task can be fixed without knowing the rest. The number of layers does not get in AI's way. Repeats do.

## Who holds this

**The code map.** It appeared when it became visible: layers without a beard can still spread with copies. The map is an inventory of all the application's blocks and flows with their purpose. It is assembled and updated by a script from the file headers, not by AI: that is 0 tokens. The developer opens it before writing code:

- such a function already exists - they call it, and do not write a second one;
- there is a similar one - they do not glue onto it, but look at whether to lay out the existing one so that the two do not get in each other's way.

Saving context on search is also a benefit of the map, but a second and weak one. The main thing - there are no extra clones, and it is visible what can be simplified.

**The team.**

- **The Developer** names, before the code, the layers they touch and goes through their rules.
- **The linter** counts by machine what can be counted: a decision does not go outside, a block does not call a block, there is no "if" in a connector, there are no copies.
- **The Beard Hunter** judges where a sign can be false: reviews the linter's warnings and checks new code for a repeat.
- **The Checker** looks at what the machine does not count.

The map, the linter and the Hunter are only tools. They check that the way of building code is followed, and do not replace it themselves.

## Where it lies

- Code writing rules - `team/code-rules-template.md` (the entry) and its parts next to it, a filled-in example - `team/code-rules-example.md`.
- "The root, not on top" - `team/architecture-canon.md`, section 9.
- Functional specification - `team/functional-spec-template.md`.
- The linter, the lock, the code map - `team/tools/`.
- The Beard Hunter - `team/roles/beard-hunter.md`.
