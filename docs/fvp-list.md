# Task List

- [.] Pain: The comment window is too small. I can't read or write a long comment in it. [#008](tasks/008-comment-window-size.md)
- [.] Pain: The top of the pane is cluttered. Its navigation blends into the content. The sticky header doesn't show and hide properly, and I'm not sure it's needed. [#009](tasks/009-pane-top-clutter.md)
- [ ] Pain: I can't send information from an older reply. On older pages, click and F do nothing. Same for my own messages. [#011](tasks/011-older-pages-comments.md)
- [ ] Pain: The reading pane doesn't show what happens between replies, such as confirmations, responses, retries and thinking. I can't tell what is really going on or where it is heading. [#001](tasks/001-response-info.md)
- [ ] Pain: three or four files get modified, and I can't tell which ones or what changed. [#013](tasks/013-modified-files-list.md)
- [ ] Pain: A reply without full context sends me hunting through files, lines, earlier replies and removed items before I can respond. Each link needs its own peek, and more than one is hard to follow. I lose momentum. [#015](tasks/015-reference-context.md)
- [.] Pain: Closing expanded internal details is cumbersome. [#016](tasks/016-close-expanded-details.md)
- [ ] Pain: Claude's verbose replies hide the signal, so I can't keep a whole reply in mind, and I approve its actions out of fatigue, even when asked several times. Later I find they caused a problem, some of which can't be undone, such as deleting branches or worktrees, rewriting git history, releasing, publishing or sending data outside. [#017](tasks/017-approval-fatigue.md)
- [.] Pain: ccw work keeps me from moving on to QN. Only critical ccw issues should be fixed first. [#018](tasks/018-wrap-up-ccw.md)
- [ ] Pain: Comments can be lost. Send clears them even when the terminal isn't taking input, and a new turn clears unsent ones. [#004](tasks/004-comment-send-safety.md)
- [.] Pain: I don't know which popup pills I use and which ones I miss. Nothing records it. [#020](tasks/020-popup-pill-usage.md)
- [.] Pain: Editing the line I see in the peek is cumbersome. [#021](tasks/021-edit-in-peek.md)
- [ ] Pain: No vim bindings in peek or pane, very inconvenient. (can code mirror help) [#022](tasks/022-vim-bindings.md)
- [ ] Pain: I suspect we write custom code that CodeMirror already solves. [#023](tasks/023-codemirror-reuse.md)
- [ ] Pain: Response formatting is poor. The markdown code blocks are horrible. [#024](tasks/024-response-formatting.md)
- [ ] Inbox Processing (exempt from pain point)
- [ ] Weeding (exempt from pain point)
- [ ] Pain: Pane traversal is frustrating. It uses a poor shortcut, focus doesn't move to the reading pane after I send a response, and the divider can't be moved with the keyboard. [#028](tasks/028-pane-traversal.md)
- [ ] Pain: The name `claude-cli-browser-terminal` doesn't say what the project is about. [#030](tasks/030-project-name.md)
- [.] Pain: Replies don't follow the context and link rules, or the output rules on long paragraphs. Losing the signal is extremely painful. Claude also adds unasked connections to other items, and when naming a mistake it adds reasons and conclusions. [#029](tasks/029-reply-rules-ignored.md)



# Inbox
- rewinding has been a nightmare since first time I used it, there is no way to figure out where are we stopping, perhaps there is some way that i dont know
- Pain: When a reply breaks a rule, I type the rule again to get a proper re-reply, since rules alone will never be followed every time. Rules such as copy edit, restructure, rephrase, less verbosity, more clarity, and the paragraph and link rules, as a reminder for the rest of the session. Solutions: popup pills, dedicated buttons, or shortcuts that name the broken rule and ask for a re-reply. Salvage the common-replies finder from the scripts project.
- Dynamic info about the running session: where it runs, the project, and the session details the statusline shows.
    - need to be able distinguish which session/project I am working on. the project name and color in terminal doesnt help, we need something in UI.
    - we need strong indicator of what this window. so any window cleary visible what project is it, and we also choose some color so I dont mistankly type in it. perhaps also write the name of the session.
- Some text on the page can't be selected like the rest. In the last reply, my message from the previous turn, shown at the top, gets no F hints, and click doesn't select a sentence, though mouse selection works. Points that start with a link don't select the line. Check everything the rest of the page supports, then fix the gaps.
- Static app info, written into the code at release: version, changelog with Unreleased, known issues, and help such as the keyboard shortcuts.
    - Pain: in another project I can't tell whether its ccw copy is stale, what it is missing, or which keyboard shortcuts it has and what they do.
- Pain: xterm displays the file write diff, which adds too much friction, especially I have to keep resizing it. 
- Time box for long tool runs: a hook counts calls and minutes, and stops the run with a report at the limit. From [#003](tasks/003-collaboration.md), item 6.
    - Time limits on background commands, when do they help?
        - Example: `timeout 3600 pnpm process-task-list` stops the dotting server mid-pass, and the skips are lost.
- wat?: Banner in the page when Claude refuses a message, so it can be resent. From [#003](tasks/003-collaboration.md), item 7.
- when a response comes, I have to scroll to its start. some button/keyboard shortcut that navigates to start of response.
    - limiting my response and fold it. and scroll to top.
- Pain: Links in replies are hard to read. Their names are long, they sit apart from the prose, and every kind of link looks the same.
- bug: with the keyboard, a comment on an already commented range is added as a new comment. With the mouse, the existing one opens. Both should edit the existing comment.
- Workflow: processing the Inbox can use any technique: quick delete, quick Someday/Maybe, merges, then one item at a time. An Inbox item can carry solutions after its pain, since it isn't a task yet. Whether it is worth doing gets challenged once it grows into a task.
    - Merges: closest pairs first, one merge at a time. Each item gets a short paragraph that sums it up, with its link inside: a task links to its task file, an Inbox item to its line. Then a line or two on how they connect. Then the proposed merged text. Claude points out anything tighter. A merge that later shows an overlap can split again.
    - A merged or dropped task closes with a date and a log line in its file.
    - Figure out a simpler workflow overall. Today it feels like playing workflow.
- bug: double-clicking a link in a reply does a single-click word selection, and the popup pills misbehave.
- Common-replies finds short replies but misses long instructions retyped in different words. A sentence-level algorithm with fast dry runs, in the scripts repo.
- Renaming the project folder breaks every rule that names its path, such as the rebase allow in ~/.claude/settings.json. Perhaps a hook. Related to the project name task, #030.
- Daily review reminder for delegation, through the tickler: what worked, what didn't, mistakes the user caught.
- Pain: when a new session gets "go" or "start working", it may not know about partial work. Proposed: look for uncommitted changes, unreviewed WIP commits and dotted tasks first, and continue them. If none is found, ask whether anything is partial, then ask for the session goal.
- The Delegation section of docs/WORKFLOW.md: "For everything else" no longer follows the ask-first list it refers to. "Each day" does not fit several sessions a day. The agent line does not say a finished agent cannot be resumed by message. Nothing points to docs/reference/delegation-trials-2026-12-02.md.
- The Agent ask rule in ~/.claude/settings.json makes every agent round a new agent with its own prompt. Keep it, or remove it.
- Today's settings and global CLAUDE.md changes are not saved in chezmoi yet.
- t1, Pain: I can't delegate without either long, sidetracked discussions up front or watching every step, because drift shows up late and reviews are heavy. Drift and yak-shaving time feed each other. Wanted: early drift checkpoints that are quick to review, a short path to agreement, and test steps written and reviewed before implementation.
- Pain: my check of delegated work has too much friction, because replies don't follow the output rules. Idea: an output format style guide.
