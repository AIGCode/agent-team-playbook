#!/usr/bin/env bash
# PreToolUse, any tool, agents only (input has agent_id): an agent of the team (its first prompt names team/roles/<role>.md)
# works only after it has Read whole, itself, its role file, its task (the first tasks/<name>.md of the prompt) and the
# documents of its role from the nearest list team/ROLE_DOCS.md above the task: the role section and the app sections whose
# "Roles:" names the role - of the apps in the task lines "App: <app>", or of every app when there is no such line -
# less the task section "## Do not read". No list - only role and task. Denied also: an app of the task has no section, a
# "Do not read" line has no reason or a path outside the list, a listed document is missing on disk, the hook fails.
# Until then every tool except reading and asking (Read, Glob, Grep, ToolSearch, SendMessage) is denied.

HOOK_DIR="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))" node -e '
const fs = require("fs");
const path = require("path");
const { LIST, normPath, key, parseList, taskApps, roleNeeds, skipDocs, promptRole, promptTasks, canonReads } = require(path.join(process.env.HOOK_DIR, "role_docs.js"));
const { findListRoot, readListText, locateTask, toolUses, readWhole } = require(path.join(process.env.HOOK_DIR, "role_docs_disk.js"));
const FREE = new Set(["Read", "Glob", "Grep", "ToolSearch", "SendMessage"]);

const deny = reason => process.stdout.write(JSON.stringify({ hookSpecificOutput: {
  hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "Reading hook: " + reason
}}));

// Transcript of the agent: given in the input or kept next to the session transcript.
function agentTranscript(inp) {
  if (inp.agent_transcript_path) return inp.agent_transcript_path;
  if (!inp.transcript_path) return "";
  if (path.basename(inp.transcript_path).startsWith("agent-")) return inp.transcript_path;
  return path.join(path.dirname(inp.transcript_path), inp.session_id || path.basename(inp.transcript_path, ".jsonl"), "subagents", "agent-" + inp.agent_id + ".jsonl");
}

// Text of the first user message of the agent: its launch prompt.
function firstPrompt(file) {
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    let e; try { e = JSON.parse(l); } catch { continue; }
    if (e.type !== "user") continue;
    const c = e.message && e.message.content;
    return typeof c === "string" ? c : (Array.isArray(c) ? c.filter(b => b.type === "text").map(b => b.text).join(" ") : "");
  }
  return "";
}

let raw = ""; process.stdin.on("data", d => raw += d).on("end", () => {
  let inp;
  try { inp = JSON.parse(raw); } catch (error) { return deny("the hook did not read its input (" + error.message + ")."); }
  if (!inp.agent_id || FREE.has(inp.tool_name)) return;
  try {
    const file = agentTranscript(inp);
    const prompt = firstPrompt(file);
    const role = promptRole(prompt);
    if (!role) return;
    const task = promptTasks(prompt)[0];
    const cwd = inp.cwd || process.cwd();
    const uses = canonReads(toolUses(file));
    const taskAbs = task ? locateTask(task, uses, cwd) : "";
    const taskText = taskAbs ? fs.readFileSync(taskAbs, "utf8") : "";
    const need = [{ show: "team/roles/" + role + ".md", key: "team/roles/" + role + ".md" }];
    if (task) need.push(taskAbs ? { show: taskAbs, key: key(taskAbs) } : { show: task.tight, key: key(task.tight).replace(/^(\.\.?\/)+/, "") });
    const root = findListRoot(taskAbs ? path.dirname(taskAbs) : cwd);
    const listText = readListText(root);
    if (listText !== null) {
      const listFile = path.join(root, LIST);
      const list = parseList(listText, listFile);
      const r = roleNeeds(list, role, taskApps(taskText));
      if (r.problem) return deny(r.problem + " (" + listFile + "). Do not guess: write to the Tech Lead (SendMessage) - the task line \"App: <app>\" needs a section in the list.");
      const s = skipDocs(list, taskText);
      if (s.problem) return deny(s.problem + ". The task section \"Do not read\" is edited by the Tech Lead: write to them (SendMessage) so that they fix the task.");
      const docs = r.docs.filter(d => !s.skip.includes(key(d)));
      const missing = docs.filter(d => !fs.existsSync(path.join(root, d)));
      if (missing.length) return deny("the list is outdated: " + missing.join(", ") + " - present in " + listFile + ", but not on disk. Write to the Tech Lead (SendMessage): the list is edited by them, not by you.");
      need.push(...docs.map(d => ({ show: list.notes[d] ? d + " - " + list.notes[d] : d, key: normPath(path.join(root, d)), first: !!list.notes[d] })));
    }
    const unread = need.filter((n, i) => need.findIndex(m => m.key === n.key) === i && !readWhole(n.key, uses))
      .sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0)).map(n => n.show);
    if (unread.length) deny("before any work, read in full yourself (Read) your role, the task and the documents of your role from the list: " + unread.join("; ") + ". " +
      "The role documents take precedence over the task: if the task requires breaking them, do not carry out this part of the task and write to the Tech Lead (SendMessage) \"BASIS VIOLATION: what is being broken and which item of the document\".");
  } catch (error) {
    deny("the hook failed (" + error.message + "); the work stands until the Tech Lead takes a look.");
  }
});'
