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
  - Example: yak shaving on docs and instructions.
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
  - Related: the previous `REPLY_PROMPT`, now in the Rules not in effect task. Its "several parts of one file in a row" rule is close to the range draft.
  - Related icebox item: "Link URLs and folders in replies."
- Rules not in effect: every rule that isn't loaded lives only in this list, with no exceptions. A delete pass runs over it. On a clash, delete rules instead of fixing them.
  - Moved here word for word, from the icebox and from other files. The icebox keeps only real work.
    - Weed the icebox. Delete items that are implemented or duplicated, and don't merge similar ones.
        - Do any item that takes under 2 minutes right away. If it turns into back and forth, revert it. Then move on to the
          next quick item, or return this task to the icebox.
        - This task is never deleted. It always returns to the icebox.
    - Compress each icebox item to what can't be derived, and phrase it for clarity.
    - Make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
        - Design: further down in this list.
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
    - Fix the clashes recorded further down in this list.
    - See if marking the current task in the task list makes any difference.
        - Context: the rabbit-hole rule didn't fire. Its design is further down in this list.
    - From `docs/icebox-task-references/instruction-clashes.md`, word for word:
      - Clashes involving Claude's instruction files, kept with enough context to fix the files later. Each case is a rule against a rule, or Claude's behavior against a rule.
        - Release check against the no-git-history rule.
          - Project `CLAUDE.md`: "Before a release, check that every commit since the last release tag that a user can notice has an entry."
          - `~/.claude/CLAUDE.md`: "Never look at git history. It causes uncoverable bias. Ask for permission."
          - So Claude has to ask the user before every release check.
        - The rule check ran after the work. Asked to build "Promoted items" in one pass, Claude read code and parked the item, then reported a clash with `docs/workbox.md` that was visible from the start.
          - Fix, approved by the user, for `~/.claude/CLAUDE.md` under "THINGS TO ENSURE BEFORE RESPONDING". Not applied yet.
          - "Before the first tool call on a request, check it against the loaded rules. On a clash, report the clash first, with no reads or edits. Investigate only after the user answers."
          - Claude's revision, 2026-12-08: "On a clash visible from the request and the loaded rules, report it first, with no reads or edits." Reason: some clashes only show after reading a file. Open.
        - Possible fix: one line in `~/.claude/CLAUDE.md` saying a later `CLAUDE.md` can strictly override earlier rules inside an `<override-instructions>` XML block.
          - It was first proposed for a parking case, since closed. It fits the release case.
    - From `docs/icebox-task-references/rabbit-hole-hook.md`, the design behind the rabbit-hole items above, word for word:
      - Rabbit-hole hook:
      - Problem: the rabbit-hole rule in `docs/workbox.md` didn't fire on 2026-12-08.
          - Claude rewrote one reply about six times, on the user's corrections, while the workbox rules were already in a working state.
      - The reference point is the whole task list. Drift is work that serves no task in the list.
      - The trigger must be measurable. A rule that needs Claude to judge "the user is correcting Claude's reply" fails the same way, even when a hook injects it.
      - Design:
      - A UserPromptSubmit hook measures progress, instead of Claude judging corrections.
          - Progress means HEAD changed, which is a commit.
          - The hook stores HEAD and its timestamp each turn, with `git rev-parse HEAD`. This avoids reading git history.
          - The hook counts turns and minutes since HEAD last changed.
      - Time needs no cron. Every prompt already carries a timestamp from the user's UserPromptSubmit hook.
      - The 2026-12-08 session would have fired. Between two commits it had about 10 turns and roughly 55 minutes, spent rewriting one reply.
      - Assumption: commits mark progress. A long code task without commits gives false alarms.
      - Escalation:
      - The user wants a shout and an outcry, not a nudge, escalating gradually.
      - Level 1, at 5 turns or 15 minutes: Claude opens its reply with one CAPS line naming the stall.
      - Level 2, at 10 turns or 30 minutes: a big CAPS outcry block. Claude does no other work until the user answers it.
      - Level 3, at 15 turns: the hook blocks the prompt until the user types an override word.
          - Unverified: whether a UserPromptSubmit hook can block a prompt. Check the Claude Code hooks docs.
      - The thresholds are placeholders to tune.
      - Rejected:
      - An output style: static text, which fades the same way the rule did.
      - Counting the user's words: a long correction and a long task request look the same.
    - From `docs/icebox-task-references/comment-delivery.md`, its keeping rule:
      - How this file is kept: short, to save tokens. New entries go in dated sections, so a blind split by date stays possible. Raw data and results go in separate files, never mixed with conclusions or instructions.
    - From `server.mjs`, the previous `REPLY_PROMPT`, kept as a comment to compare against:
      ```text
      /* The previous REPLY_PROMPT, kept to compare against if the new one doesn't work:
      <critical-rule-you-must-always-follow>
      Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.

      In your responses:
      - every mention of a file is written as its path
        - about part of the file: `path:line` or `path:start-end`, the part the sentence is about
        - about the whole file, or when no part can be referenced, such as a deleted file or a folder: the bare path
        - Bad: "line 19 could go". Good: "`docs/a.md:19` could go".
      - every line number matches the file as it is now
      - a file mentioned again, even on the next line, is written as its path again
      - several parts of one file in a row: write the file's path once, then short link text, such as `[4-5](docs/a.md:4-5)`
      - content the reader can't see right now is carried forward inline: removed content, a previous reply, a numbered item, and the subject of every sentence. A carried quote goes with its link, never instead of it.

      In files you write:
      - never point to line numbers, since they drift when lines above them change
      </critical-rule-you-must-always-follow>
      */
      ```
  - Then judge the rules of this project. Keep the important reply rules, in `REPLY_PROMPT` or here. Delete the rest.
- Rules in effect: when this task starts, copy every rule in effect into one list here, word for word. The sources stay untouched until each rule's fate is decided.
  - Places to copy from, and look for more: `~/.claude/CLAUDE.md`, the project `CLAUDE.md`, this file's rules, `REPLY_PROMPT` in `server.mjs`, the Concise output style, the tickler's guidance in its `register.js`, the `:about` entries in `package.json`, rule-like code comments, skills, hooks and settings files.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
