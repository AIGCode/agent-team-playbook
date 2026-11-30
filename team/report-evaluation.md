# How to evaluate agents' reports

## General rules

1. Read the outcome/summary first: for most roles the outcome is a verdict, for the Developer - a status (DONE / PARTIAL / BLOCKED) and the "Done when" table
2. The details (file:line) - only if you need to make a decision
3. Do not load the whole report if the verdict is PASS

## Developer

| Check | How |
|---|---|
| Status? | DONE - on to the Checker; PARTIAL / BLOCKED - read the Issues and questions, decide: finish it, rephrase the task, or take it to the user |
| "Done when" closed? | The table "'Done when' line - met - how verified": every line from the task is in the table, and for the met ones it says how it was verified |
| Task done? | Compare the task's "Result" with "What was done" |
| Within the boundaries? | Did not touch what is outside the task's "Boundaries"; in "Where it was done and why" every place has why it is there |
| Follows the architecture? | Structure as in ARCHITECTURE.md (if present) |
| Patterns observed? | Check against the project's `PATTERNS.md` (in the sample - PDO prepared statements, htmlspecialchars, error handling) |
| Elements gone through? | The "Elements" section: which elements it created or changed, which of their code rules it went through and what triggered; a stop or an agreement change - a question in the report; no new code - "no" |
| New phrases recorded? | The "New phrases" table: every new or changed piece of code is in it, each with what was done about the repeat; no new code - "no" |
| The root, not on top? | The section is present; the work came to a problem - the piece is stopped and the problem is in the report, not bypassed |
| Any questions? | Read the "questions for the Tech Lead" section |

**Red flags:**
- "While I was at it, I also fixed..." - went beyond scope
- "It didn't work out, so I did it differently" - a deviation from the architecture
- No report of what did not work - hiding problems
- Status DONE, but the table has a "Done when" line without "how verified" or lacks it altogether - completion is not confirmed

## Architect

| Check | How |
|---|---|
| Task done? | Designed what was asked (architecture / mapping) |
| Source of truth observed? | Fields and API versions taken from the application's documentation, not from memory |
| Within the boundaries? | Did not touch what is outside the task's "Boundaries"; in "Where it was done and why" every place has why it is there |
| Implementable in stages? | Each component is a separate task for the Developer, no "everything first" |
| "Needs verification" marks? | Anything not confirmed by the docs is marked, not invented |
| Any questions? | Read the "Questions for the Tech Lead" section |

**Red flags:**
- Values filled in "plausibly" without a "needs verification" mark - designing from memory
- Paper architecture - pretty, but does not break down into tasks for the Developer

## Beard Hunter

| Verdict | Action |
|---|---|
| PASS | Continue: Checker |
| NEEDS_REVIEW | On each "undecided" decide yourself: keep the warning visible, return it to the Developer or ask the user |
| FAIL | A repair task for the Developer on the "beard" rows; after the repair - only the repair diff goes to the Hunter |

**What to check in the details:**
- Does each "beard" have the rule and the place named, and a repeat - the second place and the change supported by a rule, the specification or a data agreement? No - this is an opinion, it does not go to repair.
- "Questions for the Tech Lead" do not affect the verdict: this is what was noticed beyond the work.

## Checker

| Verdict | Action |
|---|---|
| PASS | Continue |
| NEEDS_REVIEW | Read the details, assess the risk |
| FAIL | Stop. Task to fix for the author of the change: the Developer (for an architecture edit - the Architect) |

**What to check in the details:**
- What functionality is broken?
- Is it a regression from our code or a false positive?
- Inconsistency: what exactly does the new diverge from (both places given)? Is it a divergence from what already exists, and not a wish to "make it better"?
- Criticality: blocker / can continue / cosmetic?

## Reviewer

| Verdict / severity | Action |
|---|---|
| FAIL (there is a HIGH, including risks outside the list) | Stop. Task for the Developer to fix |
| PASS, there is a MEDIUM | Assess: fix now or after the mission |
| PASS, there is a LOW | Note it, fix when convenient |

Rules table: an "OK" without a comment on how it was checked counts as unchecked - send it back to the Reviewer.

## Tester

| Verdict | Action |
|---|---|
| PASS (plan) | Every row of the contract is covered by a test or marked "not tested, because..." - approve the plan, launch the run |
| PASS (run) | Automated tests A passed and cover the contract's rows (the rest moved to B/C) - hand the manual steps to the user |
| FAIL | Analyze: a bug in the code, in the test, or a contract row not covered? |

## Researcher

The researcher's result is information, not code. First read the outcome at the top of the report (what is covered, what was not found, sources), the full material is in the files, as needed. Evaluate by:
- Are all the questions from the task covered?
- Are there sources (links)?
- Are there contradictions between the sources?
