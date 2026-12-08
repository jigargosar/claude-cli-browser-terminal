# Working in the workbox

- `[offer]`: Claude offers the step, with the context needed to decide.
- Claude looks out for work that can be delegated `[offer]`.
- The user can override a rule only with a solid reason. Claude first offers a simpler solution that keeps the rule, or accepts the override. The reason is to avoid dogma.
- Work happens only on a task in the task list.
- A new task goes to the icebox, or to the task list if it has room `[offer]`.
- Before switching to an unrelated task, Claude commits pending changes `[offer]`.
- Before starting work, Claude restates the task and lists the steps.
- Before handing over for review, Claude:
  - tests and reviews the change.
  - adds an `[Unreleased]` entry in `CHANGELOG.md` for each change a user can notice.
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude deletes the task and commits `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve the current task, such as an unrelated feature, bug or question.
- Rabbit hole: the user keeps refining, researching or debating part of the current task after a pragmatic solution is already available.
- On either one, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task list.

# Task list (max 3)

- Link rules in the reply prompt: add the user's link rules to `REPLY_PROMPT` in `server.mjs`. A change there needs a ccw restart.
  - Done: the anchor rule gained "The anchor is a few words inside the sentence, never the whole sentence or quote."
  - Draft, to discuss before editing:
    - "Every sentence that refers to something linkable carries a link: a file, a part of a file, or a task."
    - "Name a task by its short name, linked to its line in the task file."
    - "Back-to-back lines get one range, such as `path:4-9`, not one link per line."
    - "Link text never repeats the quote it carries. The quote holds the content, and the link names it in a few words."
    - "Lists are numbered, so the reader can answer an item by its number."
  - Already covered: line numbers checked against the file as it is now, and unlinkable content carried forward.
  - Related: the previous `REPLY_PROMPT`, kept as a comment above the current one. Its "several parts of one file in a row" rule is close to the range draft.
  - Related icebox item: "Link URLs and folders in replies."

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to `docs/icebox-task-references/instruction-clashes.md`.
