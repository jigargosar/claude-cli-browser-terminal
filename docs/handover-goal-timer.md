# Handover: goal + timer

Written by Claude. Only the first section comes from the user. Ask the user before building anything here.

## What the user said

- Show only the current task, its budget and the time left, "so I can mentally be ready".
- Show the number of subtasks, tiny.
- Keep the time next to the topmost task.
- The new bar is better, but it isn't what they wanted, and it feels dead.
- They wanted to see the previous version. It is in [the old banner and the new bar](reference/goal-timer-old-banner.md).
- Say what you plan before you commit.

## What Claude did

The user has neither approved nor rejected these. They are still looking at the result.

- Built a bar on the page in place of the old emoji banner in each reply.
- Chose the timer format in `docs/todo.md`, the colors, how pause works, and hiding the bar when no task is timed.
- Softened the time-up order. The old one stopped all work until the user chose.
- Set the 35 minute budget from its own estimate.
- Tested once with a temporary stand-in server and screenshots. This is not a rule or a required way to test.

## Doubts, to ask the user

- Should the old banner come back, the bar improve, or both?
- Why does the bar feel dead? No reason was given. Claude's guess is that the text changes only once a minute.
- Should the emoji come back? The user mentioned them but never asked for them directly.
- Should queued tasks stay hidden? The old banner showed them. Claude assumes hidden, from "only the current task".
- What does "paused" mean: stopping the clock, or a list of parked tasks? Claude built only the first.
- What should show when no task is timed?

## Ideas, not approved

- Emoji for each state, a clock that ticks every second, a line that drains, and one pulse when the state changes.

## Files and commands

- `.claude/hooks/current-task.mjs`: reads the first todo item, and prints the task for the page and for Claude.
- `.claude/settings.json`: when that hook runs.
- `web/current-task.js`: draws the bar.
- `web/task-clock.js`: works out the time left, for the hook and the bar.
- `pnpm watch`: rebuilds the page on each change. It must run before `pnpm ccw`.
- `pnpm ccw`: starts a session.
