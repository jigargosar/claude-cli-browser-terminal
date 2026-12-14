# Handover, 2026-12-14

- Start here to resume. Each section says what is done, what is left, the next step, and what the user has to decide.
- The user asked for this file, as a one-time exception to the rule against handoffs in `CLAUDE.md`.
- Delete this file and `docs/handover-references/` once every section is closed.

## Reference files

- They were brought back from the Windows temp folder, because a disk cleanup there could delete them.
- [Prompt audit](handover-references/prompt-audit-2026-12-14.md): the baseline to compare the next audit with.
- [Checkup notes](handover-references/doctor-checkup-2026-12-14.md): what `/doctor` found before it was stopped.

## 1. Goals must end

- Problem: a goal keeps running forever. The HTML tool's timer ran more than 5 hours over its 75 minutes.
- Cause: when time is up, the hook repeats the same advice with every message, and nothing ends the goal.
- Done: at the start, Claude asks for the task with a menu, then for the budget. After a finished task, it asks for the next one the same way.
- Done: the hook's text was tested with and without a timer. The menus were not tried in a new session.
- Left, the design the user agreed to:
  - Every goal gets a "done when" line at the start, so there is a clear finish.
  - When time is up, Claude opens a menu with extend, park or finish, before any other work.
  - At twice the budget with no choice made, the hook treats the goal as parked and the timer stops.
- Where: `.claude/hooks/current-task.mjs` writes the advice. `web/task-clock.js` decides when time is over. `web/current-task.js` shows the bar from the hook's output.
- Next step: pick this task in the next session's menu and set its budget.

## 2. Prompt audit of the global `CLAUDE.md`

- Done: the audit. It has five proposed edits and four open questions. None is applied.
- Done: the `claude-api` skill is on again, so `/doctor prompt-audit` works.
- Left: choose the edits, apply them, then run `/doctor prompt-audit ~/.claude/CLAUDE.md` again and compare.
- The user decides which edits to take. Claude recommends the question rule first, since it makes Claude stop before doing work the user asked for.
- The file is outside this project, so Claude puts each edit on the clipboard and the user applies it.

## 3. `/doctor` checkup

- Done: the install, settings, usage, hooks and denials were checked. Nothing was changed.
- Left: measure what each add-on costs in context, then the full report.
- Next step: run `/doctor` again.
- The user decides which unused add-ons to turn off. The checkup notes list them.

## 4. HTML todo tool

- Done: a prototype, which the user had removed. It worked on a copy of the list and never wrote to `docs/todo.md`.
- Its files, data and package changes are in `C:/Windows/Temp/claude/C--Users-jigar-projects-claude-cli-browser-terminal/scratchpad/todo-tool/`. A disk cleanup could delete them.
- The user decides whether the tool is still wanted. If not, delete its todo line.

## 5. Three new issues

- Nothing is started. Each has a line in `docs/todo.md`.
- A double-click on a link in a reply opens it, but the pills show up too.
- Hidden pills can come back when the same line is selected again.
- The Tab key should turn on automatically, based on the state of the terminal. The user still has to say which states.

## 6. The 26 deleted todos

- Done: they are back in `docs/todo.md`, under "Deleted, to review".
- The prototype's saved list lacks the same 26, so they were probably deleted in the prototype. This is not confirmed.
- Left: the user reviews them, then keeps or deletes each one.
- "Rule cleanup, answer first, then stop" is the same issue as the question rule in the prompt audit.

## 7. Leftover copy of the user's settings

- `settings-trial.old.json` is still in the project's scratchpad, in the Windows temp folder. Claude made it to test the `claude-api` fix.
- It is a full copy of the global settings, so it may hold private values.
- Left: delete it, once the user says so.
