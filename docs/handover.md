# Handover, 2026-12-14

- Start here to resume. Each section says what is done, what is left, the next step, and what the user has to decide.
- The user asked for this file, as a one-time exception to the rule against handoffs in `CLAUDE.md`.
- Delete this file and `docs/handover-references/` once every section is closed.

## How to use this

- In the next session, say: walk me through the handover.
- Claude then takes one section at a time. It says what was done, shows the change, and asks for the one decision that section needs.
- Claude commits nothing until the user has reviewed it.

## What happened in this session

The session jumped between tasks, so this is the order.

1. The session opened with the HTML todo tool more than 5 hours over its budget.
2. The user asked to remove the DCDCDC line from the timer hook. It was removed.
3. The user had deleted the HTML tool, or thought so. It was still there, uncommitted. With the user's OK it was moved to the temp folder, and its script and three libraries were taken out of `package.json`.
4. 26 todo items were found deleted and uncommitted, from before this session. They were put back for review.
5. The user called the goal instructions bad. The task and budget menus replaced them.
6. `/doctor` ran and was stopped halfway.
7. The `claude-api` skill was turned on again, with a command the user ran. The prompt audit then ran and was saved.
8. The user reported three issues. They went into the todo list.
9. The user asked for this handover.

## Two commits to review

- Claude made both before the user had reviewed them. The user then said "Don't commit until I review", and later chose to leave them in place. Neither is pushed.
- Why the files were uncommitted until then, in Claude's words: "They are uncommitted because your rules say Claude commits after the review, and I was waiting for yours."
- Claude took this message from the user as the go-ahead: "If, according to you, these file are in the proper state, then you should commit them and leave a note."
- Commit 1, "Goal + timer hook: a menu for the task and the budget":
  - `.claude/hooks/current-task.mjs`: the menus were added, the DCDCDC line was removed, and the file was formatted.
  - `CLAUDE.md`, under "How we work", one line changed and one added:
    - Before: "With nothing named, Claude picks from `docs/todo.md` and says which."
    - After: "With nothing named, Claude asks with a menu of the first four tasks in `docs/todo.md`, then asks for the budget."
    - Added: "When a task is done and reviewed, Claude asks for the next one with the same menu."
- Commit 2, "Handover of everything pending": `docs/todo.md`, this file and the two reference files.
- Fixes from the review go in a new commit.
- Before any push: the prompt audit quotes the user's private global `CLAUDE.md`.

## Was anything removed from the todo list

- No item from the start of the session is missing. The HTML tool's line was reworded to say where the prototype is.
- One line came and went within the session: "Goal instructions: review and commit the new wording". Its work is in commit 1. "Goals must end" took its place, for the part that is left.
- Added: "Goals must end", the prompt audit, the `/doctor` checkup and the three new issues.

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
- It is a copy of the global settings without the `claude-api` line, so it may hold private values.
- Left: delete it, once the user says so.
