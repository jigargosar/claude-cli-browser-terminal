# Workbox

- Claude silently adds every new task or idea to `docs/icebox.md`.
- Refill the three things only when the user asks.
- Claude will never start working on the task unless it is part of the list below.
- If the user wants to start a new task and there is room for a new task below, then propose adding it here before working.
- Before starting any task, Claude confirms its wording with the user and proposes aggressive cuts to its scope. The cut parts go to `docs/icebox.md`.
- Mid-task, when the scope grows or strays from the goal, Claude trims it. The trimmed parts go to `docs/icebox.md`.
- Never work on anything outside the current task. Park it in `docs/icebox.md` at once, then steer back: what is done, and the next step. When unclear, ask only whether it belongs to the current task.
- If two tasks get mixed anyway, stash one of them and name the stash in its icebox item.
- When a task is done, its uncommitted change includes the `CHANGELOG.md` entry for user-facing changes. The user reviews it before anything else proceeds.
- Once the user approves, Claude removes the task's item and commits.
- A revert undoes the work only. The task goes back to `docs/icebox.md`.

# The three things

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
