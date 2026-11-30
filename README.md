[English](README.md) · [Українська](README.uk.md) · [Deutsch](README.de.md)

# team-playbook - how to use

I have been working with artificial intelligence since it first appeared, and all along I have been trying to build it into my work so that there is less work or so that I get more done. There is no less work yet, but productivity has grown many times over.

The first problem I was fighting: chats do not pass information to each other. All those modes that compress the conversation when moving to a new session work poorly - something always gets lost. So I started working in projects: all decisions and agreements are stored in the project's files, not in the chat's memory. Close the chat - nothing is lost, a new chat continues from the same place.

Then I hit the next limit: one chat cannot carry a large project as a whole. I had to hand the work out to agents - each with its own role (developer, checker and so on) - and work out how they pass data to each other. That is how team-playbook came about.

Next, already on large projects, I ran into such a thing as spaghetti code. On small ones it is not visible: everything works well, applications live stably for many months. But when a new block needs to be built into a function that already works, it turns out there is nowhere to connect it: there are no connection points, there is scattered code where one and the same thing is written in several places. Here I had to change not the tools anymore, but the very way of building code. How I came to this and what I did - in `CODE_IDEOLOGY.md`.

Everything is tested on a regular Claude Max 5x subscription (107 euros a month), and always on the latest models: I started with GPT and Claude, now I work in Claude Code with Opus 5.5 in Visual Studio Code. For those who work in Cursor, there is a separate file `team/RUN_CURSOR.md`: it is an instruction for the AI - following it, the AI launches the team's agents with Cursor's own tools, and the work itself goes the same way.

What tasks do I solve this way? From simple chains of letters on one topic to complex applications. For example, right now I am writing a connector between Zoho CRM, Shopify and Reverb (the top marketplace for reselling guitars, something like eBay).

Install it and start your first project - everything is below, step by step.

## Installation

Put the `team-playbook/` folder in place per `team/SETTINGS_CLAUDE_CODE.md`, "Installing the framework and skills". This is the framework - a source folder, not a project: the skills take the team and the templates from it for every new project. You can also put it elsewhere - then `team-init` (it takes the team and the templates from the framework) will ask for the path to it. The skills from `skills/` - per the same section.

> The role prompts and task complexity are designed for models in the Opus 4.8 class and above. On weaker models quality is not guaranteed. The framework is written for Claude Code. If you work with another tool or model, ask it to find the Claude Code dependencies in the framework and adapt them to itself.

> The `[Claude Code]` marker in the framework's documents - Claude Code mechanics; it applies to the line or phrase it stands before. In another system, find an equivalent or a replacement; the meaning of the rule does not change.

## Getting started

**There is no project yet.**
1. Basic research: gather the initial information on the task.
2. `project-init`: set up the project.
3. `team-init`: deploy the team.
4. `new-role`: if your stack is not PHP - rewrite the roles for the project's stack.

**There is a project.**
1. Open a new chat, hand it the project's `AGENTS.md`: "We are working in this project".
2. Hand it the role file: "This is your role, tell me how you understood it".
3. If this is the Tech Lead role (`team/roles/techlead.md`), they report how they understood the role and run the work per the workflow. If it is another role, this is short work within the project without a Tech Lead.

If the project has an onboarding (`ONBOARDING.md`), hand it to the Tech Lead's chat instead of steps 1-2: "Onboarding in stages". The Tech Lead enters the project in stages and waits for you after each one. A chat with another role starts with steps 1-2, as usual: the onboarding is only for the Tech Lead.

## Lifecycle

```
Task
  -> research: gather what is known
  -> project: materials and decisions are kept in one place
  -> team: joins when the task has grown
  -> architecture: if there is something to hold together
  -> missions in a loop:
       contract -> work -> check -> acceptance -> closing
       (the project's plan and decisions are updated after each one)
  -> project done
```

If the team was deferred - deploy it later with the `team-init` skill.

## What's inside

- `team/` - the team framework: roles (`roles/`), the mission chain (`workflow.md`), launching agents (`RUN.md`), Claude Code settings (`SETTINGS_CLAUDE_CODE.md`), templates (contract - `contract-template.md` and the example `contract-example.md`, task, question to the user, deploy, architecture canon, security - `security-template.md` and the PHP example `security-example.md`, code writing rules - the blank form `code-rules-template.md` and the example `code-rules-example.md`, functional specification - `functional-spec-template.md`, onboarding a new chat in stages instead of compact - `onboarding-template.md`, the mission state file and closing the session - `state-template.md`, role documents list - the blank form `role-docs-template.md`), report evaluation, tools (`tools/`: the code checks linter - `linter.md`, the functional specifications linter - `spec-linter.md`, the linter lock against edits by agents and its runs after every code edit and before a commit - `linter-guard.md`, the code map - `code-map.md`) and Claude Code hooks (`hooks/`; the texts of the task and contract check menus - `hooks/skills/`) - instructions on how to create them or install them in the project if the user agrees. The placeholders (`<project>`, `<app>`, `<SERVER_ROOT>`, `[brief project description]`, "Local environment" for the Developer and the Tester) are filled in for the specific project; if the project's stack is not PHP, filling them in is not enough - the roles are also rewritten for the stack (see `TEAM.md`, "Roles").
- `skills/` - three skills:
  - `project-init` - create and organize a new project (file structure).
  - `team-init` - deploy the team into a project from the framework.
  - `new-role` - create a new team role or rewrite an existing one for your stack.
- `TEAM.md` - the team's operating principles (read before the first mission).

## What to read next

1. `README.md` (this file) - what lives where.
2. `TEAM.md` - the principles: the chain, roles, gates, rules.
3. `team/roles/` - the roles, a working sample for PHP (developer, beard-hunter, checker, reviewer, tester, researcher, architect, techlead); they are rewritten for your stack with the `new-role` skill.
4. `team/workflow.md` and `team/RUN.md` - the mechanics of a mission and of launching.

From there, follow the links inside these files: where a topic is covered in more detail in another document, there is a link to it.

---

> **Disclaimer.** The examples and templates in this set are illustrative - they are not real configurations or ready-made "100%" solutions. You are responsible for the security, data, and money of your own applications, and you assemble the necessary amount of rules yourself. Check everything for your own project: a mistake can cost you data, money, or your job.
