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
- [ ] Pain: Tabs of different projects look alike, so I type into the wrong one. The terminal's project name and color don't help. [#032](tasks/032-project-indicator.md)
- [ ] Pain: Picking text is inconsistent. F on a commented sentence adds a second comment, a double click on a link selects a word and opens the pills, and some text, such as my previous message at the top, can't be picked. [#033](tasks/033-picking-gaps.md)
- [ ] Pain: When a reply arrives, I have to scroll to find its start. [#034](tasks/034-jump-to-reply-start.md)
- [ ] Pain: In another project I can't tell whether its ccw copy is stale, what it is missing, or which keyboard shortcuts it has. [#035](tasks/035-app-info.md)



# Inbox
- rewinding has been a nightmare since first time I used it, there is no way to figure out where are we stopping, perhaps there is some way that i dont know
- Pain: When a reply breaks a rule, I type the rule again to get a proper re-reply, since rules alone will never be followed every time. Rules such as copy edit, restructure, rephrase, less verbosity, more clarity, and the paragraph and link rules, as a reminder for the rest of the session. Solutions: popup pills, dedicated buttons, or shortcuts that name the broken rule and ask for a re-reply. Salvage the common-replies finder from the scripts project.
- Pain: xterm displays the file write diff, which adds too much friction, especially I have to keep resizing it. 
- Time box for long tool runs: a hook counts calls and minutes, and stops the run with a report at the limit. From [#003](tasks/003-collaboration.md), item 6.
    - Time limits on background commands, when do they help?
        - Example: `timeout 3600 pnpm process-task-list` stops the dotting server mid-pass, and the skips are lost.
- wat?: Banner in the page when Claude refuses a message, so it can be resent. From [#003](tasks/003-collaboration.md), item 7.
- Pain: Links in replies are hard to read. Their names are long, they sit apart from the prose, and every kind of link looks the same.
- Workflow: processing the Inbox can use any technique: quick delete, quick Someday/Maybe, merges, then one item at a time. An Inbox item can carry solutions after its pain, since it isn't a task yet. Whether it is worth doing gets challenged once it grows into a task.
    - Merges: closest pairs first, one merge at a time. Each item gets a short paragraph that sums it up, with its link inside: a task links to its task file, an Inbox item to its line. Then a line or two on how they connect. Then the proposed merged text. Claude points out anything tighter. A merge that later shows an overlap can split again.
    - A merged or dropped task closes with a date and a log line in its file.
    - Figure out a simpler workflow overall. Today it feels like playing workflow.
- Common-replies finds short replies but misses long instructions retyped in different words. A sentence-level algorithm with fast dry runs, in the scripts repo.
- Renaming the project folder breaks every rule that names its path, such as the rebase allow in ~/.claude/settings.json. Perhaps a hook. Related to the project name task, #030.
- Daily review reminder for delegation, through the tickler: what worked, what didn't, mistakes the user caught.
- Pain: when a new session gets "go" or "start working", it may not know about partial work. Proposed: look for uncommitted changes, unreviewed WIP commits and dotted tasks first, and continue them. If none is found, ask whether anything is partial, then ask for the session goal.
- The Delegation section of docs/WORKFLOW.md: "For everything else" no longer follows the ask-first list it refers to. "Each day" does not fit several sessions a day. The agent line does not say a finished agent cannot be resumed by message. Nothing points to docs/reference/delegation-trials-2026-12-02.md.
- The Agent ask rule in ~/.claude/settings.json makes every agent round a new agent with its own prompt. Keep it, or remove it.
- Today's settings and global CLAUDE.md changes are not saved in chezmoi yet.
- t1, Pain: I can't delegate without either long, sidetracked discussions up front or watching every step, because drift shows up late and reviews are heavy. Drift and yak-shaving time feed each other. Wanted: early drift checkpoints that are quick to review, a short path to agreement, and test steps written and reviewed before implementation.
- Pain: my check of delegated work has too much friction, because replies don't follow the output rules. Idea: an output format style guide.
- The workflow is the only place Claude decides from, so an ambiguous line derails everything. Once convinced, add a general instruction. The line that prompted this, on reviewing several moves at once, is already rewritten.
- From #010 showcase: the README video link doesn't work because of the file size. Today `README.md` shows only the 6.2 MB GIF, with no video link.
- From #012 mods vs tail: the next step was never started. Map each JSONL line and field the page uses to the mod event that gives it, then decide mod only, hybrid, or tail only.
- From #002 file refs: 16 left-over items wait in the Left over section of `docs/tasks/002-file-refs.md`, such as link colors per state, binary files, diff in the peek and peek transitions. #027 already covered two of them.
- From #005 task list view: layout ideas, not decided. The left pane shows one document or none, and the terminal opens as a popup over it. Risk: a closed popup could hide Claude's permission question.
- From #031 delegation: a process-check agent, only if a review shows drift.
- Browser tests: Puppeteer and Chrome CDP, for the comment window and the focus state machine, instead of tedious manual checks.
- Private local files: how a session discovers them without any committed file naming them, and how they are backed up so nothing is lost.
- bug: output shows in the terminal well before it shows in the reply pane. Something may have changed recently.
