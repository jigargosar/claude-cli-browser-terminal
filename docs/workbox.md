# Workbox

- Claude silently adds every new task or idea to `docs/icebox.md`.
- Refill the three things only when the user asks.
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
- QNB: We read and act in the wrong project, session or worktree without noticing. ccw must make it unmistakable which one we are in.
    - First hit while switching between a worktree tab and the main session's tab during manual testing.
    - Names and colors failed in the terminal. Every switch needs a big interruption, a deliberate break from the Laws of UX. One option: smoke in the reply pane naming them, fading fast.
    - Cleaning and designing reply header may help.
