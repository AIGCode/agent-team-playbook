#!/usr/bin/env bash
# PostToolUse AskUserQuestion: after the user answered a task or contract menu, hand the main agent the text of the chosen item.
# Logic: task_menu_hooks.js.
node "$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))/task_menu_hooks.js" choice
