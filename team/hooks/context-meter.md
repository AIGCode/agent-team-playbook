# Hook: the context meter

The hook holds the boundary after which the model's reasoning weakens: the Tech Lead and an agent see their context volume and the zone - active up to the boundary and passive after it (`team/RUN.md`, section 6). The general structure of hooks and the installation order - `team/hooks/README.md`.

## What it does

- [Claude Code] **Main session** (`scripts/context_meter.sh`, the SessionStart and UserPromptSubmit events). At the start of the session the Tech Lead gets the explanation of the zones: "Context window 1M. Up to 400k - the active work zone: full reasoning quality. After 400k - the passive work zone: weaker reasoning, more errors, complex decisions cost more there…". On every user message - a line, for example: "Context 120k / 1M · active work zone · last turn +5k: Read workflow.md +3k, own answers +2k" - the current volume, the zone, by how much the context grew over the last turn and what took the most: up to three actions from 1k.
- [Claude Code] **Agent** (the same script, the PostToolUse event on any tool, only for agents). On every step the agent gets the same line with the growth over the last step; the explanation of the zones - once, together with the first line.

The volume - from the session file: the input tokens of the last request to the model together with the cache.

## What error it catches

The model does not see how much context it has taken up. A long Tech Lead session or a long agent run goes past the boundary where reasoning is weaker and errors are more frequent, and complex decisions are made there; without the hook this is visible only by the errors afterwards. With the meter line the zone is visible before the decision.

## What it costs

| What | Tokens |
|---|---|
| The explanation of the zones | ~140 at the start of a session and once per agent |
| The main session line | ~40-90 per user message |
| The agent line | ~40-90 per agent step: a run of 100 steps - about 4-9 thousand |

## Who should install it

- **Worth it:** a project with long Tech Lead sessions and long agent runs, where the context reaches the boundary of the active zone.
- **Not worth it:** a project with short sessions and short tasks: the context does not reach the boundary, while the line costs tokens on every agent step.

## How to install

The order - `team/hooks/README.md`, "How to install". Installation in Claude Code - `team/SETTINGS_CLAUDE_CODE.md`, "Hooks", `context-meter.md`.

The window and the boundary of the active zone are the constants `WINDOW` and `ACTIVE_LIMIT` at the beginning of `scripts/context_meter.sh`. The sample values - a window of 1 million tokens, the active zone up to 400 thousand. The Tech Lead together with the user sets them for the project's model: the window - by the model, the boundary - where its reasoning noticeably weakens. The explanation of the zones is assembled from these constants.

## How to check

1. Restart the session, write two messages to the Tech Lead and in the second one ask it to name the last line of the meter: it names "Context …k / 1M · active work zone · last turn …".
2. Launch an agent on a test task in the mission folder, for example "run the command echo ok and in the final message name the last line of the context meter": the agent names "Context …k / 1M · … · last step …".
3. Delete the test task.

## Limitations

- The volume is by the last request to the model: the result of the current tool is not yet counted in it. The split of the growth by actions is an estimate: the growth is divided in proportion to the size of what came in between the requests.
- The main session gets the line only on a user message: inside a long turn its volume is not updated. On the first message of a new session there is no line - there have been no requests to the model yet.
- The hook takes the agent's session file from its input or looks for it next to the session file of the main chat; not found - no line. The tail of the session file is read - the last 8 MB.
- Which agent request has already been shown, the hook marks in the user's folder `~/.claude/context-meter`, not in the system's shared temporary folder that all users of the machine write to: per request to the model - one line, even if the request called several tools.
