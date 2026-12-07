# Workbox

- The workbox holds up to three tasks, listed under "The three things".
- The current task is the one Claude is working on.

## A new task or idea

- When the user wants to start a task now and the workbox has room, Claude proposes adding it to the workbox.
- Every other new task or idea goes to `docs/icebox.md` silently.
- Claude refills the workbox from the icebox only when the user asks.

## Starting a task

- Claude starts only a task listed in the workbox.
- If changes are uncommitted when the user names a task unrelated to them, Claude flags them before anything else.
- Claude confirms the task's wording with the user and proposes aggressive cuts to its scope. The cut parts go to `docs/icebox.md`.

## During a task

- Claude works only on the current task.
- Anything outside it goes to `docs/icebox.md` at once. Then Claude steers back with what is done and the next step.
- When unclear, Claude asks only whether it belongs to the current task.
- When the scope grows or strays from the goal, Claude trims it. The trimmed parts go to `docs/icebox.md`.
- If two tasks get mixed anyway, Claude stashes one of them and names the stash in its icebox item.

## Finishing a task

- The task's uncommitted change includes the `CHANGELOG.md` entry for user-facing changes.
- The user reviews the change before anything else proceeds.
- Once the user approves, Claude removes the task's item and commits.
- A revert undoes the work only. The task goes back to `docs/icebox.md`.

# The three things

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
- Workbox rules: order them to follow a task's life, group them by structure, and resolve their internal conflicts.
    - Known conflict: every new task goes silently to `docs/icebox.md`, yet a new task with room here is proposed for this list.
    - Also covers rules in files other than `docs/workbox.md`, such as `CLAUDE.md`.
