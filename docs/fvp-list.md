# Task List

- [.] Pain: The comment window is too small. I can't read or write a long comment in it. [#008](tasks/008-comment-window-size.md)
- [.] Pain: The top of the pane is cluttered. Its navigation blends into the content. The sticky header doesn't show and hide properly, and I'm not sure it's needed. [#009](tasks/009-pane-top-clutter.md)
- [x] ~~Pain: nothing shows the project's strengths at a glance. Plain screenshots and GIFs are boring, and I close them.~~ [#010](tasks/010-showcase.md)
- [ ] Pain: I can't send information from an older reply. On older pages, click and F do nothing. Same for my own messages. [#011](tasks/011-older-pages-comments.md)
- [ ] Pain: The reading pane doesn't show what happens between replies, such as confirmations, responses, retries and thinking. I can't tell what is really going on or where it is heading. [#001](tasks/001-response-info.md)
- [x] ~~Parallel? Pain: the page learns about each conversation row by tailing the transcript file. Is a mod's `session.append` hook faster?~~ [#012](tasks/012-mods-vs-tail.md)
- [x] ~~Pain: impossible to view/review line number content when referenced in your reply.~~ [#002](tasks/002-file-refs.md)
- [ ] Pain: three or four files get modified, and I can't tell which ones or what changed. [#013](tasks/013-modified-files-list.md)
- [x] ~~Pain: `docs/mods/raw/` holds all of the Claude Code docs, the CLI reference included, so a path to a general doc reads as a mods doc.~~ [#014](tasks/014-mods-raw-docs.md)
- [ ] Pain: A reply without full context sends me hunting through files, lines, earlier replies and removed items before I can respond. Each link needs its own peek, and more than one is hard to follow. I lose momentum. [#015](tasks/015-reference-context.md)
- [.] Pain: Closing expanded internal details is cumbersome. [#016](tasks/016-close-expanded-details.md)
- [ ] Pain: Claude's verbose replies hide the signal, so I can't keep a whole reply in mind, and I approve its actions out of fatigue, even when asked several times. Later I find they caused a problem, some of which can't be undone, such as deleting branches or worktrees, rewriting git history, releasing, publishing or sending data outside. [#017](tasks/017-approval-fatigue.md)
- [.] Pain: ccw work keeps me from moving on to QN. Only critical ccw issues should be fixed first. [#018](tasks/018-wrap-up-ccw.md)
- [x] ~~Pain: do we need it? quick read and update. Apply the collaboration plan, `docs/tasks/003-collaboration.md`, the ideas of 2026-11-10 on how the user and Claude work together. Then delete its file.~~ [#003](tasks/003-collaboration.md)
- [ ] Pain: Comments can be lost. Send clears them even when the terminal isn't taking input, and a new turn clears unsent ones. [#004](tasks/004-comment-send-safety.md)
- [x] ~~Pain: A quick response needs an extra click to send. The popup's shortcut saves and sends at once.~~ [#019](tasks/019-quick-response-send.md)
- [.] Pain: I don't know which popup pills I use and which ones I miss. Nothing records it. [#020](tasks/020-popup-pill-usage.md)
- [.] Pain: Editing the line I see in the peek is cumbersome. [#021](tasks/021-edit-in-peek.md)
- [ ] Pain: No vim bindings in peek or pane, very inconvinent. (can code mirror help) [#022](tasks/022-vim-bindings.md)
- [ ] Pain: I suspect we write custom code that CodeMirror already solves. [#023](tasks/023-codemirror-reuse.md)
- [ ] Pain: Response formatting is poor. The markdown code blocks are horrible. [#024](tasks/024-response-formatting.md)
- [ ] Inbox Prossing (exempt from pain poiny)
- [ ] Weeding (exempt from pain point)
- [x] ~~Pain: urgent. The file peek hides the popup, so I can't see what is being typed.~~ [#025](tasks/025-peek-hides-popup.md)
- [x] ~~Wont Fix: It is not really a problem, and not worth implementing. Pain: F is both jump (find mode) and "Fix it". With the grid open, an F meant to jump presses "Fix it".~~ [#026](tasks/026-f-key-conflict.md)
- [x] ~~Pain: details are everywhere, and the IDE can't fold, search or edit the tracking file without friction.~~ [#005](tasks/005-task-list-view.md)
- [x] ~~Pain: Navigating links in the peek and the reading pane either doesn't work or requires the mouse.~~ [#027](tasks/027-link-navigation.md)
- [ ] Pain: Pane traversal is frustrating. It uses a poor shortcut, focus doesn't move to the reading pane after I send a response, and the divider can't be moved with the keyboard. [#028](tasks/028-pane-traversal.md)
- [ ] Pain: The name `claude-cli-browser-terminal` doesn't say what the project is about. [#030](tasks/030-project-name.md)



# Inbox
- rewinding has been a nightmare since first time I used it, there is no way to figure out where are we stopping, perhaps there is some way that i dont know
- Pain: When a reply breaks a rule, I type the rule again to get a proper re-reply, since rules alone will never be followed every time. Rules such as copy edit, restructure, rephrase, less verbosity, more clarity, and the paragraph and link rules, as a reminder for the rest of the session. Solutions: popup pills, dedicated buttons, or shortcuts that name the broken rule and ask for a re-reply. Salvage the common-replies finder from the scripts project.
- Dynamic info about the running session: where it runs, the project, and the session details the statusline shows.
    - need to be able distinguish which session/project I am working on. the project name and color in terminal doesnt help, we need something in UI.
    - we need strong indicator of what this window. so any window cleary visible what project is it, and we also choose some color so I dont mistankly type in it. perhaps also write the name of the session.
- Some text on the page can't be selected like the rest. In the last reply, my message from the previous turn, shown at the top, gets no F hints, and click doesn't select a sentence, though mouse selection works. Points that start with a link don't select the line. Check everything the rest of the page supports, then fix the gaps.
- Static app info, written into the code at release: version, changelog with Unreleased, known issues, and help such as the keyboard shortcuts.
    - Pain: in another project I can't tell whether its ccw copy is stale, what it is missing, or which keyboard shortcuts it has and what they do.
- [x] ~~Pain: Claude adds unasked connections to other items, and when naming a mistake it adds reasons and conclusions.~~ [#007](tasks/007-unasked-connections.md)
- Pain: xterm displays the file write diff, which adds too much friction, especially I have to keep resizing it. 
- Time box for long tool runs: a hook counts calls and minutes, and stops the run with a report at the limit. From [#003](tasks/003-collaboration.md), item 6.
    - Time limits on background commands, when do they help?
        - Example: `timeout 3600 pnpm process-task-list` stops the dotting server mid-pass, and the skips are lost.
- wat?: Banner in the page when Claude refuses a message, so it can be resent. From [#003](tasks/003-collaboration.md), item 7.
- when a response comes, I have to scroll to its start. some button/keyboard shortcut that navigates to start of response.
    - limiting my response and fold it. and scroll to top.
- [.] Pain: Replies don't follow the context and link rules, or the output rules on long paragraphs. Losing the signal is extremely painful. Claude also adds unasked connections to other items, and when naming a mistake it adds reasons and conclusions. [#029](tasks/029-reply-rules-ignored.md)
- Pain: Links in replies are hard to read. Their names are long, they sit apart from the prose, and every kind of link looks the same.
- bug: with the keyboard, a comment on an already commented range is added as a new comment. With the mouse, the existing one opens. Both should edit the existing comment.
- Workflow: processing the Inbox can use any technique: quick delete, quick Someday/Maybe, merges, then one item at a time. An Inbox item can carry solutions after its pain, since it isn't a task yet. Whether it is worth doing gets challenged once it grows into a task.
    - Merges: closest pairs first, one merge at a time. Each item gets a short paragraph that sums it up, with its link inside: a task links to its task file, an Inbox item to its line. Then a line or two on how they connect. Then the proposed merged text. Claude points out anything tighter. A merge that later shows an overlap can split again.
    - Never delete a task file. A merged or dropped task closes with a date and a log line in its file.
    - Figure out a simpler workflow overall. Today it feels like playing workflow.
- bug: double-clicking a link in a reply does a single-click word selection, and the popup pills misbehave.
- Common-replies finds short replies but misses long instructions retyped in different words. A sentence-level algorithm with fast dry runs, in the scripts repo.
