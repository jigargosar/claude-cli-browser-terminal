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
  - adds an `[Unreleased]` entry in `CHANGELOG.md` for each change to the code or to user-facing docs.
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude deletes the task and commits `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve the current task, such as an unrelated feature, bug or question.
- Rabbit hole: the user keeps refining, researching or debating part of the current task after a pragmatic solution is already available.
  - Example: yak shaving on docs and instructions.
- On either one, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Socket drops sends silently: `send` in `web/socket.js` skips a message while the socket isn't open.
  - Done, not tested in a browser: after a disconnect the comments stay, and Send becomes Copy.
  - Done, not tested in a browser: an unknown message type shows in the red error banner, from the page and from the server.
  - Pending: the manual test. Add a comment, stop the server, click "Copy 1 comment", start the server again, and paste in the new tab.
  - Pending: automated page tests. The plan, not yet reviewed by the user: `docs/icebox-task-references/automated-page-tests.md`.
- High priority. Delegate: make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
  - Design: `docs/icebox-task-references/rabbit-hole-hook.md`.
  - The agent that builds it also tries to break it. Replay the 2026-12-08 transcript, where the hook must fire during the reply-rewrite loop. Replay a long code task without commits, and count the false alarms.
- Review `pnpm watch`: does it rebuild on changes outside `web/`, such as docs, so the page reloads for no reason?
  - Known: the server tells the tab to reload only when `dist/index.html` changes. Not read: what triggers a rebuild.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
- 2026-12-08 Rules not in effect: every rule not in effect was implemented, put into effect, sent to the icebox as a task, or deleted.
- 2026-12-08 Link rules: the reply prompt asks for short link anchors, links for every file and task, one range for back-to-back lines, no link text repeating its quote, and numbered lists.
