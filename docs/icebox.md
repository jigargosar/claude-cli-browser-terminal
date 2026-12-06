# Icebox

- Bug: sending comments to xterm misfires when a dialog is open. Research, add logs. We show waiting for but only for input dialog, not for other dialogs. Term parsing perhaps is the only sure way.
- Claude doesn't follow rules, a nudge might help. Explicitly in interface. Output style. Improving starting prompt.
- Code blocks look poor. In wrapped blocks the buttons cover the text.
- Keyboard navigation across replies.
- A glanceable project, session and worktree in the page. The project name is already glanceable in the CLI status line.
- QNB smoke: a first try, a plain fade and not yet a puff of smoke, is parked on branch `qnb-smoke`.
- Four different directions for the whole ccw UX, not only the reply pane. The current UI is good enough but less than ideal.
    - Claude anchors on what it has seen or read. Write the four from the pain in `CLAUDE.md` before opening code or mockups.
- Figure out what defines a turn, and reconsider the reply pane's output boundaries.
    - The user presumes a reply currently breaks when the user's message arrives in the transcript log.
- The file peek (`web/refs.js`) is very hard to read for markdown documents. Figure out what might help.
- Manual testing in two worktrees at once. The build-watch port 7689 is fixed, so only one `pnpm watch` runs.
    - A worktree's `pnpm ccw` passes the start check on another folder's watch, then serves its own unbuilt `dist/`.
    - Task: the worktree adds a port override or picks a new port, and the merge handles it.
- Loose lists, with blank lines between items, show long gaps in the reply pane. Each item gets a paragraph margin.
    - The terminal render and a terminal selection hide those blank lines, so the cause is invisible there.
- Labels on a sentence that overlaps comments made by mouse drags, one or several. Cut from the keyboard-hint bug.
- Get the user's rules for agents and for jq, which so far exist only in the user's head, and file them somewhere.
- Where Claude's instructions clash: see the last section.

## Where Claude's instructions clash: rule against rule, or trained habit against rule

- Release check against the no-git-history rule.
    - Project `CLAUDE.md`: before a release, check every commit since the last release tag.
    - Global `CLAUDE.md`: "Never look at git history." It asks for permission.
    - Result: every release needs the user's permission first.
- Parking a new item against answering first.
    - Trigger: the user asked for four UX directions and ended with "Does it make any sense?"
    - `docs/workbox.md`: "Everything new goes to `docs/icebox.md`, with no questions."
    - Global `CLAUDE.md`: "When the user asks, answer first, and don't act on your reading of the question."
    - Global `CLAUDE.md`: "Point out inconsistencies and rule violations in a few words, with no fixes."
    - Claude answered the question and only flagged the workbox rule. It treated parking as a fix.
    - Claude was also unsure whether a request to see directions counts as a new item.
    - The user: each instruction is there for a different reason.
    - Possible fix: one line in global `CLAUDE.md` saying a later `CLAUDE.md` can strictly override earlier rules inside an `<override-instructions>` XML block.
- An unasked closing question against two global rules.
    - The same reply ended with a question on how to proceed. No rule asked for it.
    - Global `CLAUDE.md`: "Suggest nothing unless the user asks."
    - Global `CLAUDE.md`: "When the user asks, answer first, and don't act on your reading of the question."
    - Claude's inference of the source: a trained habit of ending a reply with a next step.
    - The user: this end-of-reply conditioning is strong and often beats explicit instructions.
    - The user: a closing question, if any, should have pointed to the workbox items to pick.
