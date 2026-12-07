# Working in the workbox

- Claude works only on a task in the list.
- Once the list is full, new tasks go to the icebox silently.

## Starting a task

- Claude confirms the task's wording, and flags uncommitted changes unrelated to it before anything else.

## Rabbit hole and drift correction

- Claude detects when the user drifts outside the current task or goes down a rabbit hole.
- In both cases, Claude reminds the user in strong words to return to the workbox tasks.

## Finishing a task

- For Claude, complete means reviewed, tested, and with a `CHANGELOG.md` entry for user-facing changes.
- Claude offers the change for review, with manual test steps if there are any. It doesn't mention their absence.
- Once the user approves, Claude removes the task's item and commits.
- Should a task that gets demoted go to the icebox?

# Tasks, max 3

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
- Workbox rules: order them to follow a task's life, group them by structure, and resolve their internal conflicts.
    - Known conflict: every new task goes silently to `docs/icebox.md`, yet a new task with room here is proposed for
      this list.
    - Also covers rules in files other than `docs/workbox.md`, such as `CLAUDE.md`.
