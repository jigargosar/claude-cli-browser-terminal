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
- Delete rules: on a clash, delete rules instead of fixing them. Real work stays in focus, not rules.
  - The rules and documentation items, moved here from the icebox, word for word. The icebox keeps only real work.
    - Weed the icebox. Delete items that are implemented or duplicated, and don't merge similar ones.
        - Do any item that takes under 2 minutes right away. If it turns into back and forth, revert it. Then move on to the
          next quick item, or return this task to the icebox.
        - This task is never deleted. It always returns to the icebox.
    - Compress each icebox item to what can't be derived, and phrase it for clarity.
    - Make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
        - Design: `docs/icebox-task-references/rabbit-hole-hook.md`.
    - Add a pragmatism rule to `~/.claude/CLAUDE.md`. Draft: "Weigh every request and concern from all sides, including the
      opposite view. Choose the pragmatic option, which may be doing nothing."
    - Agent rules, the user's fundamental principles. Move them to a rules file later.
        - Give the agent enough context. Give it an identifiable end condition.
        - The agent reports back regularly. If it keeps retrying or looking for workarounds, it checks back. Claude checks on it regularly.
        - More of the user's agent rules exist only in the user's head. Add them here, and file them somewhere.
    - Get the user's jq rules, which so far exist only in the user's head, and file them somewhere.
    - Claude often ignores the rules in its instruction files. A nudge might help: ccw's reply prompt (`REPLY_PROMPT` in
      `server.mjs`), the ccw interface, or an output style. Review the reply prompt as part of it.
    - Review all rules, including those in `CLAUDE.md` files, so each states its purpose. Then Claude can judge the cases its
      steps don't cover, instead of hitting clashes.
    - Fix the clashes recorded in `docs/icebox-task-references/instruction-clashes.md`.
    - See if marking the current task in the task list makes any difference.
        - Context: the rabbit-hole rule didn't fire. See `docs/icebox-task-references/rabbit-hole-hook.md`.
  - Then judge the rules of this project. Keep the important reply rules, in `REPLY_PROMPT` or here. Delete the rest.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to `docs/icebox-task-references/instruction-clashes.md`.
