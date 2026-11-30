# Claude Code settings

Everything that is set up by hand in Claude Code: where the framework and the skills live, `settings.json`, installing hooks. The framework's general documents hold the meaning of the rule and refer here.

## Installing the framework and skills

Put the `team-playbook/` folder in `~/.claude/team-playbook/`. Copy the skills from `skills/` into `~/.claude/skills/`, one folder per skill.

## Agent team

`~/.claude/settings.json` must contain:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

## Hooks

### How to install

1. Copy the script from `team/hooks/scripts/` into `<project>/.claude/hooks/`.
2. Add the hookup to `<project>/.claude/settings.json`, the `hooks` section - a ready fragment is below, in the hook's section. If the `hooks` section already exists, the fragment is merged into it: the new entries are added to the arrays of the same events, the existing ones are not touched.
3. Restart the Claude Code session: the hook settings are read at startup.
4. Check that it fires following the "How to check" step in the hook's file.

The scripts are run via `bash` and use `node`: both must be available on the command line (on Windows, `bash` - from Git Bash). The script path in the hookup is set via `$CLAUDE_PROJECT_DIR` - a Claude Code variable with the project root, so that the hook finds the script from any folder of the session.

### `initiative.md`

Copy both scripts from `team/hooks/scripts/` into `<project>/.claude/hooks/` and add to `<project>/.claude/settings.json`:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/initiative_session_reminder.sh\"" }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/initiative_report.sh\"" }
        ]
      }
    ]
  }
}
```

### `task-review.md`

Copy from `team/hooks/scripts/` into `<project>/.claude/hooks/` the scripts `task_review_reminder.sh`, `task_menu_choice.sh`, `task_review_gate.sh` and their shared part `task_menu_hooks.js`, `task_menu.js`. Copy the skill folders from `team/hooks/skills/` into `<project>/.claude/skills/`: the hook reads the menu texts from the `skills` folder next to the folder of its scripts. Add to `<project>/.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/task_review_reminder.sh\"" }
        ]
      },
      {
        "matcher": "AskUserQuestion",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/task_menu_choice.sh\"" }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Agent|SendMessage",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/task_review_gate.sh\"" }
        ]
      }
    ]
  }
}
```

### `role-docs-read.md`

Copy from `team/hooks/scripts/` into `<project>/.claude/hooks/` the script `agent_base_docs_gate.sh` and the shared part of the list hooks `role_docs.js`, `role_docs_disk.js` (if the list hook is already installed, the shared part is already in place). Add to `<project>/.claude/settings.json` - an entry without `matcher`, the hook fires on any tool:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/agent_base_docs_gate.sh\"" }
        ]
      }
    ]
  }
}
```

### `role-docs-list.md`

Copy from `team/hooks/scripts/` into `<project>/.claude/hooks/` the scripts `role_docs_reminder.sh`, `role_docs_gate.sh` and the shared part `role_docs.js`, `role_docs_disk.js` (if the reading hook is already installed, the shared part is already in place). Add to `<project>/.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/role_docs_reminder.sh\"" }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Agent|SendMessage",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/role_docs_gate.sh\"" }
        ]
      }
    ]
  }
}
```

### `session-state.md`

Copy from `team/hooks/scripts/` into `<project>/.claude/hooks/` the scripts `session_state_after_write.sh`, `session_state_after_compact.sh` and their shared part `session_state.js`. Copy the skill folder `team/hooks/skills/state-check/` into `<project>/.claude/skills/`. Add to `<project>/.claude/settings.json` - the SessionStart entry without `matcher`, the script itself stays silent on any start except compaction:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/session_state_after_write.sh\"" }
        ]
      }
    ],
    "SessionStart": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/session_state_after_compact.sh\"" }
        ]
      }
    ]
  }
}
```

### `context-meter.md`

Copy from `team/hooks/scripts/` into `<project>/.claude/hooks/` the script `context_meter.sh`. Add to `<project>/.claude/settings.json` - entries without `matcher`, one script for three events:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/context_meter.sh\"" }
        ]
      }
    ],
    "UserPromptSubmit": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/context_meter.sh\"" }
        ]
      }
    ],
    "PostToolUse": [
      {
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/context_meter.sh\"" }
        ]
      }
    ]
  }
}
```

### The linter lock and its runs (`team/tools/linter-guard.md`)

There are no ready scripts for them in `team/hooks/scripts/`: the scripts of the lock, of the run after an edit and of reassembling the code map (`team/tools/code-map.md`, "Reassembly") are written by the project per the instruction and put into `<project>/.claude/hooks/` - this replaces step 1 of "How to install". The script names below are illustrative. Add to `<project>/.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit|NotebookEdit|Bash|PowerShell",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/linter_lock.sh\"" }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Write|Edit|NotebookEdit",
        "hooks": [
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/linter_on_edit.sh\"" },
          { "type": "command", "command": "bash \"$CLAUDE_PROJECT_DIR/.claude/hooks/code_map_on_edit.sh\"" }
        ]
      }
    ]
  }
}
```

The run before a commit is a git hook, it is not in `settings.json`: a copy of the common launcher is put into the git hooks folder (`team/tools/linter-guard.md`, "The run before a commit", "Installation").

## Auto-compact

It is set up in the project, like the hooks - in `<project>/.claude/settings.json`:

```json
{ "env": { "DISABLE_AUTO_COMPACT": "1" } }
```

If the `env` section already exists, the line is added to it. The setting is read at session startup.
