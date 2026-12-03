# Quality-of-life list

Every quality-of-life annoyance from the Task List, the Inbox and Someday/Maybe, in one order.
The order is Claude's: data loss and bugs first, then daily friction, then larger features.
Workflow and meta items are left out.
Each item says what happens today and when it counts as done.
The "Done when" lines are Claude's drafts.

1. Comments get lost. [#004](tasks/004-comment-send-safety.md)
    - Today: a new turn or a dialog answer clears unsent comments.
    - Done when: comments survive a new turn and a dialog answer.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
2. The reply pane lags. Inbox bug.
    - Today: text shows in the terminal seconds before it shows in the reply pane.
    - Done when: the reply pane shows each line within about a second of the terminal.
    - Status: cause found in docs/reference/reply-pane-lag.md on the integration branch. Fixes proposed, not built.
3. Tabs of different projects look alike. Inbox, "Dynamic info about the running session".
    - Today: two ccw tabs look the same, so a prompt can go to the wrong project.
    - Done when: each tab shows its project name and its own color at the top, and in the tab title.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
4. F on a commented sentence adds a second comment. Inbox bug.
    - Today: a click on a commented sentence opens its comment, but F adds a new one.
    - Done when: F opens the existing comment, as a click does.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
5. Double-clicking a link misbehaves. Inbox bug.
    - Today: a double click on a link selects a word, and the pills open.
    - Done when: a double click opens the editor at the line, and no pills show.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
6. Finding the start of a new reply takes scrolling. Inbox.
    - Today: when a reply arrives, you scroll up to find where it starts.
    - Done when: one key or button jumps to the start of the latest reply.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
7. Focus after sending, and the divider by keyboard. [#028](tasks/028-pane-traversal.md)
    - Status: built and integrated on the integration branch, waiting on the user's checks.
8. Older pages take no comments. [#011](tasks/011-older-pages-comments.md)
    - Status: built and integrated on the integration branch, waiting on the user's checks.
9. Some text can't be picked. Inbox.
    - Today: your previous message at the top of the reply gets no F labels, and a click picks no sentence there. A point that starts with a link doesn't pick its line.
    - Done when: click and F work on that text as on the rest of the reply.
    - Status: built and integrated on the integration branch, waiting on the user's checks.
10. The comment box leaves the viewport. [#008](tasks/008-comment-window-size.md)
    - Status: its browser test passes on the integration branch. The box leaves the viewport only in windows about 300 px tall.
11. Closing expanded details is cumbersome. [#016](tasks/016-close-expanded-details.md)
    - Today: not written down. Needs the user's input.
12. The top of the pane is cluttered. [#009](tasks/009-pane-top-clutter.md)
    - Today: the turn navigation and the sticky header blend into the reply, and the header shows and hides unreliably.
    - Done when: needs the user's input on what stays.
13. Code blocks look poor. [#024](tasks/024-response-formatting.md)
    - Today: code blocks are hard to read, and in wrapped blocks the buttons cover the text.
    - Done when: needs the user's input on the look.
14. Links in replies are hard to read. Inbox.
    - Today: links show long paths, sit apart from the prose, and every kind looks the same.
    - Done when: links show short names, and file, web and outside-project links look different.
15. File write diffs fill the terminal. Inbox.
    - Today: you resize the terminal to read the diffs Claude Code prints.
    - Done when: needs the user's input.
16. Replies break the context and link rules. [#015](tasks/015-reference-context.md) and [#029](tasks/029-reply-rules-ignored.md)
    - Today: replies skip links and leave out context you can't see.
    - Done when: a fresh session's replies follow the rules without reminders.
17. Asking for a re-reply means retyping the rule. Inbox.
    - Today: you paste the broken rule again to get a re-reply.
    - Done when: a pill or key sends "re-reply with this rule applied".
18. The page doesn't show its version or shortcuts. Inbox, "Static app info".
    - Today: in another project you can't tell how old its ccw is or which keys it has.
    - Done when: the page shows its version, the Unreleased changelog and the shortcut list.
19. Editing what the peek shows is cumbersome. [#021](tasks/021-edit-in-peek.md) and [#022](tasks/022-vim-bindings.md)
    - Today: the peek is read-only, with no vim keys.
    - Done when: needs the user's input.
20. Nothing lists the files a reply changed. [#013](tasks/013-modified-files-list.md)
    - Today: you can't tell which files changed or how.
    - Done when: each reply ends with a list of changed files, each one a link.
21. The reading pane hides what happens between replies. [#001](tasks/001-response-info.md)
    - Today: confirmations, retries and thinking are hidden or hard to follow.
    - Done when: the open items in its task file are settled.
22. The peek has no keyboard navigation. Someday/Maybe.
    - Today: the peek can't scroll, follow links or go back by keyboard.
    - Done when: keys scroll it, follow its links and go back.
23. Leftovers from file refs. Inbox, "From #002 file refs".
    - Today: 16 small items wait in the Left over list of its task file.
24. Rewinding gives no sign of where it stops. Inbox.
    - Today: you can't tell where a rewind will land.
    - Done when: needs the user's input. It may be Claude Code's own behavior, outside ccw.
25. A refused message vanishes. Inbox.
    - Today: when Claude refuses a message, nothing in the page shows it.
    - Done when: a banner shows the message with a way to resend it.
