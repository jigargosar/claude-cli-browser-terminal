# Clashes in Claude's instruction files

- Copied word for word from the Workbox rules task in `docs/workbox.md`, on 2026-12-08.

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
