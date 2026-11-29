// Shared part of the menu hooks of a task and a contract: menu names, menu texts, the menu answer, the auto mode state.
// Menu texts are skills <name>/SKILL.md in the "skills" folder next to the folder of this file.
const fs = require("fs");
const path = require("path");
const os = require("os");

const SKILLS = path.join(__dirname, "..", "skills");
const STATE = path.join(os.tmpdir(), "claude-task-menu");

// Two menus of the same shape. The headers differ so that an answer is routed to the right texts.
const KINDS = {
  task: {
    headers: ["Task", "Check", "Fix", "Auto check"],
    launch: ["Approve and launch", "Launch as is"],
    launchText: "launch the agent on the task. Write nothing before the launch.",
  },
  contract: {
    headers: ["Contract", "Comparison", "Edit", "Auto compare"],
    launch: ["Start work", "Start as is"],
    launchText: "the contract is approved - set its status to approved per team/contract-template.md and start work by the contract.",
  },
};
const CHECK = ["Check", "Check again"];
const FIX = ["Fix"];
const AUTO_ON = "Auto until session end";
const AUTO_OFF = "Back to manual mode";
// Every menu item: an answer outside this list is the user's own words.
const LABELS = [...CHECK, ...FIX, AUTO_ON, AUTO_OFF, ...KINDS.task.launch, ...KINDS.contract.launch];
// Heading of the contract half for agents, word for word as in the contract template.
const AGENTS_HALF = "FOR AGENTS AND ACCEPTANCE";

const kindOf = header => Object.keys(KINDS).find(k => KINDS[k].headers.includes(header)) || null;

// Stops the hook with a message the user sees.
function fail(message) {
  process.stderr.write(message + "\n");
  process.exit(1);
}

const skillPath = name => path.join(SKILLS, name, "SKILL.md");

// Skill body without the frontmatter; "" when the skill is missing.
function readSkill(name) {
  if (!fs.existsSync(skillPath(name))) return "";
  return fs.readFileSync(skillPath(name), "utf8").replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n/, "").trim();
}

// Skill body; a missing skill stops the hook.
function skillText(name) {
  return readSkill(name) || fail("Menu hook: no menu text - not found " + skillPath(name));
}

// The auto mode hands over three texts at once: the loop, how to check, and the rules of the fix (its first paragraph;
// the rest of the fix text describes a menu the auto mode does not show).
function autoBundle(kind) {
  const fix = skillText(kind + "-fix").split("\n\n")[0];
  return skillText(kind + "-auto") + "\n\nThe \"Check\" text:\n\n" + skillText(kind + "-check") + "\n\nThe \"Fix\" text:\n\n" + fix;
}

// Answers of an AskUserQuestion result: the structured form { answers: { question: answer } }
// or the text «Your questions have been answered: "question"="answer". You can now ...».
function answersOf(r) {
  if (r && typeof r === "object" && !Array.isArray(r) && r.answers && typeof r.answers === "object") {
    return Object.values(r.answers).map(a => String(a).trim()).filter(Boolean);
  }
  const s = (typeof r === "string" ? r : JSON.stringify(r || "")).replace(/\\"/g, "\"");
  const i = s.lastIndexOf("\"=\"");
  if (i < 0) return [];
  let rest = s.slice(i + 3);
  const j = rest.indexOf("\". You can now");
  if (j >= 0) rest = rest.slice(0, j);
  else { const k = rest.lastIndexOf("\""); if (k >= 0) rest = rest.slice(0, k); }
  rest = rest.trim();
  return rest ? [rest] : [];
}

// Per-chat state: the auto mode of a menu kind, and the contracts whose half for agents was already announced.
const safe = s => String(s || "nosession").replace(/[^a-zA-Z0-9_-]/g, "_");
const stateFile = (session, name) => path.join(STATE, safe(session) + "." + name);
const hasState = (session, name) => fs.existsSync(stateFile(session, name));
function setState(session, name, on) {
  if (!on) return fs.rmSync(stateFile(session, name), { force: true });
  fs.mkdirSync(STATE, { recursive: true });
  fs.writeFileSync(stateFile(session, name), new Date().toISOString());
}
const autoOn = (session, kind) => hasState(session, "auto-" + kind);
const setAuto = (session, kind, on) => setState(session, "auto-" + kind, on);

// The half for agents is written when a section stands under its heading: a block («### …»), a folded section
// (<summary>) or a table row.
function hasAgentsHalf(text) {
  const s = String(text || "");
  const m = s.match(new RegExp("^#+[ \\t]*" + AGENTS_HALF + ".*$", "im"));
  if (!m) return false;
  const half = s.slice(m.index + m[0].length);
  return /^###[ \t]+\S/m.test(half) || /<summary>/i.test(half) || /^\|.*\|[ \t]*$/m.test(half);
}

module.exports = { KINDS, CHECK, FIX, AUTO_ON, AUTO_OFF, LABELS, AGENTS_HALF, kindOf, fail, readSkill, skillText, skillPath,
  autoBundle, answersOf, hasState, setState, autoOn, setAuto, hasAgentsHalf };
