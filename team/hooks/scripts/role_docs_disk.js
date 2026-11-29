// Disk side of the role documents list: the list and the task on disk, files under the watched globs, reads of a transcript.
const fs = require("fs");
const path = require("path");
const { LIST, slash, normPath, key, globRe } = require("./role_docs.js");

// Nearest folder at or above `from` that holds `rel`; "" when none.
function findRootWith(from, rel) {
  let dir = path.resolve(String(from || "."));
  for (let k = 0; k < 40; k++) {
    if (fs.existsSync(path.join(dir, rel))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return "";
    dir = up;
  }
  return "";
}

// Folder holding the nearest team/ROLE_DOCS.md at or above `from`; "" when none.
const findListRoot = from => findRootWith(from, LIST);

// Text of the list of the project at `root`; null when there is no list.
function readListText(root) {
  const file = root && path.join(root, LIST);
  return file && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

// Root-relative files on disk that match a glob, expanded folder by folder.
function globFiles(root, glob) {
  let found = [""];
  const parts = slash(glob).split("/");
  parts.forEach((part, i) => {
    const last = i === parts.length - 1;
    const re = globRe(part);
    found = found.flatMap(base => {
      const dir = path.join(root, base);
      if (!part.includes("*")) return fs.existsSync(path.join(dir, part)) ? [base + part + (last ? "" : "/")] : [];
      if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
      return fs.readdirSync(dir, { withFileTypes: true })
        .filter(e => re.test(e.name) && (last ? e.isFile() : e.isDirectory()))
        .map(e => base + e.name + (last ? "" : "/"));
    });
  });
  return found;
}

// Root-relative files under all watched globs, sorted, each once.
const watchedFiles = (root, globs) => [...new Set(globs.flatMap(g => globFiles(root, g)))].sort();

// The folder and its parents, up to 12 levels.
function ancestors(dir) {
  const all = [];
  for (let k = 0; k < 12; k++) { all.push(dir); const up = path.dirname(dir); if (up === dir) break; dir = up; }
  return all;
}

// Absolute path of the first promptTasks candidate on disk: as written, as Read in the transcript, or from cwd up; "" if none.
function locateTask(task, uses, cwd) {
  for (const c of task.candidates) {
    if (path.isAbsolute(c) && fs.existsSync(c)) return c;
    const tail = key(c).replace(/^(\.\.?\/)+/, "");
    const read = uses.map(b => b.name === "Read" ? String((b.input || {}).file_path || "") : "")
      .find(f => f && (key(f) === tail || key(f).endsWith("/" + tail)) && fs.existsSync(f));
    const found = read || ancestors(cwd).map(b => path.resolve(b, c)).find(p => fs.existsSync(p));
    if (found) return found;
  }
  return "";
}

// Tool uses of a transcript, in order; throws when the transcript cannot be read.
function toolUses(transcriptPath) {
  const uses = [];
  for (const l of fs.readFileSync(transcriptPath, "utf8").split("\n")) {
    if (!l) continue;
    let e; try { e = JSON.parse(l); } catch { continue; }
    const c = e.type === "assistant" && e.message && Array.isArray(e.message.content) ? e.message.content : [];
    for (const b of c) if (b.type === "tool_use") uses.push(b);
  }
  return uses;
}

const samePath = (a, b) => a === b || a.endsWith("/" + b) || b.endsWith("/" + a);
const readsOf = (n, uses) => uses.filter(b => b.name === "Read" && samePath(normPath((b.input || {}).file_path), n));

// True when the Reads of a file in this session cover all its lines: one Read without offset/limit, or pieces together.
function readWhole(n, uses) {
  const reads = readsOf(n, uses);
  if (!reads.length) return false;
  let lines = 0;
  try { lines = fs.readFileSync(reads[reads.length - 1].input.file_path, "utf8").replace(/\r?\n$/, "").split("\n").length; } catch { return false; }
  const seen = new Uint8Array(lines + 2);
  for (const b of reads) {
    const from = Math.max(1, Number(b.input.offset) || 1);
    const to = b.input.limit ? from + Number(b.input.limit) - 1 : from + 1999;
    for (let i = from; i <= Math.min(to, lines); i++) seen[i] = 1;
  }
  for (let i = 1; i <= lines; i++) if (!seen[i]) return false;
  return true;
}

module.exports = { findListRoot, readListText, watchedFiles, locateTask, toolUses, readWhole };
