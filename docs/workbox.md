# Working in the workbox

- `[offer]`: Claude offers the step, with the context needed to decide.
- Claude looks out for work that can be delegated `[offer]`.
- Any other work happens only on the task in the task slot. Such a new task goes to the icebox, or to the task slot if it is empty `[offer]`.
- Before starting any new work, Claude announces what is uncommitted and will be committed, then commits it without waiting. Git can revert it.
- Before starting work, Claude restates the task and lists the steps.
- Before handing over for review, Claude:
  - tests and reviews the change.
  - writes the changelog entries the change needs, per [Changelog](../CLAUDE.md#changelog).
  - lists manual test steps, only for what it can't test itself.
- When the task passes the user's review, Claude moves it to Done, empties the task slot, and commits the change with its changelog entries `[offer]`.
- An incomplete task is never deleted. It moves to the icebox, so it is never lost.

## Rabbit hole and drift correction

- Drift: the user asks for work that doesn't serve the task in the task slot, such as an unrelated feature, bug or question.
- On drift, Claude treats the request as a new task, under the new-task rules above.
- Rabbit hole: the user keeps refining, researching or debating part of a task after a pragmatic solution is already available.
  - Example: yak shaving on docs and instructions.
- On a rabbit hole, Claude stops before any other work. Claude reminds the user, in strong words and in CAPS, to return to the task in the task slot.

## Task timer

- The task slot is a queue. Its first item is always the active task, worded by the user, with a budget set by the user.
- Quick fixes, meta work and other work the user wants are queued behind it, in order. Sometimes the user sets the order.
- Each step: Claude does it, the user reviews it, then Claude commits it, marks it done and shows the next queued item, ready for go.
- With no active task, Claude nags the user to pick one.
- Claude reports a workflow violation only when it is dangerous.
- The active task's nested lines hold `start: YYYY-MM-DD HH:MM` and `budget: <minutes>m`.
- A hook adds the current task banner to every prompt. It starts with `Current task:`.
- Current task format, fixed: line 1 is the emoji and the time, left, over or idle. Line 2 is the task in bold. The queued tasks follow, one per line, in small text. Only the emoji changes.

  ```
  🟢 12m left
  Fix comment loss
  Make the current session stand out

  🟡 2m left · wrap up
  Fix comment loss

  🔴 5m over
  Fix comment loss

  ⚪ 3m idle
  Workflow violation: Active task REQUIRED.
  ```
- Claude opens every reply with the current task, as given. Claude never computes one of its own.
- When Claude starts a task, it shows the new current task before any other work.
- On WRAP UP, Claude finishes the current step and starts no new one.
- On TIME IS UP, Claude stops all work. The reply is a short evaluation and a few short hint options, with a recommendation. No essay.
  - The evaluation: done and pending, in one line each.
  - The hint options, such as park or continue, are iterated with the user.
  - To continue, the user says why and sets a new time. Claude reminds that stopping loses nothing, since the progress made stays.
  - Until the user chooses, Claude answers only that question.
- Everything else is a task. No special tasks.
- When a task ends, Claude recommends a next task. The user picks.
- When Claude empties the task slot, it writes `idle since: YYYY-MM-DD HH:MM` in the task slot. The current task banner then counts idle time.
- Parking a task, or picking one up, moves its whole entry with every nested line, so nothing is lost.
- Every question Claude asks the user carries a recommendation.

## Workflow

- Update: every workflow change the user makes is recorded in this file at once, with nothing dropped.
- When the top of this file grows too big, Claude splits it, by judgement.

# Task slot

- One single reply rule, taken from live examples, as one line in an output style file.
  - start: 2026-12-11 20:48
  - budget: 20m
- Output style trial: make the basic reply rules stick.
  - start: 2026-12-11 19:46
  - budget: 20m
  - Problem first: the rules in the system prompt at session start don't take effect. Try A, B, C. A is an output style. B and C aren't chosen yet.
  - Basic rules to start with: numbering, headings, one sentence per line, no paragraphs, inline links.
  - Continuous: every reply-format problem goes here, and the output style grows from it.
  - The user's 15 session rules: `docs/icebox-task-references/session-rules-2026-12-11.md`.
  - Rules Claude collected from five sources, not yet chosen by the user: `docs/icebox-task-references/reply-rules.md`.
  - Merged from the queue: Recover the reply format: no paragraphs, short sentences, numbered bullets.
  - Brought in from the icebox: An output style that makes Claude's replies understood the first time.
    - Why: unclear replies make the user repeat the same correction again and again. That delays everything, and it is the most severe problem.
  - The user never wants "Lead with the result". The active Concise output style says it, so the two clash.
  - Any rule list must be approved by the user before it is written anywhere.
  - Reply problems the user named on 2026-12-11:
    - Claude's replies mix facts, opinions, inferences and corrections in one neutral tone, so the user can't tell them apart.
    - Linking doesn't work well.
    - Sentences: at most two clauses that support each other, and a sentence of limited length.
    - Numbering is inconsistent: sometimes numbered, sometimes not.
    - The current task is sometimes missing from a reply.
    - Replies are too long and explanatory. The user could read one sentence per item.
    - Claude spoke on the user's behalf and guessed what the user wanted. The user asked never to do that.
    - Claude called a file "your session rules" although Claude wrote it and the user never reviewed it.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-11 Freeze concept removed, and `docs/handoff.md` deleted after its unique items moved to the workbox and the icebox. Commit `4df0595`.
- 2026-12-11 Header renamed to current task, and to current task banner where that isn't clear.
- 2026-12-11 Banner renamed to the current task header, in the rules, the icebox and the hook.
- 2026-12-11 Banner shows the queued tasks under the active one, one per line, in small text.
- 2026-12-11 Task queue: the first item is always active, quick fixes and meta work queue behind it, and each step is reviewed, committed and closed before the next.
- 2026-12-11 Pane sizes by keyboard: P in the reply pane moves the divider back and forth through 20%, 50% and 80%. Both panes can shrink to 10% of the window.
- 2026-12-11 Fix auto mode push seriousness: the global `CLAUDE.md` says never push unless the user's message says push or cnp, and every push uses `--follow-tags`. Auto mode's classifier reads that file.
- 2026-12-11 Stop at time-up: Claude stops all work at time-up and gives short hints. The workflow can be frozen. Everything is a task.
- 2026-12-11 Finish banner: the time reads like "2hrs 10m left", and the bold task sits on its own line between two dividers.
- 2026-12-11 Banner grabs attention in the reply: one emoji, the time left with no space, the whole banner in capitals, as a heading. The capitals were dropped later.
- 2026-12-11 Task timer: the workbox holds one task, and a local hook opens every reply with a banner of the task and its time left.
  - The hook is `.claude/hooks/task-banner.local.mjs`, set in `.claude/settings.local.json`. Every `*.local.*` file is git-ignored.

- 2026-12-09 Socket drops sends silently: after a disconnect the comments stay, and Send becomes Copy. An unknown message type shows in the red error banner.
  - Page tests and their findings: `docs/icebox-task-references/automated-page-tests.md`. Their open item is in the icebox.
- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
- 2026-12-08 Workbox rules: the rules now follow a task's life, with confirmation steps marked `[offer]`. The remaining parts went to the icebox, and the clashes to the Rules not in effect task.
- 2026-12-08 Rules not in effect: every rule not in effect was implemented, put into effect, sent to the icebox as a task, or deleted.
- 2026-12-08 Link rules: the reply prompt asks for short link anchors, links for every file and task, one range for back-to-back lines, no link text repeating its quote, and numbered lists.
