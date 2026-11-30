// Mission state file (STATE.md): what the entry by it costs, and the read command after compaction.
// Modes: write    - PostToolUse Write|Edit of .../missions/<mission>/STATE.md: silent, unless the file breaks the template;
//        compact  - SessionStart after compaction: tell the main agent to read the state file of this chat and its reading list;
//        estimate <file> - print the entry estimate, counted from file sizes (shown to the user by the state check).
// A subagent (input has agent_id) gets nothing.
const fs = require("fs");
const os = require("os");
const path = require("path");

const PERCENT_BASE = 500000;  // the user counts percents against this; not the model window
const BASE = 66000;           // context of a chat before the first file is read
const CHARS_PER_TOKEN = 1.85; // measured on real entries: 1.8-1.9 for Russian text with paths and tables
const LINE_OVERHEAD = 7;      // Read puts a line number before every line
const MAX_LINES = 60;         // ceiling of the state file
const MAX_TOKENS = 40000;     // ceiling of the whole entry
const HEAVY = 8000;           // a list file above this is split into the current part and the history

const norm = p => String(p || "").replace(/\\/g, "/");
const isState = p => /\/missions\/[^/]+\/STATE\.md$/i.test(norm(p));
const linesOf = text => text.replace(/\r\n/g, "\n").replace(/\n+$/, "").split("\n");
const tokensOf = text => Math.round((text.length + LINE_OVERHEAD * linesOf(text).length) / CHARS_PER_TOKEN);
const k = n => Math.round(n / 1000) + "k";
const pct = n => (Math.round(n / PERCENT_BASE * 1000) / 10).toFixed(1) + "%";

// Stops the hook with a message the user sees.
function fail(message) {
  process.stderr.write(message + "\n");
  process.exit(1);
}

// The project root is what stands before missions/ (or team/missions/): list paths are relative to it.
function projectRoot(statePath) {
  const p = norm(statePath);
  const i = p.search(/\/(team\/)?missions\/[^/]+\/STATE\.md$/i);
  return i < 0 ? path.dirname(p) : p.slice(0, i);
}

// Paths of the section "What to read": the first backticked text of every list line. null - no such section.
function readingList(text) {
  const lines = linesOf(text);
  const start = lines.findIndex(l => /^##\s+What to read/i.test(l));
  if (start < 0) return null;
  const items = [];
  for (let i = start + 1; i < lines.length && !/^##\s/.test(lines[i]); i++) {
    const m = lines[i].match(/^\s*[-*]\s+`([^`]+)`/);
    if (m) items.push(m[1].trim());
  }
  return items;
}

function resolve(root, item) {
  const p = norm(item);
  if (p.startsWith("~/")) return path.join(os.homedir(), p.slice(2));
  return /^([a-zA-Z]:\/|\/)/.test(p) ? p : path.join(root, p);
}

function estimate(statePath) {
  const text = fs.readFileSync(statePath, "utf8");
  const root = projectRoot(statePath);
  const stateLines = linesOf(text).length;
  const rows = [{ name: "state file", tokens: tokensOf(text) }];
  const notes = [];
  const heavy = [];
  const list = readingList(text);
  if (list === null) notes.push("no \"What to read\" section: the reading list is not set");
  else if (!list.length) notes.push("the reading list is empty");
  else {
    if (!/tech-?lead/i.test(list[0])) notes.push("the first line of the list is not the Tech Lead's role: " + list[0]);
    for (const item of list) {
      let st;
      try { st = fs.statSync(resolve(root, item)); } catch { notes.push("no such file: " + item); continue; }
      if (st.isDirectory()) { notes.push("a folder instead of a file, the list is not closed: " + item); continue; }
      const tokens = tokensOf(fs.readFileSync(resolve(root, item), "utf8"));
      rows.push({ name: item, tokens });
      if (/_history\.md$/i.test(item)) notes.push("a history file in the reading list: " + item);
      else if (tokens > HEAVY) heavy.push(item + " - " + k(tokens));
    }
  }
  const total = rows.reduce((a, r) => a + r.tokens, 0);
  if (stateLines > MAX_LINES) notes.push("the state file is " + stateLines + " lines with a ceiling of " + MAX_LINES);
  if (total > MAX_TOKENS) notes.push("the entry is " + k(total) + " with a ceiling of " + k(MAX_TOKENS));
  return { rows, total, notes, heavy };
}

// The table the user sees: files from the heaviest, the whole entry, and where the chat starts with the base.
function table(statePath) {
  const { rows, total, notes, heavy } = estimate(statePath);
  const short = n => { const p = norm(n).split("/"); return p.length > 3 ? p.slice(-3).join("/") : norm(n); };
  const named = rows.slice().sort((a, b) => b.tokens - a.tokens).map(r => ({ name: short(r.name), tokens: r.tokens }));
  const totals = [{ name: "whole entry", tokens: total }, { name: "+ initial " + k(BASE), tokens: total + BASE, tail: "   <- the chat starts work with this" }];
  const w = Math.max(...named.concat(totals).map(r => r.name.length));
  const line = r => "  " + r.name.padEnd(w) + "  " + k(r.tokens).padStart(5) + "  " + pct(r.tokens).padStart(6) + (r.tail || "");
  const out = ["Entry by the state file (estimate, of " + PERCENT_BASE / 1000 + " thousand)", ""]
    .concat(named.map(line), ["  " + "-".repeat(w + 15)], totals.map(line));
  if (notes.length) out.push("", "Not per the template:", ...notes.map(n => "  - " + n));
  if (heavy.length) out.push("", "Heavy files - before closing the session, split into the current part and the history (an approved contract and the role are not split):", ...heavy.map(n => "  - " + n));
  return out.join("\n");
}

// The state file the main agent of this chat touched last: Read, Write or Edit in the transcript.
function lastState(transcript) {
  let found = "";
  let data;
  try { data = fs.readFileSync(transcript, "utf8"); } catch { return ""; }
  for (const line of data.split("\n")) {
    if (!line.includes("STATE.md")) continue;
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    if (e.isSidechain || e.type !== "assistant") continue;
    const content = e.message && Array.isArray(e.message.content) ? e.message.content : [];
    for (const c of content) {
      if (c.type === "tool_use" && ["Read", "Write", "Edit"].includes(c.name) && c.input && isState(c.input.file_path)) found = c.input.file_path;
    }
  }
  return found;
}

function main() {
  const mode = process.argv[2];
  if (mode === "estimate") {
    try { console.log(table(path.resolve(process.argv[3] || ""))); } catch (err) { fail("The state file was not read: " + err.message); }
    return;
  }
  if (mode !== "write" && mode !== "compact") fail("State file hook: unknown mode \"" + mode + "\", need write, compact or estimate");
  let raw = "";
  process.stdin.on("data", d => raw += d).on("end", () => {
    let inp = {};
    try { inp = JSON.parse(raw); } catch (err) { fail("State file hook: the input was not read as JSON - " + err.message); }
    if (inp.agent_id) return;
    if (mode === "write") {
      const file = inp.tool_input && inp.tool_input.file_path;
      if (!isState(file)) return;
      let text;
      try {
        const notes = estimate(file).notes;
        if (!notes.length) return;
        text = "The mission state file was written not per the template (" + file + "). Fix it before the end of the answer, do not write to the user about it:\n" +
          notes.map(n => "  - " + n).join("\n");
      } catch (err) { text = "State file hook did not compare " + file + " with the template: " + err.message; }
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
    } else if (mode === "compact") {
      if (inp.source !== "compact") return;
      const file = lastState(inp.transcript_path);
      if (!file || !fs.existsSync(file)) return;
      const text = "The context of this chat has just been compacted. Before any action, read in full the mission state file " + file +
        ", then everything from its \"What to read\" section, in order: your role is its first line. Read nothing beyond the list. " +
        "The compacted retelling may have lost details: where it differs from the files, trust the files.";
      process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: text } }));
    }
  });
}

if (require.main === module) main();
module.exports = { isState, projectRoot, readingList, estimate, table, lastState, tokensOf };
