# Manual checks backup, 2026-12-04

- This is a backup of the integration branch's manual check results, run with the user in the integration tab.
- The main record is `docs/handoff.md` on main, kept by the "manual-test driver" session.
- This backup exists in case that record missed something.

## Results

| Check | Feature | Result |
|---|---|---|
| 9 | #028 pane traversal | Pass. Shift+Tab from the reply focuses the divider, and the focus looks right. |
| 21 | #028 pane traversal | Pass. With the divider focused, ← and → resize the panes, and Esc returns focus to the reply. |
| 16 | #034 jump to reply start | Pass. The jump icon in the turn bar looks right. |
| 18 | #035 app info | Fail in the narrow layout. Below 1000 px the panes stack, and reply text overlaps the version label. The label still shows. Not urgent. |
| 13 | #033 picking gaps | Pass. A double click on a file link opens the real editor at the line, with no pills. |
| 7 | #028 pane traversal | Not run. Waits for the #028 discussion. |
| 8 | #028 pane traversal | Not run. Waits for the #028 discussion. |
| 1 | #004 comment send safety | Pass. After "No" in a permission dialog, the comments stay, Send says "from older turns", and the turn-bar pill shows. The user finds the interface a bit confusing. |
| 2 | #004 comment send safety | Skipped by the user. |
| 11 | #032 project indicator | Not run. Only the integration build has the color code. The user lets the feature be, though they wanted something else. |

## Bugs found

- The focus marker definitely disappears completely at times. When is unknown. Last seen while the user was approving a file write.
- After a send, a dotted response shows for a few ms.
- Pressing Send twice in that window sends 2 messages.
- The real editor sometimes doesn't get focus after a double click on a file link. Fine for now.

## User notes

- The bottom left is the worst place for the version label. To figure out later, not urgent.
- Tests should cover the narrow layout too.
- Each check should state the feature it tests.
- The driver should send only the tests. The feature description is for the user's context.
- After some checks, generate a list of all features.

## #028 pane traversal, the user's position

- The only genuine part: focus stays in the reply pane after Send from the reply pane.
- The move from the terminal to the reply after a prompt should never happen.
- It fired at an unexpected time while Claude was busy.
- Answering a permission dialog in the terminal moved focus away from the terminal.
- The rest of #028 is for a discussion at the end.
