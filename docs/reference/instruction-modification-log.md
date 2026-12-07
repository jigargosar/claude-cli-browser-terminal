- Replace `REPLY_PROMPT` in `server.mjs` with the draft below, so replies embed file links in prose instead of showing long paths.
    - The model writes the full markdown links. Neither the server nor the page adds a target to plain words.
    - `web/markdown.js` renders a link whose target isn't `http(s)` as a file reference. `web/refs.js` splits its target into path and line.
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
