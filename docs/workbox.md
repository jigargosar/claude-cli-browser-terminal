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

- Socket drops sends silently: `send` in `web/socket.js` skips a message while the socket isn't open. A comment send during a disconnect is lost, and the comments are cleared anyway.
  - Also: an unknown message type is ignored silently, against fail-loudly.
- Instruction review: review the global `CLAUDE.md`, the project `CLAUDE.md`, `docs/workbox.md` and `REPLY_PROMPT` in `server.mjs` for effect. Find which rules to drop, and how to change the rest so they take effect.
  - Findings: `docs/icebox-task-references/instruction-review.md`.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
- 2026-12-08 Rules not in effect: every rule not in effect was implemented, put into effect, sent to the icebox as a task, or deleted.
- 2026-12-08 Link rules: the reply prompt asks for short link anchors, links for every file and task, one range for back-to-back lines, no link text repeating its quote, and numbered lists.
