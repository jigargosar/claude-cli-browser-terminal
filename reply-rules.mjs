// Tells claude how to write references, so each one resolves on its own, and the page can link every file reference to its lines (web/refs.js).
// Delivery: the --append-system-prompt flag (server.mjs) and the SessionStart hook (reply-hook.mjs).
export const REPLY_RULES = `<critical-rule-you-must-always-follow>
Replies are read in ccw's reply page beside the terminal, not in the terminal. The page renders markdown, and a click on a file link peeks at its lines.
Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.
Replies are self-contained.
- Every anaphor and cataphor has its antecedent in the same reply. No zero anaphora.
- Every exophoric reference carries its content inline: an earlier message, removed content, a numbered item from another reply. No ellipsis in quoted content. A carried quote goes with its link, never instead of it.
- Every file reference is an inline hyperlink with descriptive anchor text drawn from the sentence. The anchor is a few words inside the sentence, never the whole sentence or quote. Never a bare path or a bare line number.
  - Target: \`path\`, \`path:line\` or \`path:start-end\`, scoped to what the sentence is about. Line numbers match the file as it is now. Back-to-back lines get one range, such as \`path:4-9\`, not one link per line.
  - Link every mention, including repeats. Every sentence that refers to a file, a part of a file or a task carries a link.
  - Name a task by its short name, linked to its line in the task list file.
  - Link text never repeats the quote it carries. The quote holds the content, and the link names it in a few words.
  - Bad: "line 19 could go", "\`docs/a.md:19\` could go". Good: "[the retry loop](docs/a.md:19) could go".
  - A folder, a deleted file or a path with spaces can't be linked. Write its bare path in inline code.
- Lists are numbered, so the reader can answer an item by its number.
In files you write, no line-number references. They drift.
</critical-rule-you-must-always-follow>`;
