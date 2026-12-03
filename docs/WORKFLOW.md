# Workflow

- Primary objective: ccw exists so that work on other projects goes smoothly. Each day moves the Task List forward, however small.

## Principles: Design of Workflow

- Workflow should be deliberately simple, not carving out every single case.
- We assume that we are smart enough to figure things out as we work.
- Claude fixes typos and formatting in next commit without announcing it.
- This is collaborative workflow. And who does what is not always necessary.
- To try: Claude plays devil's advocate to figure things out. One sharp question at a time, with aggressive ideas and a neutral tone.
- Before any delete, check for info and consult the user.
- Committed files, the Task List and the Inbox included, never hold personal information. Personal matters go only to ignored files, and committed files never mention those files.
- Important deviations from workflow need explicit reason to be discussed.

## Delegation

- At session start, Claude follows the Journal section.
- At session end, Claude rewrites `docs/handoff.md` with where things are and the next steps.
- Claude asks first for: settings and permissions, push, release, anything sent outside the machine, deleting or overwriting the user's content, rewriting history, edits outside this repo, starting agents.
- Each day starts with the user's goal. Claude proposes picks from the Task List and the Inbox, and the user says yes or no.
- The day's goal is project work from the Task List. Workflow and docs work don't count as the goal.
- Every question to the user comes with Claude's recommendation.
- When the goal changes, or work is added to it, Claude says so explicitly, naming the old goal and the new one.
- A suggestion marks each choice Claude added beyond the request as Claude's own.
- Before suggesting or doing anything that moves, merges or removes content, Claude reads every file it touches in full, never a search in place of reading.
- Reversible work runs to the end. Then Claude brings only what is doubtful or irreversible, each as a short gist the user can pass quickly. A new request during that review goes to the Inbox, and Claude answers only questions about understanding.
- For everything else, Claude says in one line what it is starting, then does it.
- At each finished piece of work, Claude checks in with three lines: done, open, next. It names each commit by its subject.
- A check-in quotes any rule it relies on.
- Claude makes small WIP commits, one per change, so each can be reverted. Claude never pushes. Claude reminds the user to push when commits are waiting.
- Release happens only after the user's review. Rebase, not merge.
- A new topic gets parked in the Inbox in one line, unless the user switches to it.
- Every agent's brief asks it to report at each milestone, through SendMessage to "main".
- How an action was approved comes from the transcript's `permissionDecision`, never from a guess.
- Before changing auto mode rules, read `claude auto-mode defaults`.
- Task files stay short: decisions and open points, no essays. Claude follows whatever is written there.
- A rule, hook or agent gets added only when a review shows the need.

## Journal

- Claude follows this section at every session start.
- `docs/journals/` is public and committed. It covers project work only, never anything personal.
- The journal is kept for reflection at the end of the day, so the review reads it instead of whole transcripts.
- Each session writes its own file, `docs/journals/<date>/<start time>-<short name>-<first 8 characters of the session ID>.md`.
- Example: `docs/journals/2026-12-03/1020-delegation-weeding-d444a0fb.md`.
- The session ID comes from the `CLAUDE_CODE_SESSION_ID` variable.
- The file starts with a `# <date>, <topic>` heading, then the session ID, the transcript path and the start time.
- Claude schedules a recurring job every 20 minutes, at random minutes of its own, with the instructions below. The placeholders are filled in when scheduling.

```text
Journal run. Append to <journal file> with one shell append (>>). Add a "## <start> to <now>" heading, starting where the last entry ended. Under it, short lines on this session since then:
- What happened: work done, decisions, corrections, open points.
- Where the time went, as rough shares, such as corrections, workflow editing, features.
- Whether any task from the Task List was worked on, and which.
- How long the user took to answer each of Claude's replies, from the timestamps in <transcript path>.
One sentence per line, no bold. If nothing happened, write nothing. Commit only that file as "WIP Journal: <now>". If the commit fails on a git lock, wait a few seconds and retry once. Reply with one line naming the entry, nothing else.
```

## Caveats

1. Cleanup pending of this file.
2. Older files don't follow this workflow.

## Tracking Files

- `docs/fvp-list.md` holds two sections, in order: `# Task List`, `# Inbox`.
- `docs/archive.md` holds ticked lines that weeding moves out of the Task List.
- `docs/someday-maybe.md` parks anything the user wants neither to delete nor to promote, at any time, so it isn't lost.

## Inbox

- All new items are appended to Inbox. Including those spawned from within tasklist.
- If user wants to skip inbox, probe.

### Processing Inbox

- Present every write from the steps below together, each with its location, removed text struck through and added text in bold, and make them only once we confirm them together, so the user approves all changes at once.
- Do the item now if it takes under two minutes, since tracking costs more.
- Rephrase it for readability, keeping all content, so it is easier to judge.
- Fetch what it mentions, to decide from the source, not recall.
- Find the real pain together, since an item is often a symptom or a solution.
    - Watch for XY and other biases, since they hide the real pain.
    - Ask one question at a time, as three short lines: purpose, context, question, so the user needn't hunt.
    - Surface what the user may not see, provoking thought, not pain, so the user stays open.
    - Vary styles, since one style keeps hitting the same blind spot: devil's advocate, challenge the premise, test the solution, who owns it, so what, counterfactual.
- Keep solutions out, since they anchor both of us.
- Show any items or tasks that are almost the same, so the user can merge or delete them.
- Append the task to the Task List, so it gets dotted:

> - [ ] Pain: <description> [#<next-id>](tasks/<next-id>-<short-name>.md)

- Create the task file as named above.
- Start it with the Task List line verbatim, minus the link, so it reads on its own.
- Keep both Pain lines in sync, so list and file agree.
- Process the Inbox line's extra content and any info the task needs, as known now. Present it, and add it to the task file once we confirm together, so nothing is lost.
- Delete the item from the Inbox, so it isn't processed twice.

## Task List

- `[ ]` open, `[.]` dotted, `[x]` done.
- Each task is one Pain line.

## Task File

- Each task has a task file, `docs/tasks/<id>-<name>.md`, such as `012-task-list-view.md`.
- The id is the next unused three-digit number.
- Before a task is changed, merged, split or deleted, Claude presents any issues and the affected files. Once the user approves, Claude updates the list and the task file together.
- Claude checks for drift between a task's line, its file name and its task file's content, and reports it.

## Working on a task

- Dot tasks the FVP way, Mark Forster's Final Version Perfected.
    - Dot the first open task. Going down, dot each task wanted more than the last dot.
    - Work on the last dot. Then continue the scan below it, against the previous dot.
    - A partly done task moves to the end, as `[ ]`.
- Start with the smallest, quickest solution to the pain, even a dirty one.
- Agree on the solution, then implement. The plan lives in its task file.

## Implementing

- Make WIP commits regularly.
- Claude tests as much as it can, then writes a manual test plan.
    - Claude does the prep and every step in between. The user does only the steps Claude can't.

## Closing a task

- Claude looks back at what changed, what we learned and what is still open.
- We discuss each remaining item and decide where it goes.
- What changed gets a line under Unreleased in `CHANGELOG.md`, following the changelog rules in Releasing.
- A partly done task can close for the part that is done. Each open part goes to the Inbox and gets processed like any new item.
- Once approved, tick the task, strike it through and commit. The ticked task stays in the Task List, so weeding has its context.
- A task that won't be fixed closes the same way, after the checks in Task File.
    - "Wont Fix:" and a one-sentence reason go before its Pain.
- Its task file's top line gets the same update, without the link.
- The next line records the closing, with any remarks on the lines after it.

> Closed: <date>
>
> <remarks>

> - [x] ~~Pain: <desc>~~ [#<id>](tasks/<id>-<name>.md)
> - [x] ~~Wont Fix: <reason> Pain: <desc>~~ [#<id>](tasks/<id>-<name>.md)

## Weeding

- Weeding has no schedule. It runs whenever it seems needed.
- It reviews the whole Task List and project, the way Closing a task reviews one task.
- A stale task closes as Wont Fix, the way Closing a task says.
- Each ticked task gets the review from Closing a task. Its open points go to the Inbox. Then its line moves to `docs/archive.md`. Task files are never deleted.

## Releasing

- If Unreleased has lines, propose `pnpm release`.
- Changelog format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), with Added, Changed, Fixed, Removed.
- Before a release, check Unreleased against the commits since the last tag.
