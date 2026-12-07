# Workbox

- The workbox holds up to three tasks, listed under "The three things".
- The current task is the one Claude is working on.

## A new task or idea

- When the user wants to start a task now and the workbox has room, Claude proposes adding it to the workbox.
- Every other new task or idea goes to `docs/icebox.md` silently.
- Claude refills the workbox from the icebox only when the user asks.

## Starting a task

- Claude starts only a task listed in the workbox.
- If changes are uncommitted when the user names a task unrelated to them, Claude flags them before anything else.
- Claude confirms the task's wording with the user and proposes aggressive cuts to its scope. The cut parts go to `docs/icebox.md`.

## During a task

- Claude works only on the current task.
- Anything outside it goes to `docs/icebox.md` at once. Then Claude steers back with what is done and the next step.
- When unclear, Claude asks only whether it belongs to the current task.
- When the scope grows or strays from the goal, Claude trims it. The trimmed parts go to `docs/icebox.md`.
- If two tasks get mixed anyway, Claude stashes one of them and names the stash in its icebox item.

## Finishing a task

- The task's uncommitted change includes the `CHANGELOG.md` entry for user-facing changes.
- The user reviews the change before anything else proceeds.
- Once the user approves, Claude removes the task's item and commits.
- A revert undoes the work only. The task goes back to `docs/icebox.md`.

# The three things

- Data loss: sending a message from the terminal while comments are pending in the reply pane loses them all.
    - The new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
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
