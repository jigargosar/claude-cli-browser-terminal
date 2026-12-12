# Handover: goal + timer

## Where it stands

- A bar over the reply shows the current task, its step, the time left and the budget.
- It works and is committed.
- The user finds it better than nothing, but says it feels dead.
- The next job is to make it feel alive.

## What the user wants

- See only the current task, its budget and the time left, to be mentally ready.
- See the number of subtasks, tiny.
- Keep the queued tasks out of view.
- Be able to pause.
- Have the emoji back, as the old banner had.
- See the plan before anything is committed.

## Next steps

1. Put the state emoji before the time: 🟢 running, 🟡 wrap up, 🔴 over, ⏸️ paused, ⚪ idle.
2. Tick every second, such as `22:41 left`. Today the text changes once a minute, which is the likely reason it feels dead.
3. Add a thin line under the bar that drains as the budget is spent.
4. Pulse the bar once when the state changes, such as from 🟢 to 🟡. No constant blinking.
5. Keep the bar when no task is timed, showing `⚪ 12m idle`. Leave out the old "Workflow violation" warning.
6. Test every state, show the user screenshots, and commit only after a yes.

## Open questions

- Should the bar have its own pause button? Today the user tells Claude to pause. A button needs the server to write `docs/todo.md`, so it also needs a ccw restart.
- Should the small list of next tasks come back? The user asked to hide it, so the plan leaves it out.

## How it works now

- The first item in `docs/todo.md` holds the timer at its end: `[step 2/2, start 2026-12-12 20:37, budget 35m]`.
- A paused task has no start, and holds the time spent: `[step 2/2, used 12m, budget 35m]`.
- [The hook](../.claude/hooks/current-task.mjs) reads that item and prints one `current-task:` line for the page, then advice for Claude.
- [The hook settings](../.claude/settings.json) run it at session start, on each prompt, and after Claude edits a file with Edit or Write.
- [The bar](../web/current-task.js) finds the latest `current-task:` line among the conversation's hook items and redraws every second.
- [The clock](../web/task-clock.js) works out the state and the time left, for both the hook and the page. It uses `pretty-ms`.
- The styles are under "Goal + timer" in [the page styles](../web/base.css).
- An edit to `docs/todo.md` by hand, or from a shell command, shows only after the next prompt.

## The old banner

- It was a hook, `.claude/hooks/current-task-banner.mjs`, deleted in the cleanup that removed the process files.
- It read the task from `docs/workbox.md`, deleted in the same cleanup.
- It told Claude to open every reply with the banner, so the time froze when the reply was written.
- The code can be read with `git show 5ee7a67:.claude/hooks/current-task-banner.mjs`.
- Its output in each state, and how the new bar differs: [the old banner and the new bar](reference/goal-timer-old-banner.md).

## Testing

- Don't start the real server for a test. It starts a second Claude session when a tab opens.
- Serve `dist/` from a small script with a WebSocket that sends `settings`, then `items`, then one `item` holding the hook output.
- Give every test item an `at` time. Without it the turn view throws.
- For screenshots, use headless Edge and hold the page load open for about 3 seconds. Otherwise it captures the page before the data arrives.
- States to cover: running, wrap up, over, paused, idle, and a task name too long for the bar.

## After this

- The next two items in `docs/todo.md` are reply length and the P shortcut.
- Delete this file when goal + timer is finished.
