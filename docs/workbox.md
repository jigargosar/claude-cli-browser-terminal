# Workbox

- Everything new goes to `docs/icebox.md`, with no questions.
- While working on a feature, narrow its scope. Parts cut from it go to `docs/icebox.md`.
- Refill the three things only when the user asks.
- A done item leaves `docs/workbox.md` in the commit that finishes it, once the user has confirmed it works.
- Mid-task, anything outside the current task is new. Park it in `docs/icebox.md` at once. Then steer back concretely: what is done, and the next step. When unclear, ask only whether it belongs to the current task.

# The three things

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
- QNB: We read and act in the wrong project, session or worktree without noticing. ccw must make it unmistakable which one we are in.
    - First hit while switching between a worktree tab and the main session's tab during manual testing.
    - Names and colors failed in the terminal. Every switch needs a big interruption, a deliberate break from the Laws of UX. One option: smoke in the reply pane naming them, fading fast.
    - Cleaning and designing reply header may help.
- Weed the icebox: delete if implemented or duplicate. No merging of similar. And if a task can be done under 2m do it now. once done return to icebox.
