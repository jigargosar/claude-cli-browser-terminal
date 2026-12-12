# Working in the workbox

- `[offer]`: Claude offers the step, with the context needed to decide.
- Claude looks out for work that can be delegated `[offer]`.
- Any other work happens only on a task in the task list. Such a new task goes to the icebox, or to the task list if it has room `[offer]`.
- Before switching to an unrelated task, Claude commits pending changes `[offer]`.
- Before starting work, Claude restates the task and lists the steps.
- Before handing over for review, Claude:
  - tests and reviews the change.
  - writes the changelog entries the change needs, per [Changelog](../CLAUDE.md#changelog).
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude deletes the task and commits the change with its changelog entries `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve any task in the task list, such as an unrelated feature, bug or question.
- On drift, Claude treats the request as a new task, under the new-task rules above.
- Rabbit hole: the user keeps refining, researching or debating part of a task after a pragmatic solution is already available.
  - Example: yak shaving on docs and instructions.
- On a rabbit hole, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Settle the uncommitted changes.
  - start: 2026-12-12 05:36
  - budget: 10m
  - Show the user both groups before committing. Commit each on its own, so either can be reverted alone.
  - Group 1: edits that look like an undo of the 2026-12-11 work. Pane-size cycling, the session overlay, the task timer rules and four reference files.
  - Group 2: the resize fix in `web/base.css` with its changelog entry, and the 2026-12-12 workbox changes.
- Review the banner hook.
  - Recommended budget: 5m. It starts when this task reaches the top.
  - The hook is `.claude/hooks/current-task-banner.mjs`, committed. The user reviews the result and the name "current task banner".
- Add the workflow rules to the workbox.
  - First the user decides: bring back the 2026-12-11 rules, icebox tasks and reference files, or not. Reverting the commit "Docs: commit the removal of the 2026-12-11 work" brings them back.
  - Before any work, Claude puts the task on the stack. Claude works only on the top task.
  - Every question Claude asks the user carries a recommendation.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-09 Socket drops sends silently: after a disconnect the comments stay, and Send becomes Copy. An unknown message type shows in the red error banner.
  - Page tests and their findings: `docs/icebox-task-references/automated-page-tests.md`. Their open item is in the icebox.
- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
- 2026-12-08 Rules not in effect: every rule not in effect was implemented, put into effect, sent to the icebox as a task, or deleted.
- 2026-12-08 Link rules: the reply prompt asks for short link anchors, links for every file and task, one range for back-to-back lines, no link text repeating its quote, and numbered lists.
