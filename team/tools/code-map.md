# Tool: the code map

The code map is an inventory of the application that a script assembles from the headers of its code files: for each module - the rows of its list (purpose, door, data, library, events, subscriptions) and the module index - blocks with phrases and flows "launch → result"; at the end - the shared blocks. The module index is part of the map, it has no separate file. The words "module", "block", "flow", "door", "module index" - from the code writing rules (`team/code-rules-template.md`, "Terms"). Designed for code per the blank form of the code rules (`team/code-rules-template.md`): the map is assembled from the headers it requires in every file; for code without them the map is almost empty ("What is in the map"). This file is instructions on how to set up the map tool for your project: there is no code in it, because the tool is written on the project's stack and reads the headers in the form the project's code rules gave them. Read by the Tech Lead (decides when to build and connects the applications) and the Developer (builds it per the mission assignment); the section "What it gives the team" - also the roles that read the map.

## The main thing

1. **The map is assembled from the code and is not written by hand.** A list of blocks kept by hand diverges from the code at the very first edit; the map is rewritten in full by the assembly every time. Want to change the map - edit the file's header.
2. **One map - both a document and the linter's input.** The linter gets the map from the tool by the same reading of the code by which the file in the documents is assembled: what the team reads and what the linter checks by do not diverge.
3. **The map tool does not need the linter, the linter needs the map.** Remove the linter entirely - the map is assembled and updated the same way.
4. **The map is always per the current code.** It is reassembled by itself after every edit of a code file and on every commit; it goes into the commit together with the code.

## What it gives the team

- **Find the ready-made before the new.** Before a new block the Developer searches the module index for a block with the needed phrase (code rules, "2. Block", "How it grows"): does not write a second one and does not spend context on reading files in full.
- **The comparison base of a repeat.** New code is compared with the application's map and the list of shared blocks (code rules, "5. Shared block and repeats", "Copy measure": the comparison base).
- **The application's structure from one file.** The roles that write and check code read the map first.
- **The linter's input.** The linter checks that need to know the file's kind, the owner module and the door take this from the map ("The map and the linter").

The map lies in the application's documents under git: the user reads it as a document, and its changes are visible in the history together with the code.

## The file header - an agreement

The map knows about a file only what is written in its header - the comment at the beginning of the file, before the first statement. What is in the header of a file of each kind is set by the project's code rules (the "As in the project" places); the tool reads:

- the file's kind: decision, action, connector, library, module list, shared blocks list, entry point;
- for a blocks file - a line per entry function: name and phrase;
- for a connector - a line per flow: name, launch → result; the group feature; above the flow's function - a comment with the same text;
- in the module's list file - the purpose, data, library, events, subscriptions; the functions of this file are the door;
- in the shared blocks list file - a line per shared block with its kind and the lines of accepted repeats.

A file's module is the nearest folder up from it where the module's list file lies. A shared block is a file in the folder where the shared blocks list lies. The header fields are an agreement: the map and the linter checks rely on them, so a new field is coordinated before the code (code rules, "Order of creating and changing code", item 4).

An example of headers (a made-up project in Python) - `team/code-rules-example.md`.

## What is in the map

- **Which files go into the map.** A code file (by the extensions of the project's language) that lies directly in one of the connection's code folders and is not a secret. A file in a nested folder that is not in the connection does not go into the map.
- **The module section.** The module's rows from its list file: purpose, door (the names of the list file's functions), data, library, events, subscriptions; an empty value - a dash. Under them the module index. The list of blocks: a file with entry functions - the path, the kind (no kind - a dash) and the lines of entries with phrases, as in the header. The list of flows: a line per flow - the file path and the text of the flow. A file without entries and flows does not get into the section; a file outside the modules - into no module section.
- **The shared blocks section** - at the end: each file of the shared blocks folder - the path, the kind, the lines of entries.
- **The map as a whole.** A heading, the note "assembled by the tool from the file headers, do not edit by hand", the module sections in the order of their folders' paths, the shared blocks section.
- **A file without a header does not get into the map.** While the application has no headers, the map is almost empty: a heading, the note and an empty shared blocks section.

## Connecting an application

An application is connected to the map by one file in the tool - only values, without logic: the code root, the code folders (each without nested ones; an empty name - the root itself), the map file. The application's name is the name of this file.

- A new application - a new connection file; the tool's code and the reassembly scripts are not touched: they find the connections by the files.
- The application's root and code folders are recorded only here: the linter takes them from the tool, and does not keep its own copy.
- The code folders - as a list, not as exceptions; why - `team/tools/linter-design.md`, "Core and application part".

## Assembly

One command with one argument - the application's name: folders → selection of code files → reading → parsing → map → text → writing.

- **Secrets are not opened.** A file with secrets is discarded by its path, before reading; which files are secret - the same rule as the linter's (`team/tools/linter-design.md`, "Core and application part"). A template without values is read as a regular file.
- **The writing is atomic:** a temporary file next to it and a replacement. On any failure the previous map file is intact.
- **Success:** to the standard output - one line, the path of the map file (the run before a commit takes it); exit code 0.
- **Error:** the text - to the error stream, exit code 1, the map file is not touched. The errors differ: wrong arguments (not one argument; in the sample the application's name is only lowercase Latin letters, digits and underscores) - a usage line; there is no connection - "unknown application"; the connection file is corrupted (not values, a key is missing, a key of the wrong kind) - this is said so, and not "unknown application"; there is no root or code folder, a code file cannot be read, the map file cannot be written - with the path.
- The tool has no log: a failure is visible only in the error stream and the exit code, as with the linter.

## Reassembly

- **After an edit.** After every write of a code file of an application connected to the map, the map is assembled anew - in any session. Succeeded - silence. Did not succeed - whoever edited sees the error right away, and the agent is stopped; the map is the previous one. `[Claude Code]` A hook after a tool call (PostToolUse) on the file writing tools; on a failure - exit code 2.
- **On a commit.** The map's part in the common launcher (`team/tools/linter-guard.md`, "The run before a commit"): for each connected application - an assembly, the map file is added to the commit. The assembly of any application did not succeed - the commit does not go through. The assembly looks at the working folder, not the git index. Designed for git.
- **Separately from the linter.** Its own script after an edit and its own connection, its own part of the commit; the commit launcher does not name the linter. The order relative to the linter run script does not matter: the linter does not read the map file.

The map file is not edited by hand, and there is no lock on it: a manual edit is overwritten by the next assembly.

## The map and the linter

- **One reading of the code.** The linter gets the parsed code files and the map with one call of the tool's door. The reading order is recorded once - in the tool. The door gets the application's root and its code folders, not the application's name: this way it is called both for a connected application and for the linter's self-check samples, which have no connection.
- **Code beyond the root.** A code folder is a path from the root and may lead beyond it. This way the linter reads with the same call the code of the application the checked one relies on: it takes the root and folders of that application from its connection and passes them to the door as paths from the root of the checked one. The file paths in the answer - from the root of the checked application, for files beyond the root - with a step up; the map is assembled over all files of the answer together, the files go in the order of their paths. The tool does not know about applications relying on each other.
- **Common technical code - only in the tool.** Parsing the language, reading files, selecting code files, output to the screen are needed by both; the linter takes them from the tool and does not set up copies. The dependency is one: the linter on the tool, the tool includes nothing from the linter.
- **The map's agreement.** What the map says about a file (kind, owner module, entries, flows), about a module (purpose, door, data, library, events, subscriptions), who owns each function and which repeats are accepted - the linter checks rely on this. A change of the agreement - coordination before the code.
- **Under the lock.** The tool's code is closed to agents by the same lock and opened by the same day key as the linter (`team/tools/linter-guard.md`, "The lock"). The tool is connected both to the linter and to the map itself as an application: its code is checked by the linter, it has its own map. The linter's code has its own map too.

## How it grows

| Something new arrives | Added | Not touched |
|---|---|---|
| A new application | A connection file; the first assembly creates the map file; a line about the map in the application's documents | The tool's code, the reassembly scripts |
| An application is removed | With the same edit - its connection file and map file: a connection without a code folder is an assembly error, and the commit stops | The other connections |
| A new code folder | A line in the connection's code folders | Code |
| The map needs a new header field | The header rule in the code rules, then the header parsing, the assembly and the map text - an agreement change, coordinate before the code | The reassembly scripts, the connections |
| A new tool command | Its own flow, a door function that only launches it, a line in the single list of commands | Other flows |
| Technical code is needed by both the linter and the tool | A shared block in the tool | The linter does not set up a copy |
| A new reader of the map in code (another tool) | It takes the tool's doors and shared blocks | The tool's code |

Not allowed:

| If you do this | What breaks | Do this instead |
|---|---|---|
| You include the linter's code from the tool | The map stops being assembled without the linter | What the map needs - in the tool |
| You copy a shared block of the tool into the linter or vice versa | The copies diverge | A shared block needed by both - only in the tool |
| You assemble the code reading order a second time - in the linter or in another part of the tool | The map in the documents and the map in the linter's work read the code by different paths and diverge | The tool's door |
| You write the root or code folders also into the linter's part | The map and the linter look at different folders | The root and folders - only in the map's connection |
| You edit the map file by hand or add notes to it | The edit is overwritten by the next assembly | Edit the code headers; notes - into other documents of the application |

## Requires verification

Two places are checked with a trial on your own project before relying on them:

- Whether the map gets into the commit when the commit is made with a list of paths: git works with a temporary index at that moment.
- Two assemblies of one application in a row (two agents edit the code): each write is intact, but the earlier assembly may finish later and leave a map per the old code until the next assembly. The nearest commit reassembles it. There is no lock on the assembly deliberately - for the sake of simplicity.

## How to set it up for the project

1. In the project's code rules the "As in the project" places are filled in: the header of a file of each kind, the module list and shared blocks list files, where the map is and what it is assembled with.
2. The tool's behavior is written down as a functional specification (`team/functional-spec-template.md`): tables of cases - which files go into the map, what is in each section, the run outcomes, the reassembly. The code is built by the rows of the tables.
3. The Developer builds the tool by a regular mission. Connecting an application is a file in the tool's folder: when the lock is in place, it is set up by the Tech Lead or by an agent with the key open. The first assembly creates the map file.
4. The reassembly after an edit and on a commit is installed together with the linter runs (`team/tools/linter-guard.md`, "Installation").
