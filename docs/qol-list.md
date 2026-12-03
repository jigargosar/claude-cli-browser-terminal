# Quality-of-life list

Every quality-of-life annoyance from the Task List, the Inbox and Someday/Maybe, in one order.
The order is Claude's: data loss and bugs first, then daily friction, then larger features.
Workflow and meta items are left out.

1. Comments get lost on Send or on a new turn. [#004](tasks/004-comment-send-safety.md). An agent is on it.
2. The reply pane lags well behind the terminal. Inbox bug. An agent is investigating.
3. Nothing in the page says which project or session a window belongs to, so input lands in the wrong one. Inbox, "Dynamic info about the running session".
4. With the keyboard, a comment on a commented range is added as a new one instead of editing it. Inbox bug.
5. Double-clicking a link does a word selection, and the popup pills misbehave. Inbox bug.
6. After a reply arrives, getting to its start takes scrolling. Inbox, "when a response comes, I have to scroll to its start".
7. Focus stays put after sending, and the divider ignores the keyboard. [#028](tasks/028-pane-traversal.md). An agent is on it.
8. Older pages take no comments. [#011](tasks/011-older-pages-comments.md). Covered by the #004 agent.
9. Some text, such as the previous message at the top, can't be picked by click or F. Inbox, "Some text on the page can't be selected like the rest".
10. The comment box must stay inside the viewport. [#008](tasks/008-comment-window-size.md). An agent is building the browser test.
11. Closing expanded details is cumbersome. [#016](tasks/016-close-expanded-details.md).
12. The top of the pane is cluttered. [#009](tasks/009-pane-top-clutter.md).
13. Markdown code blocks look poor. [#024](tasks/024-response-formatting.md).
14. Links in replies are long, sit apart from the prose, and all look alike. Inbox, "Links in replies are hard to read".
15. The terminal shows file write diffs, which forces resizing. Inbox, "xterm displays the file write diff".
16. Replies break the context and link rules. [#015](tasks/015-reference-context.md) and [#029](tasks/029-reply-rules-ignored.md).
17. Asking for a re-reply means retyping the broken rule. Inbox, "When a reply breaks a rule".
18. The page doesn't show its version, changelog or shortcuts. Inbox, "Static app info".
19. Editing the line seen in the peek is cumbersome, and there are no vim keys. [#021](tasks/021-edit-in-peek.md) and [#022](tasks/022-vim-bindings.md).
20. Nothing lists the files a reply modified. [#013](tasks/013-modified-files-list.md).
21. The reading pane hides what happens between replies. [#001](tasks/001-response-info.md).
22. The peek can't scroll, follow links or go back by keyboard. Someday/Maybe, "Peek navigation".
23. Leftovers from file refs, such as link colors per state and peek transitions. Inbox, "From #002 file refs".
24. Rewinding gives no sign of where it will stop. Inbox, "rewinding has been a nightmare".
25. A refused message vanishes without a banner to resend it. Inbox, "Banner in the page when Claude refuses a message".
