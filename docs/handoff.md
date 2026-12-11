# Handoff, 2026-12-11 evening

This is what it is: Claude generated this handoff, and it may be completely biased. Read it, throw out whatever would cause more documentation games, then delete this file.

## The user's words, close to verbatim

- "I like to play the documentation game, and for weeks nothing realistic has come out of it."
- "There have been countless hours that I have been playing documentation games."
- So stop playing the documentation game.
- The only thing that is not a game is the stream of consciousness.

## First task, already first in the task slot of docs/workbox.md

- One single reply rule, most likely taken from live examples, written as one line in an output style file.
- Keep collecting real issues seen during sessions, each with its time and context. Real issues are more reliable than rules written ahead.
- Candidate for a later instruction: Claude writes down every conflict or stop, with context, to debug rules that don't take effect. The icebox has this as an idea under the conflict entry.
- The rules the user writes will come from what the user says, and from the 11 or so points written earlier.
- The task is frozen, so the clock doesn't run during the break. Unfreezing removes the frozen line and moves the start later by the frozen time.
- The previous active task, "Output style trial: make the basic reply rules stick", is queued behind it, with all its nested lines.

## Output style state

- An output style file, `.claude/output-styles/reply-rules.md`, was written without approval, then deleted by the user.
- The `outputStyle` line Claude added to `.claude/settings.local.json` was removed.
- The user said "remove the output style altogether". Unclear: whether that means the Concise output style setting, or the output-style approach. Concise was left untouched, since changing it needs the user's say and breaks the prompt cache.
- The user's verdict on the 7 rules in that file: bad. "Lead with the result" is something the user never wants. Any rule list must be approved by the user before it is written anywhere.

## Reply problems the user named today

- Claude's replies mix facts, opinions, inferences and corrections in one neutral tone, so the user can't tell them apart.
- Linking doesn't work well.
- Sentences: at most two clauses that support each other, and a sentence of limited length.
- Numbering is inconsistent: sometimes numbered, sometimes not.
- The current task is sometimes missing from a reply.
- Replies are too long and explanatory. The user could read one sentence per item.
- Claude spoke on the user's behalf and guessed what the user wanted. The user asked never to do that.
- Claude called a file "your session rules" although Claude wrote it and the user never reviewed it.
- The file descriptions Claude gave at 20:17 came from reading the session rules and collected reply rules files, and from icebox entries. The other four rule files were not read.

## Rule-related files, not reviewed by the user

- `docs/icebox-task-references/session-rules-2026-12-11.md`: 15 reply rules, written by Claude.
- `docs/icebox-task-references/reply-rules.md`: rules Claude copied from five sources.
- `docs/icebox-task-references/communication-gap.md`: turns where replies failed the user.
- `docs/icebox-task-references/instruction-review.md`: findings on which instructions take effect.
- `docs/icebox-task-references/rabbit-hole-hook.md`: a hook design to catch rabbit holes.
- `docs/icebox-task-references/conflict.md`: the largest, left for the user to read.
- An idea: move these into one rules folder, apart from non-rule files.
- Another option the user gave: record the current commit in the task, leave the old rule files alone, and log only new issues from now on.

## Workflow ideas from today, not recorded elsewhere

- For long tasks: the user says commit, Claude commits and makes the next set of changes at once, and the user only reviews. The user said not to record this as a rule.
- Small tasks: Claude says what it thinks and what it will do, and the user says yes or no. If a small task takes more than one to three turns, Claude drops it unless Claude judges it important.
- Rules shouldn't say "unless the user says so", since the user can always override. Where two rules clash, say which one overrides the other. Example clash: the tickler reminder and the task timer header both want to open the reply.
- Commit before new work: announce what will be committed, then commit without waiting. Git can revert a commit, but it can't refund tokens spent, so anything that changes the system prompt, such as an output style, needs approval first.
- Parallel work: the user prefers separate sessions over worktrees, and worktrees over agents. Two or three sessions that talk to each other, do different things, and get merged.
- Mark Forster's FVP, in a lightweight form, for picking the next task later. Already in the icebox.

## Other

- Organize personal files.
