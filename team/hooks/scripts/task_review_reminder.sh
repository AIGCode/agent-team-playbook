#!/usr/bin/env bash
# PostToolUse Write|Edit: after a task is written or a contract gets its half for agents, hand the main agent the menu text.
# Logic: task_menu_hooks.js.
node "$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))/task_menu_hooks.js" write
