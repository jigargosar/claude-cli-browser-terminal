# Clashes in Claude's instruction files

- Copied word for word from the Workbox rules task in `docs/workbox.md`, on 2026-12-08.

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
