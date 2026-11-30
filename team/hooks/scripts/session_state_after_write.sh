#!/usr/bin/env bash
# PostToolUse Write|Edit: after a mission state file (.../missions/<mission>/STATE.md) is written, stay silent while it
# follows the template; otherwise hand the main agent the violations. Logic: session_state.js.
node "$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))/session_state.js" write
