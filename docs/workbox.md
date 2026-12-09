# Working in the workbox

- `[offer]`: Claude offers the step, with the context needed to decide.
- Claude looks out for work that can be delegated `[offer]`.
- A task that can likely be done in under 5 minutes is done right away, since tracking it costs more than doing it.
- Any other work happens only on a task in the task list. Such a new task goes to the icebox, or to the task list if it has room `[offer]`.
- Before switching to an unrelated task, Claude commits pending changes `[offer]`.
- Before starting work, Claude restates the task and lists the steps.
- Before handing over for review, Claude:
  - tests and reviews the change.
  - adds an `[Unreleased]` entry in `CHANGELOG.md` for each change to the code or to user-facing docs, whether or not a user can notice it.
    - A comment-only change: Claude asks the user whether it gets an entry.
    - Dev tooling, tests and their scripts get no entry.
    - The rule starts on 2026-12-09. Earlier changes followed the older rule, and get no entries now.
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude deletes the task and commits the change with its changelog entry `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve any task in the task list, such as an unrelated feature, bug or question.
- On drift, Claude treats the request as a new task, under the new-task rules above.
- Rabbit hole: the user keeps refining, researching or debating part of a task after a pragmatic solution is already available.
  - Example: yak shaving on docs and instructions.
- On a rabbit hole, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Delegate: make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
  - Design: `docs/icebox-task-references/rabbit-hole-hook.md`.
  - The agent that builds it also tries to break it. Replay the 2026-12-08 transcript, where the hook must fire during the reply-rewrite loop. Replay a long code task without commits, and count the false alarms.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-09 Socket drops sends silently: after a disconnect the comments stay, and Send becomes Copy. An unknown message type shows in the red error banner.
  - Page tests and their findings: `docs/icebox-task-references/automated-page-tests.md`. Their open item is in the icebox.
- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
- 2026-12-08 Rules not in effect: every rule not in effect was implemented, put into effect, sent to the icebox as a task, or deleted.
- 2026-12-08 Link rules: the reply prompt asks for short link anchors, links for every file and task, one range for back-to-back lines, no link text repeating its quote, and numbered lists.
