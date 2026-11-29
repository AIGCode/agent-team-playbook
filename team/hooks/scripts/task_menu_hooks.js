// Menu hooks of a task and a contract. Mode is argv[2]:
//   write  - PostToolUse Write|Edit: after Write of a task (team/missions/<m>/tasks/*.md) hand the main agent the task
//            menu text, or the auto loop when the auto mode is on in this chat; after a contract
//            (team/missions/<m>/contract*.md) gets its half for agents - the same for the contract.
//            The user half of a contract and later edits of the half for agents get nothing.
//   choice - PostToolUse AskUserQuestion: after the user answered a task or contract menu, hand the main agent the text
//            of the chosen item; "Auto until session end" / "Back to manual mode" switch the auto mode of this chat.
// The text goes as additionalContext: the user does not see it. A subagent (input has agent_id) gets nothing.
const fs = require("fs");
const { KINDS, CHECK, FIX, AUTO_ON, AUTO_OFF, AGENTS_HALF, kindOf, fail, skillText, autoBundle, answersOf,
  hasState, setState, autoOn, setAuto, hasAgentsHalf } = require("./task_menu.js");

const TASK = /(^|\/)team\/missions\/[^/]+\/tasks\/[^/]+\.md$/;
const CONTRACT = /(^|\/)team\/missions\/[^/]+\/contract[^/]*\.md$/;

// Text after Write of a task: the menu, or the auto loop when it is on in this chat.
function taskText(file, session) {
  const head = "You wrote a task for an agent (" + file + "). Do not self-check: ";
  if (autoOn(session, "task")) return head + "the auto check is on in this chat.\n\n" + autoBundle("task");
  return head + "the check and the launch are chosen by the user in the menu.\n\n" + skillText("task-menu") + "\n\n" +
    "If this write is a fix at the user's choice \"Fix\", do not show the \"Task\" menu: show the \"Fix\" menu.";
}

// Text after a write of a contract: only at the moment its half for agents appears, "" otherwise.
function contractText(inp, file, key) {
  const session = inp.session_id;
  if (!hasAgentsHalf(fs.readFileSync(file, "utf8"))) return "";
  const before = (inp.tool_response || {}).originalFile;
  const seenKey = "agents-" + Buffer.from(key).toString("hex").slice(-80);
  const fresh = typeof before === "string" ? !hasAgentsHalf(before) : !hasState(session, seenKey);
  setState(session, seenKey, true);
  if (!fresh) return "";
  const head = "You added the half \"" + AGENTS_HALF + "\" to the contract (" + file + "). Do not self-check: ";
  if (autoOn(session, "contract")) return head + "the auto check is on in this chat.\n\n" + autoBundle("contract");
  return head + "the comparison and the start of work are chosen by the user in the menu.\n\n" + skillText("contract-menu");
}

function writeText(inp) {
  const file = String((inp.tool_input || {}).file_path || "");
  const key = file.replace(/\\/g, "/").toLowerCase();
  if (TASK.test(key)) return inp.tool_name === "Write" ? taskText(file, inp.session_id) : "";
  if (CONTRACT.test(key)) return contractText(inp, file, key);
  return "";
}

// Text of the chosen menu item; "" for a question that is not a task or contract menu.
function choiceText(inp) {
  const session = inp.session_id;
  const qs = Array.isArray((inp.tool_input || {}).questions) ? inp.tool_input.questions : [];
  if (qs.length !== 1) return "";
  const kind = kindOf(String(qs[0].header || "").trim());
  if (!kind) return "";
  const a = answersOf(inp.tool_response)[0];
  if (!a) return "";
  const cmd = "The user chose \"" + a + "\" in the menu. This is their command:\n\n";
  if (a === AUTO_ON) {
    setAuto(session, kind, true);
    return "The user chose \"" + a + "\" in the menu: the auto check is on until the end of this chat. This is their command:\n\n" + autoBundle(kind);
  }
  if (a === AUTO_OFF) {
    setAuto(session, kind, false);
    return "The user chose \"" + a + "\" in the menu: the auto check in this chat is off. Show the same menu again, without the item \"" + AUTO_OFF + "\".";
  }
  if (CHECK.includes(a)) return cmd + skillText(kind + "-check");
  if (FIX.includes(a)) return cmd + skillText(kind + "-fix");
  if (KINDS[kind].launch.includes(a)) return "The user chose \"" + a + "\" in the menu: " + KINDS[kind].launchText;
  return "The user answered the menu in their own words: \"" + a + "\". Do as they say. " +
    "If they call for a fix - this is \"Fix\" with their comment, their words matter more than the list:\n\n" +
    skillText(kind + "-fix") + "\n\n" +
    "If no fix is needed and the user did not tell you to continue - do what they said and show the same menu again.";
}

const mode = process.argv[2];
let raw = "";
process.stdin.on("data", d => raw += d).on("end", () => {
  let inp;
  try { inp = JSON.parse(raw); } catch (e) { fail("Menu hook: the input was not read as JSON - " + e.message); }
  if (inp.agent_id) return;
  let text;
  if (mode === "write") text = writeText(inp);
  else if (mode === "choice") text = inp.tool_name === "AskUserQuestion" ? choiceText(inp) : "";
  else fail("Menu hook: unknown mode \"" + mode + "\", write or choice is needed");
  if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
});
