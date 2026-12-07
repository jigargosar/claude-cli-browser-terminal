# Icebox

- Bug: comments sent to the terminal misfire while a Claude Code dialog is open.
    - Potential fix: parse the terminal output, and warn when our assumptions are wrong.
- Review: current ccw sys inst.
- Claude often ignores the rules in its instruction files. A nudge might help, in the ccw interface, in an output style or in the starting prompt.
- Code blocks in the reply pane are hard to read, because of poor CSS.
    - Fix: placement and icons of code block
    - Fix: Poor syntax hilighting.
- Navigate the reply page's sections easily by keyboard. First identify which sections to cover.
- The file peek (`web/refs.js`) is very hard to read for markdown documents. Figure out what might help.
    - The user: improve the peek's rendering in general. It is absolutely unreadable.
- Manual testing in two worktrees at once. The build-watch port 7689 is fixed, so only one `pnpm watch` runs.
    - A worktree's `pnpm ccw` passes the start check on another folder's watch, then serves its own unbuilt `dist/`.
    - Task: the worktree adds a port override or picks a new port, and the merge handles it. Recommended name: `CC_WEB_BUILD_WATCH_PORT`.
- Get the user's rules for agents and for jq, which so far exist only in the user's head, and file them somewhere.
- On a rewind in Claude Code, does the transcript get a message? If so, jump the reply pane to that point.
- Declutter the top bar of the reply pane.
- Weed the icebox. Delete items that are implemented or duplicated, and don't merge similar ones.
    - Do any item that takes under 2 minutes right away. If it turns into back and forth, revert it. Then move on to the next quick item, or return this task to the icebox.
    - This task is never deleted. It always returns to the icebox.
- Review all rules, so each states its purpose. Then Claude can judge the cases its steps don't cover, instead of hitting clashes.
- Clashes involving Claude's instruction files: see the section of that name.
- QNB: We mistankly jave conversatipn in wrong session, we need something that on tab switch makes it clear where we are. at start of tab-switch and later for glancing.
    - Cleaning and designing reply header may help.
- Replace `REPLY_PROMPT` in `server.mjs` with the draft below, so replies embed file links in prose instead of showing long paths.
    - The model writes the full markdown links. Neither the server nor the page adds a target to plain words.
    - `web/markdown.js` renders a link whose target isn't `http(s)` as a file reference. `web/refs.js` splits its target into path and line.
    - The user allowed this entry to exceed 3 lines.
    - Draft:

    ```
    <critical-rule-you-must-always-follow>
    Replies are read in ccw's reply page beside the terminal, not in the terminal. The page renders markdown, and a click on a file link peeks at its lines.
    Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.
    Replies are self-contained.
    - Every anaphor and cataphor has its antecedent in the same reply. No zero anaphora.
    - Every exophoric reference carries its content inline: an earlier message, removed content, a numbered item from another reply. No ellipsis in quoted content. A carried quote goes with its link, never instead of it.
    - Every file reference is an inline hyperlink with descriptive anchor text drawn from the sentence. Never a bare path or a bare line number.
      - Target: `path`, `path:line` or `path:start-end`, scoped to what the sentence is about. Line numbers match the file as it is now.
      - Link every mention, including repeats.
      - Bad: "line 19 could go", "`docs/a.md:19` could go". Good: "[the retry loop](docs/a.md:19) could go".
      - A folder, a deleted file or a path with spaces can't be linked. Write its bare path in inline code.
    In files you write, no line-number references. They drift.
    </critical-rule-you-must-always-follow>
    ```

- Link URLs and folders in replies.
    - URLs: `REPLY_PROMPT` gets a rule for them. Anchor text is drawn from the sentence, never a bare URL.
    - `web/markdown.js` already renders `http(s)` links as links that open in a new tab.
    - Folders: the server resolves only files, so a folder never becomes a link.
        - Drop the `isFile` check in `resolveRef` in `server.mjs`.
        - The `/refs/file` handler reads the target with `readFile`, which fails on a folder.
        - Check how the `/refs/open` handler and launch-editor handle a folder.
        - The short-name fallback in `resolveRef` matches against `projectFiles`, which lists only files.
    - Then update the folder line in the `REPLY_PROMPT` draft.
- Bug: after `/cd` in Claude Code, reply links with relative paths open files in the folder ccw started in.
    - `resolveRef` in `server.mjs` resolves against `ROOT`, which is `process.cwd()` at server start.
    - Possible fix: follow Claude's current folder. Every hook payload has a `cwd` field, and Claude Code has a `CwdChanged` hook. Unchecked: whether `/cd` fires `CwdChanged`.
- Bug: a click on a reply link with a `~/` path to a file outside the project did nothing. The link was `~/projects/claude-cli-browser-terminal/docs/icebox.md:56-57`, with ccw started in quick-notes-v2. Cause unknown.
    - The same kind of link worked later, clicked in an earlier reply.
- Bug: a link outside the project shows mixed bold, when its text holds inline code.
    - Claude sends no bold. Its link text mixes plain words and inline code, such as a link whose text is "its fixed `ROOT`".
    - The `.file-ref.outside` rule in `web/reader.css` bolds the whole link.
    - The `.md code` rule in `web/reader.css` sets `font: 1em var(--sans)`. The `font` shorthand resets the weight to normal, so the code parts lose the bold.
    - With ccw started in another project, every link to a ccw file counts as outside, so the bug shows on most links.
- The tickler skill's guidance leaks into every reply. Claude puts blank lines between bullets, so lists render loose with too much vertical space.
    - Source: `GUIDANCE` in `~/projects/tickler-skill/tickler/hooks/register.js`, installed at `~/.claude/skills/tickler/hooks/register.js`. Its line reads "Outside code blocks, separate lines with a blank line, since markdown joins single lines."
    - The line is meant for the reminder header but doesn't say so. It loads in every session through the CLI's modules feature.
    - Options: scope the tickler line to the reminder, or add an exception in ccw's `REPLY_PROMPT`.
- Promoted items: promote or demote single transcript items between the reply pane and a Promoted view, reversibly.
    - Also asked: thinking, tool steps, token usage and raw payloads collapsed by default, one click to expand each.
    - Also asked: anomaly flags for missing raw data, unexpected item shape, and sharp context jumps. Plain-text lines clash with the crash-on-non-JSON design in `follow-jsonl.mjs`.

## Clashes involving Claude's instruction files

- Cases where Claude's instructions pulled in different directions, kept with enough context to fix the files later.
- Each case is a rule against a rule, or Claude's behavior against a rule.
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
- An unasked closing question against "Suggest nothing unless the user asks." in `~/.claude/CLAUDE.md`.
    - Trigger: Claude's first reply to the four-directions request ended with a question on how to proceed.
    - Claude also named "When the user asks, answer first, and don't act on your reading of the question." That link is weak.
    - Claude's inference of the source: a habit of ending a reply with a next step.
    - The user: this end-of-reply conditioning is strong and often beats explicit instructions.
    - The user: a closing question, if any, should have pointed to the workbox items to pick.
- The rule check ran after the work. Asked to build "Promoted items" in one pass, Claude read code and parked the item, then reported a clash with `docs/workbox.md` that was visible from the start.
    - Fix, approved by the user, for `~/.claude/CLAUDE.md` under "THINGS TO ENSURE BEFORE RESPONDING":
    - "Before the first tool call on a request, check it against the loaded rules. On a clash, report the clash first, with no reads or edits. Investigate only after the user answers."
- Possible fix: one line in `~/.claude/CLAUDE.md` saying a later `CLAUDE.md` can strictly override earlier rules inside an `<override-instructions>` XML block.
    - It was first proposed for the parking case. It fits the release case too.
