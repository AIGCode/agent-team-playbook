// Role documents list of a project (team/ROLE_DOCS.md) and the launch prompt of an agent: parsing and decisions, no disk access.
const path = require("path");

const LIST = "team/ROLE_DOCS.md";
const STOP = "\\s\"'`«»()<>";
const TASK_RE = new RegExp("(?:[^" + STOP + "]*\\/)?tasks\\/[^" + STOP + "\\/]+\\.md", "gi");
const slash = s => String(s || "").replace(/\\/g, "/");
const normPath = s => slash(s).toLowerCase();
const canonPath = p => path.posix.normalize(slash(p));
const key = p => normPath(canonPath(p));

// Lines outside fenced code blocks (``` or ~~~, closed by the same mark at least as long) and the fence left open, or "".
function scanFences(text) {
  const lines = [];
  let fence = "", openLine = 0;
  String(text).split(/\r?\n/).forEach((line, i) => {
    const m = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) { if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = ""; return; }
    if (m) { fence = m[1]; openLine = i + 1; return; }
    lines.push(line);
  });
  return { lines, open: fence, openLine };
}

// Text without fenced code blocks; an unclosed block drops the rest of the text.
const withoutCode = text => scanFences(text).lines.join("\n");

// Paths of one list item: the text before " - ", split by commas, without backticks.
function itemPaths(item) {
  return item.split(/\s+-\s+/)[0].split(",").map(s => s.replace(/`/g, "").trim()).filter(Boolean);
}

// Note of one list item: the text after the first " - ", or "".
const itemNote = item => item.split(/\s+-\s+/).slice(1).join(" - ").trim();

// Sections of the list text, an app with every section of its name; throws, naming `file` and the place, on a heading outside the format or an unclosed code block.
function parseList(text, file) {
  const list = { roles: {}, apps: {}, watch: [], optional: [], notes: {} };
  const scan = scanFences(text);
  if (scan.open) throw new Error(file + ": code block " + scan.open + " opened on line " + scan.openLine + " and not closed");
  let docs = null;
  for (const line of scan.lines) {
    const head = line.match(/^##\s+(.+?)\s*$/);
    if (head) {
      const h = head[1];
      const role = h.match(/^Role:\s*(\S+)$/);
      const app = h.match(/^App:\s*(\S+)$/);
      if (role) docs = list.roles[role[1].toLowerCase()] = [];
      else if (app) { const a = { roles: [], docs: [] }; (list.apps[app[1].toLowerCase()] ||= []).push(a); docs = a.docs; }
      else if (h === "Watched") docs = list.watch;
      else if (h === "Optional") docs = list.optional;
      else throw new Error(file + ": section outside the list format: ## " + h);
      continue;
    }
    if (!docs) continue;
    const roles = line.match(/^Roles:\s*(.*)$/);
    const appEntry = Object.values(list.apps).flat().find(a => a.docs === docs);
    if (roles && appEntry) appEntry.roles = roles[1].split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    else if (/^\s*[-*]\s+/.test(line)) {
      const item = line.replace(/^\s*[-*]\s+/, "");
      const paths = itemPaths(item);
      docs.push(...paths);
      if (docs !== list.optional && itemNote(item)) for (const p of paths) list.notes[p] = itemNote(item);
    }
  }
  return list;
}

// Apps of the task lines "App: <app>" outside code blocks, lower case.
function taskApps(taskText) {
  const re = /^[ \t>*-]*\**App:\**[ \t]*`?([A-Za-z0-9_.-]+)`?[ \t]*$/gm;
  return [...new Set([...withoutCode(taskText).matchAll(re)].map(m => m[1].toLowerCase()))];
}

// { docs } of the role section and of the app sections naming the role (no app line - every app), or { problem }.
function roleNeeds(list, role, apps) {
  const noSection = apps.filter(a => !list.apps[a]);
  if (noSection.length) return { problem: "no application section in the list: " + noSection.join(", ") };
  const docs = [...(list.roles[role] || [])];
  for (const a of apps.length ? apps : Object.keys(list.apps)) for (const s of list.apps[a]) if (s.roles.includes(role)) docs.push(...s.docs);
  return { docs: [...new Set(docs)] };
}

// List lines of the task sections "## Do not read" outside code blocks.
function skipLines(taskText) {
  const lines = [];
  let inSkip = false;
  for (const line of withoutCode(taskText).split("\n")) {
    if (/^##\s/.test(line)) inSkip = /^##\s+Do not read\s*$/.test(line);
    else if (inSkip && /^\s*[-*]\s+/.test(line)) lines.push(line);
  }
  return lines;
}

// { skip } of "Do not read", or { problem } on a reason without a word (2+ letters, <…> not counted) or a path outside the list.
function skipDocs(list, taskText) {
  const listed = new Set([...Object.values(list.roles).flat(), ...Object.values(list.apps).flat().flatMap(a => a.docs)].map(key));
  const skip = [];
  for (const line of skipLines(taskText)) {
    const m = line.replace(/^\s*[-*]\s+/, "").match(/^(\S+?)(?:\s+-\s+(.*))?$/);
    const doc = m ? key(m[1].replace(/`/g, "")) : "";
    if (!m || !/[A-Za-z\u0400-\u04FF]{2}/.test((m[2] || "").replace(/<[^>]*>/g, ""))) return { problem: "\"Do not read\": a line without a reason: " + line.trim() };
    if (!listed.has(doc)) return { problem: "\"Do not read\": a path not from a role or application section of the list: " + doc };
    skip.push(doc);
  }
  return { skip };
}

// A glob of "Watched" (or one folder of it) as a regular expression: * stays inside one folder.
const globRe = glob => new RegExp("^" + glob.split("*").map(p => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*") + "$", "i");

// True when a root-relative .md path lies under "Watched" and no section records it.
function isOrphan(rel, list) {
  const recorded = new Set([...Object.values(list.roles).flat(), ...Object.values(list.apps).flat().flatMap(a => a.docs), ...list.optional].map(key));
  return /\.md$/i.test(rel) && list.watch.some(g => globRe(g).test(slash(rel))) && !recorded.has(key(rel));
}

// Role of a prompt naming team/roles/<role>.md (any slash, any case); "" when none.
const promptRole = text => (normPath(text).match(/team\/roles\/([a-z-]+)\.md/) || [])[1] || "";

// Task paths of a prompt (any slash and case): { tight, candidates longest first, spaces allowed }.
// The case is kept as written: a case-sensitive file system needs it to open the task.
function promptTasks(text) {
  const tasks = [];
  for (const line of slash(text).split("\n")) for (const m of line.matchAll(TASK_RE)) {
    const end = m.index + m[0].length;
    const starts = [...line.slice(0, m.index).matchAll(new RegExp("[" + STOP + "]", "g"))].map(s => s.index + 1);
    const longer = starts.map(s => line.slice(s, end)).filter(c => c.length > m[0].length);
    tasks.push({ tight: m[0], candidates: [...new Set([...longer, m[0]])] });
  }
  return tasks.filter((t, i) => tasks.findIndex(o => normPath(o.tight) === normPath(t.tight)) === i);
}

// Tool uses with every Read path in one form: forward slashes, no ./ or ../ inside.
const canonReads = uses => uses.map(b => b.name === "Read" && b.input && b.input.file_path
  ? { ...b, input: { ...b.input, file_path: canonPath(b.input.file_path) } } : b);

module.exports = { LIST, slash, normPath, key, globRe, parseList, taskApps, roleNeeds, skipDocs, isOrphan, promptRole, promptTasks, canonReads };
