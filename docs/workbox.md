# Working in the workbox

- `[offer]`: Claude offers the step, with the context needed to decide.
- Claude looks out for work that can be delegated `[offer]`.
- The user can override a rule only with a solid reason. Claude first offers a simpler solution that keeps the rule, or accepts the override. The reason is to avoid dogma.
- Work happens only on a task in the task list.
- A new task goes to the icebox, or to the task list if it has room `[offer]`.
- Before switching to an unrelated task, Claude commits pending changes `[offer]`.
- Before starting work, Claude restates the task and lists the steps.
- Before handing over for review, Claude:
  - tests and reviews the change.
  - adds an `[Unreleased]` entry in `CHANGELOG.md` for each change a user can notice.
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude deletes the task and commits `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve the current task, such as an unrelated feature, bug or question.
- Rabbit hole: the user keeps refining, researching or debating part of the current task after a pragmatic solution is already available.
  - Example: yak shaving on docs and instructions.
- On either one, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Rules in effect: when this task starts, copy every rule in effect into one list here, word for word. Then decide each rule's fate.
  - Places to copy from, and look for more: `~/.claude/CLAUDE.md`, the project `CLAUDE.md`, this file's rules, `REPLY_PROMPT` in `server.mjs`, the Concise output style, the tickler's guidance in its `register.js`, the `:about` entries in `package.json`, rule-like code comments, skills, hooks and settings files.

- Link rules in the reply prompt: add the user's link rules to `REPLY_PROMPT` in `server.mjs`. A change there needs a ccw restart.
  - Done: the anchor rule gained "The anchor is a few words inside the sentence, never the whole sentence or quote."
  - Done: the five drafts are in `REPLY_PROMPT`. They take effect at the next ccw restart.
  - Already covered: line numbers checked against the file as it is now, and unlinkable content carried forward.
  - Related icebox item: "Link URLs and folders in replies."
- Rules not in effect: every rule not in effect is moved into this one list, with no exceptions.
  - Moved here word for word, from the icebox and from other files. The icebox keeps only real work.
  - Reply and link rules:
    - An output style that makes Claude's replies understood the first time.
      - Why: unclear replies make the user repeat the same correction again and again. That delays everything, and it is the most severe problem.
  - Rabbit hole:
    - Delegate: make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
      - Design: `docs/icebox-task-references/rabbit-hole-hook.md`.
      - The agent that builds it also tries to break it:
        - Replay the 2026-12-08 transcript. The hook must fire during the reply-rewrite loop.
        - Replay a long code task without commits. Count the false alarms.
  - The user's own rules:
    - Agent rules, the user's fundamental principles. Move them to a rules file later.
      - Give the agent enough context. Give it an identifiable end condition.
      - The agent reports back regularly. If it keeps retrying or looking for workarounds, it checks back. Claude checks on it regularly.
      - More of the user's agent rules exist only in the user's head. Add them here, and file them somewhere.
    - Get the user's jq rules, which so far exist only in the user's head, and file them somewhere.
  - Then judge the rules of this project. Keep the important reply rules, in `REPLY_PROMPT` or here. Delete the rest.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
