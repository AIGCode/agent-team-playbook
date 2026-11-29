#!/usr/bin/env bash
# PostToolUse Write|Edit: a .md written under "Watched" of the nearest list team/ROLE_DOCS.md above it and recorded in no
# section of it is an orphan - remind right away; role_docs_gate.sh denies agent launches in the project until it is recorded.

HOOK_DIR="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))" node -e '
const path = require("path");
const { LIST, slash, parseList, isOrphan } = require(path.join(process.env.HOOK_DIR, "role_docs.js"));
const { findListRoot, readListText } = require(path.join(process.env.HOOK_DIR, "role_docs_disk.js"));

const remind = text => process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));

let raw = ""; process.stdin.on("data", d => raw += d).on("end", () => {
  let inp;
  try { inp = JSON.parse(raw); } catch (error) { process.stderr.write("List hook: the input was not read as JSON - " + error.message + "\n"); process.exit(1); }
  const file = String((inp.tool_input || {}).file_path || "");
  if (!/\.md$/i.test(file)) return;
  const root = findListRoot(path.dirname(path.resolve(file)));
  const rel = slash(path.relative(root, path.resolve(file)));
  try {
    const listText = readListText(root);
    if (listText === null) return;
    const list = parseList(listText, path.join(root, LIST));
    if (isOrphan(rel, list)) remind("The document " + rel + " lies under \"Watched\" of the list " + path.join(root, LIST) +
      ", but is not recorded in any of its sections. Until it is recorded, the agents of this project are not launched. " +
      "Record it in a role section, an application section or \"Optional\" (an agent - write to the Tech Lead via SendMessage: the list is edited by them).");
  } catch (error) {
    remind("The list cannot be read (" + error.message + "), so the written " + rel +
      " was not checked against it: agent launches in this project stand until the list is fixed.");
  }
});'
