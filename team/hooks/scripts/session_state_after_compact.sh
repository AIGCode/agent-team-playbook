#!/usr/bin/env bash
# SessionStart: after compaction, tell the main agent to read the mission state file of this chat and its reading list
# (the role of the Tech Lead is its first line). Silent on any other start. Logic: session_state.js.
node "$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))/session_state.js" compact
