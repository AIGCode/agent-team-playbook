# Functional specification - template and rules

The functional specification says what the application does in each case: tables "case → what should come out", each row has a source it was taken from. The architecture says what the application is assembled from (`team/architecture-canon.md`). The rules below hold for any function; below them - the form of the file.

## Rules

1. **What goes where.** In the architecture: the "for the user" part - what parts the section is assembled from; blocks - what each one receives and returns and how it is built technically (file, call, fields); controlling components - what launches them, what they work with at a time and how much they manage in one launch; links - which blocks the controller calls and what it passes to them. Everything that answers "under what condition what comes out" - in the specification, even if it is decided by one block or controller choosing what to take into work; a simple sequence without conditions - in the architecture. *Why:* one piece of knowledge lives in one place, and the developer does not assemble the behavior from step-by-step text.
2. **Two ideas.** The specification's "The idea" - what the application does and what comes out in its cases; the architecture's "for the user" part - what parts the application is assembled from and how they are linked. The specification's "The idea" does not list blocks, the architecture's part for the user does not list cases. The specification's "The idea" is built on the data flow: a diagram with arrows ↓ from the event to the result, at each fork - branches with what comes out in each. The diagram is written so that the user understands what happens to the data: the words are theirs, without file names, keys and labels; external systems - by name, as the user calls them (for example, the name of the payment service), not by a general word like "service" or "platform"; one diagram - one data path, different paths - in different diagrams; under each diagram - explanations in items, grouped under short subheadings, not as solid text. The order of the parts (glossary of words, example, diagram, explanations) is not set: the measure - the user understands easily. All of the specification's "The idea" - the diagrams, the explanations and any other text in it - is written for the user's understanding; the data flows in it are an example, they may change when the code is built. The code is not built or checked by "The idea": only the rows of the tables go to the code, the structure of the code - per the architecture and the project's code writing rules; the order of actions is a requirement only if a row names it directly (rule 8). The built code goes differently than "The idea" - the Developer writes this into the report, the Architect edits "The idea" to match the code, the user approves the new "The idea". Code that without coordination gives a different result than the table row is a violation, not a reason to edit "The idea". The command "the code is not built or checked by 'The idea', only the rows of the tables go to the code" also stands as one sentence where the agent decides what goes to the code: at the beginning of the roles that write and check code, in the task template, in the architecture canon, in the application's architecture, in the form of the file, at the beginning of "The idea" of every specification and under the heading of each of its tables ("The table is for AI: the code does exactly what is in its rows"); this is a deliberate repeat, and it is not removed - the agent skips a reference, but sees a command in place. *Why:* the user approves both texts, and each says its own without repeating the other; the data flow they understand at a glance, while solid text about cases reads as a gray mass; "The idea" tells how the data goes, and code laid out by it brings back the tangled logic the specification removed from the architecture, while "The idea" edited to match the code does not diverge from the code.
3. **Where it lies.** The specification - in `docs/<app>/spec/`. The section of the architecture the function belongs to by topic (`team/architecture-canon.md`, 1.3) holds the "Specifications" list: a line per specification file - what is described in it; through this list the reader goes down from the architecture to the specifications. The section has one specification file - instead of the list, a line at the beginning of the section is enough. The specification refers in its header to its architecture section. Each function is described in one specification file; other specifications only refer to it (rule 4) and do not retell its behavior. For an application that has no architecture yet - one file per group of functions; the name of the group - from the application's function catalog (a document in `docs/<app>/`, the project chooses the name), the header refers to the catalog instead of an architecture section. *Why:* from the architecture to the behavior - one step, and the specifications do not get mixed with each other.
4. **References.** Where the reader of the architecture needs functionality, the architecture refers to a specification table: `(see specification: <file>.md, "<table>")`; a row refers to another specification table the same way. A row refers to an architecture rule by a reference of the form the architecture canon sets (`team/architecture-canon.md`, 1.4), always with the file name. *Why:* the reader gets from any place to the rule in one step, and the rule is not rewritten by a second text.
5. **The same names.** Blocks, controlling components, statuses, fields and settings are named in the specification word for word as in the architecture. While there is no architecture - functions are named as in the function catalog, and fields, codes, keys and paths - as in the code. *Why:* by the name the developer finds the block, and the one who checks sees that the specification has not diverged from the architecture.
6. **A table - one occasion.** A table describes what one block, controlling component or shared procedure does on one occasion - an event, a scheduled launch or a call; the heading - the name from the architecture and, if there are several occasions, the occasion after a dash. A condition common to all rows is written above the table as a "For all rows" line with its own source; a common result is written in each row. *Why:* the table is read as a whole, does not mix different occasions, and each statement has a source.
7. **A row - one case in full.** The row's conditions are facts that are true at the same time: what came to the input, what state the data is in, what the block answered (its output, as it is named in the architecture); in what order they became known is not written into the row. The result is the final state (what is written, what is sent, which status), not steps; the row is understandable without its neighbors and does not refer to them. *Why:* a row is checked and coded separately, without assembling the meaning from its neighbors.
8. **Order - as a requirement.** If the result depends on the order of actions, this is written in the result in one sentence: what is done last and what depends on it. *Why:* such an order is part of the behavior, and it gets lost if it is not named.
9. **Exactly one row per combination.** The rows' conditions do not overlap: exactly one row fits any combination of conditions; "nothing changes" is also a row; an "all other cases" row - only if the source says so. *Why:* a hole is visible as a combination without a row, a contradiction - as two rows for one combination.
10. **Each row has a source.** A source is a user's decision (an entry in the decision log, the project's or the application's `DECISIONS.md`) or, for a function converted from the old-form architecture, - a verbatim quote of the old text, or, for a function written from the code's output, - the place in the code that gives this output (the row records what comes out outside the code, not how the code does it). A row says exactly what its source says: without new and without lost conditions and outcomes. *Why:* by the source one sees who decided that the application does this, and the row is compared with it, not with memory.
11. **Marks - with their fact.** Marks from the source - the label of where the fact was taken from, and the "requires verification" mark (`team/architecture-canon.md`, 3.3) - stand in the row's result next to the same fact. *Why:* a fact without a mark reads as verified.
12. **A hole - a question to the user.** A case without a source or with two incompatible sources is a hole: in the row, instead of the unclear part, there is a question to the user, and everything known stays. The same if the row depends on an answer of a block that has no name in the architecture: the question stands in the condition, and after the user's answer this answer of the block gets a name in the architecture, in the block's description. The user's answer is written into the decision log and becomes the row's source. *Why:* what the application does is decided by the user, and a hole is not closed by a guess.
13. **Check - every row.** The one who checks compares each row with its source (a place in the code - with the code itself) and each name - with the architecture; a sample does not count as a check. *Why:* an error sits in a single row, and a sample misses it.

## Form of the file

~~~~
# <Application> - Functional specification. "<architecture section or group of functions>"

Structure - `../<architecture file>.md`, "<section>". Decision log - `<path from docs/<app>/>`.

## The idea

"The idea" is for the user, to understand what the specification is about; the data flows in it are an example, they may change when the code is built; the code is built not by them but by the rows of the tables (template `../../../team/functional-spec-template.md`, rule 2).

**<Data path in the user's words>**

```
<Event: what came or what was launched>
   ↓
<What the application does>
   ├─ <case> → <what comes out>
   └─ <case> → <what comes out>
   ↓
<How it ends>
```

<Subheading>:
- <Item: what the application does in this case, in human language, for the user. Without a list of blocks - it is in the architecture.>
- <Item>

<A diagram with items - for each data path.>

## <Name of a block, controlling component or shared procedure from the architecture> - <occasion, if there are several occasions>

The table is for AI: the code does exactly what is in its rows.

For all rows: <condition common to all rows>. <source>

| Case (all conditions) | What should come out | Source |
|---|---|---|
| <condition>; <condition> | <final state> | ⟦decision: <decision log file>, "<entry>"⟧ |
| <condition>; <block> answered "<answer in the source's words>" **Question:** <question to the user about this answer of the block> | <result, as the source gives it> | <source> |
| <condition> | **Question:** <question to the user> | <incompatible sources or empty> |
| <condition> | <known part of the result>; **Question:** <question about the unknown part> | <source of the known part> |
~~~~

The "For all rows" line is not written if there is no common condition. An empty source - only for a row with a question.

### How to read the source

- `⟦decision: <decision log file>, "<entry>"⟧` - a user's decision, an entry in the decision log. This is a reference, not a quote: the word `decision:` first in the brackets distinguishes it from a quote of the old text.
- `⟦<archive copy path> › <heading>⟧ <text>` - a quote: a piece of the old architecture, copied character for character; the path - from `docs/<app>/`, the heading - the one under which the piece lies in the copy. The quote text extends to the next `⟦` or to the end of the cell; `\|` in it is the `|` sign.
- `⟦<path> › <heading> › not⟧ <text>` - the row's condition is the negation of this piece: the piece is the condition of another branch, which does not hold in this row.
- `⟦<path> › <heading> › as⟧ <text>` - the row's result is taken from this branch, which the old text referred to ("as below"); next to it stands a quote of the reference itself.
- `⟦code: <path from the repository root>:<line>[-<line>]⟧` - the place in the code that gives the row's result: an answer, a write, a message, an output. The range - exactly that place, without neighboring code. Every exit place in the function's code is covered by a row.
- Several sources in one cell or in the "For all rows" line go one after another, each in its own `⟦…⟧`.
- The header line "Quotes - from the archive copy `<path>`" says where the copy that the file's quotes point to lies.

---

## Conversion from the old-form architecture

> What this part is for: in the old-form architecture, functionality is written directly in it - by stages, steps and block decision tables (`team/architecture-canon.md`, sections 7-8), and here - how to convert it into the specification. When the architecture of the project's applications has been converted in full, the part is removed from the template in the project: this is watched by the Architect, who reads the architecture, - they tell the Tech Lead, the Tech Lead tells the user that it is time to remove it. What to do with functionality that is still written in the architecture the old way - `team/architecture-canon.md`, "Functionality - in the functional specification".

14. **The place in full.** A place is converted in full - a section, a table row or an item with a bold name: its functionality goes into the specification, the structure and a reference to the specification stay in the architecture. *Why:* the old form and a reference to the specification are not mixed in one place.
15. **Archive copy.** Before the conversion, the architecture files being converted from are copied into the application's archive in `docs/<app>/` as is; the quotes point to this copy, and after the conversion it does not change. The copy's path - in the header of the specification file. *Why:* from any row one can return to the source, and the quote's address does not move.
16. **A quote - exactly this case.** A quote is a verbatim piece of the old text the row is taken from, exactly this case; if the row is assembled from several places - a quote for each. It happens that the old text sets a condition by order ("otherwise") or a result by a reference to another branch ("as below"): the row writes them explicitly, and the quote marks where this is taken from, and such a quote does not count as carrying over that branch (how this looks in the record - "How to read the source" under the form of the file). *Why:* the row and its piece of old text stand side by side, and the match is visible at once, not by reasoning.
17. **Address and text of a quote.** A quote has two parts: the address - the archive copy file and the heading under which the piece lies, - and the piece itself, copied character for character. The piece is taken of such a length that under its heading it occurs once: a short repeating piece is extended with neighboring words of the same case. *Why:* by the address the piece is found unambiguously and compared with the copy, and from all the quotes it is visible which piece of the old text has not been carried over.
18. **Dropped - only with a "yes".** A branch of the old text that is deliberately not carried over is a row with the mark "dropped" and a reason; its source is a quote of the dropped text and the user's "yes" entry in the decision log. Until there is a "yes", this is a question to the user. *Why:* to drop a branch means to change what the application does, and the quote shows that the text was removed deliberately, not lost.
19. **Completeness of the conversion.** The conversion of a place is accepted when each piece of its old text is carried over by a row or dropped per rule 18 and each quote is in the old text; a piece taken with the "not" or "as" mark does not count as carried over. *Why:* a branch lost in the conversion is behavior the application will silently stop doing, and it is no longer visible in the rows.

Conversion rows - in the same table form; in the source - quotes:

```
| <condition>; <condition> | <final state> | ⟦<archive copy path> › <heading>⟧ <verbatim text> |
| <condition>; not <condition of the branch above> | <final state> | <quote with the "not" mark> <quote> |
| <condition> | <the whole result, including the part the old text takes from another branch> | <quote of the reference to that branch> <quote with the "as" mark> |
| <condition> | <result per the user's answer> | <quotes> ⟦decision: <decision log file>, "<entry>"⟧ |
| <condition> | **Dropped:** <reason> | <quote of the dropped text> ⟦decision: <decision log file>, "<the user's 'yes' entry>"⟧ |
```

In the header of a specification file with converted rows - the line "Quotes - from the archive copy `<path from docs/<app>/>`".

### How to pick the piece of a quote

- The heading in the address - the nearest heading above the piece in the copy file, without the `#` signs.
- The piece - character for character, with markup, within one line of the copy file; the `|` sign in it is written as `\|`.
- For "not" only the condition of that branch is taken, without its outcome; for "as" - only the result of that branch, without its condition.
