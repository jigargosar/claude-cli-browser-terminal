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

- Workbox rules: order them to follow a task's life, group them by structure, and resolve their internal conflicts.
  - ~~Known conflict: every new task goes silently to `docs/icebox.md`, yet a new task with room here is proposed for this list.~~
  - Also covers rules in files other than `docs/workbox.md`, such as `CLAUDE.md`.
  - Review the current ccw system inst, `REPLY_PROMPT` in `server.mjs`.
  - Claude often ignores the rules in its instruction files. A nudge might help, in the ccw interface, in an output style or in the starting prompt.
  - Get the user's rules for agents and for jq, which so far exist only in the user's head, and file them somewhere.
  - Review all rules, so each states its purpose. Then Claude can judge the cases its steps don't cover, instead of hitting clashes.
  - The tickler skill's guidance leaks into every reply. Claude puts blank lines between bullets, so lists render loose with too much vertical space.
    - Source: `GUIDANCE` in `~/projects/tickler-skill/tickler/hooks/register.js`, installed at `~/.claude/skills/tickler/hooks/register.js`. Its line reads "Outside code blocks, separate lines with a blank line, since markdown joins single lines."
    - The line is meant for the reminder header but doesn't say so. It loads in every session through the CLI's modules feature.
    - Options: scope the tickler line to the reminder, or add an exception in ccw's `REPLY_PROMPT`.
  - Clashes involving Claude's instruction files, kept with enough context to fix the files later. Each case is a rule against a rule, or Claude's behavior against a rule.
    - Release check against the no-git-history rule.
      - Project `CLAUDE.md`: "Before a release, check that every commit since the last release tag that a user can notice has an entry."
      - `~/.claude/CLAUDE.md`: "Never look at git history. It causes uncoverable bias. Ask for permission."
      - So Claude has to ask the user before every release check.
    - Parking a new item, or answering first. Claude saw a clash here.
      - Trigger: the user asked for four UX directions and ended with "Does it make any sense?"
      - `docs/workbox.md`: "Everything new goes to `docs/icebox.md`, with no questions."
      - `~/.claude/CLAUDE.md`: "When the user asks, answer first, and don't act on your reading of the question."
      - `~/.claude/CLAUDE.md`: "Point out inconsistencies and rule violations in a few words, with no fixes."
      - Claude answered the question and only flagged the workbox rule. It treated parking as a fix.
      - Claude was also unsure whether a request to see directions counts as a new item.
      - The user: each instruction is there for a different reason.
      - Claude's inference from that: the rules may not clash at all. Claude may have misread them.
    - ~~An unasked closing question against "Suggest nothing unless the user asks." in `~/.claude/CLAUDE.md`.~~
      - Trigger: Claude's first reply to the four-directions request ended with a question on how to proceed.
      - Claude also named "When the user asks, answer first, and don't act on your reading of the question." That link is weak.
      - Claude's inference of the source: a habit of ending a reply with a next step.
      - The user: this end-of-reply conditioning is strong and often beats explicit instructions.
      - The user: a closing question, if any, should have pointed to the workbox items to pick.
    - The rule check ran after the work. Asked to build "Promoted items" in one pass, Claude read code and parked the item, then reported a clash with `docs/workbox.md` that was visible from the start.
      - Fix, approved by the user, for `~/.claude/CLAUDE.md` under "THINGS TO ENSURE BEFORE RESPONDING". Not applied yet.
      - "Before the first tool call on a request, check it against the loaded rules. On a clash, report the clash first, with no reads or edits. Investigate only after the user answers."
    - Possible fix: one line in `~/.claude/CLAUDE.md` saying a later `CLAUDE.md` can strictly override earlier rules inside an `<override-instructions>` XML block.
      - It was first proposed for the parking case. It fits the release case too.

# Done, recent (an experiment: recent work stays in view)

- 2026-12-08 Data loss: pending comments are no longer lost when a message is sent from the terminal. The new turn joins the page below them.
  - Design and findings: `docs/icebox-task-references/comment-delivery.md`. The rest of that work is in the icebox.
