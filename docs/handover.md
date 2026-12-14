5. The user called the goal instructions bad. The task and budget menus replaced them.


## 1. Goals must end

- Problem: a goal keeps running forever. The 
- Done: at the start, Claude asks for the task with a menu, then for the budget. After a finished task, it asks for the next one the same way.
- Done: the hook's text was tested with and without a timer. The menus were not tried in a new session.
- Left, the design the user agreed to:
  - Every goal gets a "done when" line at the start, so there is a clear finish.
  - When time is up, Claude opens a menu with extend, park or finish, before any other work.
  - At twice the budget with no choice made, the hook treats the goal as parked and the timer stops.
- Where: `.claude/hooks/current-task.mjs` writes the advice. `web/task-clock.js` decides when time is over. `web/current-task.js` shows the bar from the hook's output.
