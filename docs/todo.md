# Todo

- Goals must end: a "done when" line, a menu when time is up, and automatic parking at twice the budget. Design and everything else pending: [handover](handover.md).
- Line numbers after reads and edits: after each read or edit, a hook tells Claude the line numbers it read or changed, so its links point at the right lines.
    - Fallback: when Claude can't find the line number, the instruction is to link to the section header instead.
- Reply navigation: when several replies are stitched together on one page, jump to the previous or next one.
- Vim bindings for the reply pane.
- P shortcut, which moves the pane divider: figure it out and make it ergonomic.
- Typing budget: show how much the user has typed on the current task, and nudge when it runs over.
- Conversation limit: cap how long a conversation goes on without work done.
- Rabbit holes and drift: add one tight rule that covers both.
- Direct reply: answer a reply directly on its page, without selecting a sentence and adding a comment first.
- Fix the header UX.
- Fix the response UX.
- Show thinking blocks through keyboard shortcuts.
- Double-click on a link in a reply: the link opens, but the pills show up too. Only the link should open.
    - Pills: after they are hidden, they can come back when the same line is selected again.
- Modes: remove plan mode, and give each mode its own shortcut.
