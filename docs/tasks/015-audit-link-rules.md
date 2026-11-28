# Link rules audit, 2026-11-28

Read from the code only. Nothing was run in the browser, and no file was changed.

## 1. Link click to viewer

- A markdown link that isn't `http(s)` becomes `<span class="file-ref" data-ref="<href>">`, at `web/markdown.js:25-27`.
- References in prose and inline code are wrapped by the `REF` regex, at `web/refs.js:14-15`.
    - It needs an extension.
    - It takes an optional `C:/`, `./` or `~/` start, and an optional `:83`, `:83-90`, `#L83` or `#L83-L90`.
- A markdown link's href is split into path and lines by the same regex, at `web/refs.js:50-53`.
- The server resolves at `server.mjs:284-293`.
    - A path from the project root wins, then a unique file name.
    - `~/` expands to the home folder.
    - A path outside the project shows red and still peeks.

| Syntax | Result |
|:--|:--|
| `path:line`, `path:start-end` | Works. |
| Short link text, `[4-5](docs/a.md:4-5)` | Works. The href carries the path, and the shown text is free. |
| `~/.claude/CLAUDE.md:15` | Works. Red, as outside the project, and opens. |
| `C:/Users/...:15` | Works when the path has no spaces. `REF` allows no spaces. |
| Bare `CLAUDE.md:18` | Opens the project's `CLAUDE.md`, since a path from the root wins (`server.mjs:289`). This is the ambiguity. |
| Folder, or path without extension | Never a link. `REF` needs an extension. |
| Deleted or moved file | Plain text. Resolve returns `null`. |
| Reference inside a code block | Not linked. `web/refs.js:28` skips `pre`. The Inbox item "in code blocks file reference are not navigatable" covers it. |

## 2. Current prompt vs target

Current, `server.mjs:54-61`:

```
In your responses:
- every mention of a file or a line is written as `path:line` or `path:start-end`, and a whole file as `path:1`
  - Bad: "line 19 could go". Good: "`docs/a.md:19` could go".
- every line number matches the file as it is now
- every reference resolves on its own: a file reference, or the referenced content carried forward inline
  - this covers removed content, content of a previous reply, a numbered item, and the subject of every sentence
```

Differences in the target:

- It adds the opening line about full context.
- It replaces "a whole file as `path:1`" with "link the part" and "a bare path only when no part can be referenced".
- It adds two rules: link a file again on its next mention, and short link text for several references in a row.
- It changes the "or": a carried quote goes with its link, never instead of it.
- It adds a new section, "In files you write": no line numbers.

## 3. Open edge cases

- Global vs project `CLAUDE.md`:
    - The code tells them apart when the global one is written as `~/.claude/CLAUDE.md:18`.
    - A bare `CLAUDE.md` always means the project's.
    - The target has no rule for it.
    - Possible line: "a file outside the project is written from `~/` or as its full path".
- Moved or deleted files:
    - They can't open, and show as plain text.
    - That fits "a bare path only when no part can be referenced".
    - The target doesn't cover linking the new location.
- Drifted line references in docs:
    - 10 `path:line` references remain, in `docs/tasks/002-file-refs.md`, `docs/tasks/014-mods-raw-docs.md` and `docs/tasks/015-reference-context.md`.
    - The drift example in #015 is kept as history.
    - #006 is already merged into #015, so nothing needs merging.
- Code comments:
    - No comment points to a line.
    - The only `path:line` in a comment, at `web/refs.js:1`, is an example of the syntax.
    - The target's "In files you write" would cover comments, which settles #015's open item 6.

## Proposed diff for `server.mjs`

- Replaced by approach A in `docs/tasks/015-reference-context.md`. Kept as history.

```diff
 const REPLY_PROMPT = `<critical-rule-you-must-always-follow>
+Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.
+
 In your responses:
-- every mention of a file or a line is written as \`path:line\` or \`path:start-end\`, and a whole file as \`path:1\`
+- every mention of part of a file links to that part, as \`path:line\` or \`path:start-end\`. No exceptions.
   - Bad: "line 19 could go". Good: "\`docs/a.md:19\` could go".
+- a bare path only when no part of the file can be referenced, such as a deleted file or a folder
 - every line number matches the file as it is now
-- every reference resolves on its own: a file reference, or the referenced content carried forward inline
-  - this covers removed content, content of a previous reply, a numbered item, and the subject of every sentence
+- a file mentioned again, even on the next line, is linked again
+- several references to one file in a row: name and link the file once, then use short link text, such as \`[4-5](docs/a.md:4-5)\`
+- content the reader can't see right now is carried forward inline: removed content, a previous reply, a numbered item, and the subject of every sentence. A carried quote goes with its link, never instead of it.
+
+In files you write:
+- never point to line numbers, since they drift when lines above them change
 </critical-rule-you-must-always-follow>`;
```

- The change also needs a line under Unreleased in `CHANGELOG.md`.
- Then the server needs a restart.
