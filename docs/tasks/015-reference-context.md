Pain: a reply that doesn't carry full context sends the reader hunting for references, opening files, checking lines or scrolling back, before the point makes sense or a response is possible. The result is frustration and lost momentum.

- Supporting files: `docs/tasks/015-audit-link-rules.md`, `docs/tasks/015-check-resolve.md`.

## Instruction, draft

- Approach A, applied 2026-11-28 to the prompt in `server.mjs`, to try first. Claude writes short link text itself.
    ```
    Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.

    In your responses:
    - every mention of a file is written as its path
      - about part of the file: `path:line` or `path:start-end`, the part the sentence is about
      - about the whole file, or when no part can be referenced, such as a deleted file or a folder: the bare path
      - Bad: "line 19 could go". Good: "`docs/a.md:19` could go".
    - every line number matches the file as it is now
    - a file mentioned again, even on the next line, is written as its path again
    - several parts of one file in a row: write the file's path once, then short link text, such as `[4-5](docs/a.md:4-5)`
    - content the reader can't see right now is carried forward inline: removed content, a previous reply, a numbered item, and the subject of every sentence. A carried quote goes with its link, never instead of it.

    In files you write:
    - never point to line numbers, since they drift when lines above them change
    ```
- Earlier one-line draft: "Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible. Missing context costs frustration and momentum."

## Review of the first rule block, 2026-11-28

- The first rule block is the one reviewed in `docs/tasks/015-audit-link-rules.md`.
- Three spots were unclear. Approach A handles each:
    - How to link a whole file. There was no `:1` any more, so Claude would guess between a full range and a bare path. Approach A: a whole file is its bare path. The test is what the sentence is about.
    - "No exceptions" sat right above the bare-path exception. Approach A: both cases sit under one rule.
    - "In files you write" reaches every project ccw runs in. Approach A: kept as wide, matching the user's "don't point to lines in files on disk".
- A bare path with an extension is a link in ccw, and opens the file at the top. The line is optional in the reference pattern in `web/refs.js`.
- Unverified: how marked passes hrefs to the renderer, such as whether it encodes `~` or `:`.
- Unverified: anything in the browser. All of the above comes from reading code and from `docs/tasks/015-check-resolve.md`.

## Idea for later, approach B

- Claude always writes the full path, so nothing is left to guess.
- ccw shortens what it shows, such as `README.md:12`, and keeps the full path as the target.
- Names that collide show more of the path.
- Files outside the project already show red, so a short global `CLAUDE.md` looks different from the project's.
- Why: a bare name opens the file at the project root, per `docs/tasks/015-check-resolve.md`.
- Unbuilt and untested.

## Core failures

- Missing inline or carried context: referring to earlier replies, such as "which drafts" and "which new", removed text, or scattered items without carrying the relevant content forward forces mental reconstruction or risks misunderstandings.
- Unresolved or imprecise pointers: bare line numbers, such as "line 19", unlinked file mentions, or vague links force the reader to piece the picture together.
- Context distance and granularity: needed context, such as a before next to its after, sits too far apart across files, replies or sections. Or it is sliced too coarse, so the change drowns, or too fine, so it can't be placed.
- UI and rendering friction, a separate issue: in the pane, wrapped code blocks have buttons covering the text.

## Levels and kinds of context

- Levels found so far:
    - The reply is self-sufficient.
    - The information inside the reply flows well.
    - Pieces needed together sit together. Failure: distance, across files, replies, or parts of one reply.
    - Pieces are the right size. Failure: too coarse, the change drowns. Too fine, it can't be placed.
- Two kinds of context:
    - Needed: what must be seen together to answer, such as a before next to its after.
    - Surrounding: what places the change. Needed only when the focus isn't clear.

## Current state

- `server.mjs:54-61` holds the prompt, passed with `--append-system-prompt` when ccw starts claude.
- It says "every mention of a file or a line", with a Bad and Good example. It also has the rules on `path:line` and `path:start-end`, on line numbers matching the file as it is now, and on every reference resolving on its own.
- Not verified end-to-end. Pending: restart the server, watch replies for bare line numbers, and check a fresh session that never heard of the rule.
- Open: the third rule, "every reference resolves on its own: a file reference, or the referenced content carried forward inline". Its "or" lets quoted content replace the link. Earlier drafts were rejected as confusing.
- Not split on purpose. A partial solution leaves the task partly done.
- Decided 2026-11-28: the Pain line above replaces the earlier pains of #015, #006 and #002.

## History

- Earlier pains:
    - #015: "Referencing to some point in prev or other response, causes friction, lack of context."
    - #006: "when a reply isn't self-sufficient, I have to assemble the picture myself before I can respond."
    - #002: "Where is the reference? Right now you are talking about a file, and I can't even figure out what you are talking about."
- 2026-11-22, #002: ccw started claude with `--append-system-prompt` and this prompt, then in `server.mjs:53-58`:
    ```
    In your responses:
    - every file reference is written as `path:line` or `path:start-end`
    - every line number matches the file as it is now
    - every reference to removed text is shown as a verbatim quote of that text
    ```
    - Checked by Claude on 2026-11-22: the running claude has the prompt in its start arguments. Not checked: what a reply looks like in a session that never heard of the rule.
- A later solution for #015, then at `server.mjs:54-57`:
    ```
    - every file reference is written as `path:line` or `path:start-end`, and a whole file as `path:1`
    - every line number matches the file as it is now
    - every reference resolves on its own: a file reference, or the referenced content carried forward inline
        - this covers removed content, content of a previous reply, a numbered item, and the subject of every sentence
    ```
- 2026-11-26, #006: found while asking why replies wrote bare "line 19" instead of `path:line`. The prompt then changed to "every mention of a file or a line", with a Bad and Good example.

## Target behavior and edge cases

1. Self-sufficiency and carried context: every reference, including prior replies, removed text, numbered items and sentence subjects, resolves on its own. It does so with a valid link, with carried-forward content, or both. Inline quotes must not become a loophole to skip links where links are expected. Surrounding context only when the focus isn't clear. The current prompt already has a rule for carrying content forward, and replies still broke it.
2. Granular linking and `:1`: Claude used `:1` as an escape hatch when specific lines existed, such as for the two sections of the tracking file. It also left off `:1` when mentioning `server.mjs` as a whole file under the current rule. Draft direction: drop `:1`, link to the specific part whenever a part exists, and use a bare path only when no part can be referenced.
3. Repeated and long paths: a file mentioned again on the next line was left without a link. For several references to one file in a row, use short link text, while the file itself is still named and linked. For long paths, such as the global `CLAUDE.md`, name the file once, then give line-number links.
4. Ambiguous file names and link targets: link text `CLAUDE.md:18` pointed to the global file but read like the project file. Claude also mentioned the global `CLAUDE.md` without a link. Not verified: whether the pane opens markdown links with absolute Windows paths.
5. Moved or deleted files, and line drift in docs: moved or deleted files can't be linked, and there is no clear way to reference their old paths. Line references in docs drift when lines above them change. Example: #006's details cited `docs/fvp-list.md:98`, which pointed at another task after the lines above it were removed.
6. Code comments: the rule covers replies. Open: whether code comments, such as `server.mjs:27`, use `path:line`.
