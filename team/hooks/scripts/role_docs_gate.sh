#!/usr/bin/env bash
# PreToolUse Agent|SendMessage: for each task file (.../tasks/<name>.md, any slash and case) in the prompt or message, the
# project of the nearest list team/ROLE_DOCS.md above the task must have no orphan - a .md under "Watched" recorded in
# no section. Otherwise, or when the list cannot be read, the launch or message is denied. No task path or no list - silent.
# A SendMessage of an agent (input has agent_id) is its report or question, not a launch - passed as is.

HOOK_DIR="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))" node -e '
const path = require("path");
const { LIST, parseList, isOrphan, promptTasks, canonReads } = require(path.join(process.env.HOOK_DIR, "role_docs.js"));
const { findListRoot, readListText, watchedFiles, locateTask, toolUses } = require(path.join(process.env.HOOK_DIR, "role_docs_disk.js"));

const deny = reason => process.stdout.write(JSON.stringify({ hookSpecificOutput: {
  hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "List hook: " + reason
}}));

let raw = ""; process.stdin.on("data", d => raw += d).on("end", () => {
  let inp;
  try { inp = JSON.parse(raw); } catch (error) { return deny("the hook did not read its input (" + error.message + ")."); }
  if (inp.agent_id && inp.tool_name === "SendMessage") return;
  const ti = inp.tool_input || {};
  const tasks = promptTasks(String(ti.prompt || (typeof ti.message === "string" ? ti.message : "")));
  if (!tasks.length) return;
  try {
    const uses = canonReads(toolUses(inp.transcript_path));
    const cwd = inp.cwd || process.cwd();
    const roots = [...new Set(tasks.map(t => { const abs = locateTask(t, uses, cwd); return findListRoot(abs ? path.dirname(abs) : cwd); }))];
    const issues = [];
    for (const root of roots) {
      const listText = readListText(root);
      if (listText === null) continue;
      const list = parseList(listText, path.join(root, LIST));
      const found = watchedFiles(root, list.watch).filter(f => isOrphan(f, list));
      if (found.length) issues.push(path.join(root, LIST) + ": " + found.join(", "));
    }
    if (issues.length) deny("launch stopped: documents under \"Watched\" are not recorded in any section of the list - " + issues.join("; ") +
      ". Record each in a role section, an application section or \"Optional\": then the agents will read what they need and will not miss a new rule.");
  } catch (error) {
    deny("the hook failed (" + error.message + "); the launch stands until the list or the hook is fixed.");
  }
});'
