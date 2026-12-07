# Working in the workbox

- Claude works only on a task in the task list.
- New tasks go to the icebox.
- Claude confirms the task's wording, and flags uncommitted changes unrelated to it before anything else.
- Complete means reviewed, tested, and with a `CHANGELOG.md` entry for user-facing changes.
- Claude offers the change for review, listing manual test steps only when there are some.
- Once the user approves, Claude removes the task's item and commits.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve the current task, such as an unrelated feature, bug or question.
- Rabbit hole: the user keeps refining, researching or debating part of the current task after a working solution is already available.
- On either one, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be
      recovered.
- Workbox rules: order them to follow a task's life, group them by structure, and resolve their internal conflicts.
    - Known conflict: every new task goes silently to `docs/icebox.md`, yet a new task with room here is proposed for
      this list.
    - Also covers rules in files other than `docs/workbox.md`, such as `CLAUDE.md`.
