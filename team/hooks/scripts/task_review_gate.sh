#!/usr/bin/env bash
# PreToolUse Agent|SendMessage: an Agent launch without a task file in the prompt is denied.
# For every task file (team/missions/*/tasks/*.md) named in the prompt or message,
# the user must have allowed the launch in this session after the last Write/Edit of the task:
# a task menu answer "Approve and launch" / "Launch as is" whose question names the task file,
# the user's own words typed into a task menu, or a chat message of the user with the word "launch…".
# A message of a subagent (input has agent_id) is its report or question, not a launch - passed as is;
# a launch made by a subagent is not checked for the choice: a subagent cannot show a menu.
# Otherwise deny the launch; the deny text carries the task menu text.

HOOK_DIR="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))" node -e '
const fs = require("fs");
const path = require("path");
const { KINDS, LABELS, readSkill, skillPath, answersOf } = require(path.join(process.env.HOOK_DIR, "task_menu.js"));
const slash = s => String(s || "").replace(/\\/g, "/");
const norm = s => slash(s).toLowerCase();
const content = e => (e && e.message && Array.isArray(e.message.content)) ? e.message.content : [];

const deny = reason => process.stdout.write(JSON.stringify({ hookSpecificOutput: {
  hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason
}}));

const MENU_HOW = "Only the user opens the launch: the menu item \"" + KINDS.task.launch.join("\" or \"") +
  "\" or their words. Do not self-check. Show the user the menu:\n";
const menuText = () => readSkill("task-menu") || "The text of the \"Task\" menu was not found: " + skillPath("task-menu");
const NO_TASK = "Launch stopped: there is no task file in the prompt. Any agent, including a search agent, is launched only by a task file: " +
  "write the task to team/missions/<NNN>_<name>/tasks/<role>.md per team/task-templates.md and name this path in the launch prompt (team/RUN.md, section 5).";

// A real user message: not a tool result, not meta, not a teammate or task notification, not an interrupt marker.
function userText(e) {
  if (e.isMeta) return null;
  const c = e.message && e.message.content;
  let t;
  if (typeof c === "string") t = c;
  else if (Array.isArray(c)) {
    if (c.some(b => b.type === "tool_result")) return null;
    t = c.filter(b => b.type === "text").map(b => b.text).join(" ");
  } else return null;
  t = t.trim();
  if (!t || t.startsWith("<") || t.startsWith("[Request interrupted") || t.startsWith("Another Claude session sent a message")) return null;
  if (t.includes("<teammate-message") || t.includes("<task-notification")) return null;
  return t;
}

// Tool uses of an assistant entry: file edits and the menus shown.
function readUses(s, e) {
  for (const b of content(e)) {
    if (b.type !== "tool_use") continue;
    s.seq++; s.uses.push(b);
    const bi = b.input || {};
    if (["Write", "Edit"].includes(b.name) && bi.file_path) s.edits.push({ file: norm(bi.file_path), seq: s.seq });
    if (b.name === "AskUserQuestion") {
      const q = (Array.isArray(bi.questions) ? bi.questions : [])[0] || {};
      s.asks.set(b.id, { header: String(q.header || "").trim(), question: String(q.question || "").toLowerCase() });
    }
  }
}

// A user entry: a launch item or own words in a task menu, or a chat message with "launch…", allows the launch.
function readAnswers(s, e) {
  for (const b of content(e)) {
    if (b.type !== "tool_result" || !s.asks.has(b.tool_use_id)) continue;
    const m = s.asks.get(b.tool_use_id);
    if (!KINDS.task.headers.includes(m.header)) continue;
    const a = answersOf(e.toolUseResult && e.toolUseResult.answers ? e.toolUseResult : b.content)[0];
    if (!a) continue;
    s.seq++;
    if (KINDS.task.launch.includes(a)) s.permits.push({ seq: s.seq, question: m.question });
    else if (!LABELS.includes(a)) s.permits.push({ seq: s.seq, question: null });
  }
  const t = userText(e);
  if (t !== null && /launch/i.test(t)) { s.seq++; s.permits.push({ seq: s.seq, question: null }); }
}

// One pass over the session in order: tool uses, task edits and the user permissions to launch.
function readSession(file) {
  const s = { seq: 0, uses: [], edits: [], asks: new Map(), permits: [] };
  for (const l of fs.readFileSync(file, "utf8").split("\n")) {
    if (!l) continue;
    let e; try { e = JSON.parse(l); } catch { continue; }
    if (e.type === "assistant") readUses(s, e);
    else if (e.type === "user") readAnswers(s, e);
  }
  return s;
}

// Absolute path of a task: from tool uses in the session, else relative to cwd or its ancestors.
function locate(t, uses, cwd) {
  for (const b of uses) {
    const f = (b.input || {}).file_path;
    if (f && norm(f).endsWith(norm(t)) && fs.existsSync(f)) return f;
  }
  let dir = cwd;
  for (let k = 0; k < 8; k++) {
    const c = path.join(dir, t);
    if (fs.existsSync(c)) return c;
    const up = path.dirname(dir); if (up === dir) break; dir = up;
  }
  return null;
}

let raw = ""; process.stdin.on("data", d => raw += d).on("end", () => {
  let inp, s;
  try { inp = JSON.parse(raw); } catch (e) { return deny("Launch stopped: the hook did not read its input - " + e.message); }
  if (inp.agent_id && inp.tool_name === "SendMessage") return;
  const ti = inp.tool_input || {};
  const prompt = slash(ti.prompt || (typeof ti.message === "string" ? ti.message : ""));
  // Paths are compared case-insensitively but opened as written: case-sensitive file systems need the original case.
  const found = prompt.match(/team\/missions\/[^\s/]+\/tasks\/[^\s/]+\.md/gi) || [];
  const tasks = [...new Map(found.map(t => [norm(t), t])).values()];
  if (!tasks.length) {
    if (inp.tool_name === "Agent") deny(NO_TASK);
    return;
  }
  try { s = readSession(inp.transcript_path); } catch (e) { return deny("Launch stopped: the hook did not read the session conversation - " + e.message); }

  const issues = [];
  let needMenu = false;
  for (const t of tasks) {
    const abs = locate(t, s.uses, inp.cwd || process.cwd());
    if (!abs) { issues.push(t + ": task file not found on disk"); continue; }
    if (inp.agent_id) continue;
    const edited = Math.max(0, ...s.edits.filter(x => x.file.endsWith(norm(t))).map(x => x.seq));
    const name = path.basename(abs).replace(/\.md$/i, "").toLowerCase();
    if (!s.permits.some(p => p.seq > edited && (p.question === null || p.question.includes(name)))) {
      needMenu = true;
      issues.push(t + ": the user has not chosen to launch this task" + (edited ? " after its last edit" : ""));
    }
  }
  if (!issues.length) return;
  deny("Launch stopped.\n- " + issues.join("\n- ") + (needMenu ? "\n\n" + MENU_HOW + menuText() : ""));
});'
