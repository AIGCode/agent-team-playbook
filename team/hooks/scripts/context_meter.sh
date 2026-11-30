#!/usr/bin/env bash
# Context meter for the main session and every agent: current context size, zone (active up to 400k, passive after)
# and what the last turn/step cost, split by action. Numbers come from API usage in the transcript.
# SessionStart: zone explanation (main session). UserPromptSubmit: line for the last turn (main session only).
# PostToolUse: line for the last step (agents only; zone explanation once per agent, deduped per API call).

node -e '
const fs = require("fs");
const path = require("path");
const os = require("os");

const WINDOW = 1000000;
const ACTIVE_LIMIT = 400000;
const TAIL_BYTES = 8 * 1024 * 1024;
const TOP_ITEMS = 3;
const MIN_ITEM = 1000;
const STATE_DIR = path.join(os.homedir(), ".claude", "context-meter");

const k = n => n >= 1000000 ? (n / 1000000).toFixed(2).replace(/\.?0+$/, "") + "M" : Math.round(n / 1000) + "k";
const EXPLAIN = "Context window " + k(WINDOW) + ". Up to " + k(ACTIVE_LIMIT) + " - the active work zone: full reasoning quality. After " + k(ACTIVE_LIMIT) +
  " - the passive work zone: weaker reasoning, more errors, complex decisions cost more there. The hook shows the current context volume, the zone and what the last turn was spent on.";
const ctxOf = u => (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
const textLen = c => typeof c === "string" ? c.length : JSON.stringify(c || "").length;

function readTail(file) {
  const fd = fs.openSync(file, "r");
  try {
    const size = fs.fstatSync(fd).size;
    const start = Math.max(0, size - TAIL_BYTES);
    const buf = Buffer.alloc(size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    const lines = buf.toString("utf8").split("\n");
    if (start > 0) lines.shift();
    return lines;
  } finally { fs.closeSync(fd); }
}

function label(name, input) {
  input = input || {};
  const base = p => p ? path.basename(String(p)) : "";
  if (["Read", "Write", "Edit", "NotebookEdit"].includes(name)) return name + " " + base(input.file_path || input.notebook_path);
  if (name === "Agent") return "Agent " + (input.subagent_type || input.description || "");
  if (name === "Grep" || name === "Glob") return name + " " + String(input.pattern || "").slice(0, 30);
  if (name === "Bash" || name === "PowerShell") return name + " " + String(input.description || input.command || "").slice(0, 40);
  return name;
}

// Calls = API requests (deduped by message id) with their tool uses; between calls - tool results and user messages.
function parse(lines) {
  const calls = [];
  const byId = new Map();
  const results = new Map();
  let pendingUser = [];
  for (const l of lines) {
    if (!l.trim()) continue;
    let e; try { e = JSON.parse(l); } catch { continue; }
    if (e.type === "assistant" && e.message && e.message.usage) {
      const id = e.message.id;
      let c = byId.get(id);
      if (!c) {
        c = { id, ctx: 0, out: 0, tools: [], userBefore: pendingUser };
        pendingUser = [];
        byId.set(id, c); calls.push(c);
      }
      c.ctx = Math.max(c.ctx, ctxOf(e.message.usage));
      c.out = Math.max(c.out, e.message.usage.output_tokens || 0);
      for (const b of e.message.content || []) if (b.type === "tool_use") c.tools.push({ id: b.id, name: b.name, input: b.input });
    } else if (e.type === "user" && e.message && !e.isMeta) {
      const content = e.message.content;
      if (Array.isArray(content) && content.some(b => b.type === "tool_result")) {
        for (const b of content) if (b.type === "tool_result") results.set(b.tool_use_id, textLen(b.content));
      } else {
        pendingUser.push(textLen(content));
      }
    }
  }
  return { calls, results };
}

// Growth between two consecutive calls: own output of the earlier call first, the rest by size of what came in between.
function split(prev, next, results, items) {
  const growth = next.ctx - prev.ctx;
  if (growth <= 0) return;
  const own = Math.min(prev.out, growth);
  add(items, "own answers", own);
  const parts = prev.tools.map(t => [label(t.name, t.input), results.get(t.id) || 0]);
  for (const u of next.userBefore) parts.push(["user message", u]);
  const total = parts.reduce((s, p) => s + p[1], 0);
  const rest = growth - own;
  if (total > 0) for (const [name, w] of parts) add(items, name, rest * w / total);
  else add(items, "own answers", rest);
}

function add(items, name, n) { items.set(name, (items.get(name) || 0) + n); }

function line(current, delta, items, what) {
  const zone = current < ACTIVE_LIMIT ? "active work zone" : "passive work zone";
  let s = "Context " + k(current) + " / " + k(WINDOW) + " · " + zone;
  if (delta !== null) {
    s += " · " + what + " " + (Math.abs(delta) < MIN_ITEM ? "<1k" : (delta >= 0 ? "+" : "-") + k(Math.abs(delta)));
    const top = [...items].filter(([, n]) => n >= MIN_ITEM).sort((a, b) => b[1] - a[1]).slice(0, TOP_ITEMS);
    if (top.length) s += ": " + top.map(([name, n]) => name + " +" + k(n)).join(", ");
  }
  return s;
}

function out(event, text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } }));
}

function agentTranscript(inp) {
  if (inp.agent_transcript_path) return inp.agent_transcript_path;
  if (!inp.transcript_path) return "";
  if (path.basename(inp.transcript_path).startsWith("agent-")) return inp.transcript_path;
  const dir = path.join(path.dirname(inp.transcript_path), inp.session_id || path.basename(inp.transcript_path, ".jsonl"), "subagents");
  return path.join(dir, "agent-" + inp.agent_id + ".jsonl");
}

let raw = ""; process.stdin.on("data", d => raw += d).on("end", () => {
  let inp = {};
  try { inp = JSON.parse(raw); } catch (error) { process.stderr.write("Context meter: the input was not read as JSON - " + error.message + "\n"); process.exit(1); }
  const event = inp.hook_event_name;

  if (event === "SessionStart") { if (!inp.agent_id) out(event, EXPLAIN); return; }

  if (event === "UserPromptSubmit") {
    if (inp.agent_id || !inp.transcript_path) return;
    let lines; try { lines = readTail(inp.transcript_path); } catch { return; }
    const { calls, results } = parse(lines);
    if (!calls.length) return;
    // Last finished turn = calls after the last user message; baseline = the call before that message.
    let first = calls.length - 1;
    while (first > 0 && !calls[first].userBefore.length) first--;
    const last = calls[calls.length - 1];
    if (first === 0) { out(event, line(last.ctx, null)); return; }
    const items = new Map();
    for (let i = first; i < calls.length; i++) split(calls[i - 1], calls[i], results, items);
    out(event, line(last.ctx, last.ctx - calls[first - 1].ctx, items, "last turn"));
    return;
  }

  if (event === "PostToolUse") {
    if (!inp.agent_id) return;
    let lines; try { lines = readTail(agentTranscript(inp)); } catch { return; }
    const { calls, results } = parse(lines);
    if (!calls.length) return;
    const last = calls[calls.length - 1];
    let state = {};
    const stateFile = path.join(STATE_DIR, String(inp.agent_id).replace(/[^\w.-]/g, "_") + ".json");
    try { state = JSON.parse(fs.readFileSync(stateFile, "utf8")); } catch {}
    if (state.lastCall === last.id) return;
    let text = "";
    if (calls.length < 2) text = line(last.ctx, null);
    else {
      const items = new Map();
      split(calls[calls.length - 2], last, results, items);
      text = line(last.ctx, last.ctx - calls[calls.length - 2].ctx, items, "last step");
    }
    if (!state.explained) text = EXPLAIN + "\n" + text;
    try { fs.mkdirSync(STATE_DIR, { recursive: true, mode: 0o700 }); const tmp = stateFile + "." + process.pid + ".tmp"; fs.writeFileSync(tmp, JSON.stringify({ lastCall: last.id, explained: true }), { mode: 0o600, flag: "wx" }); fs.renameSync(tmp, stateFile); } catch {}
    out(event, text);
  }
});'
