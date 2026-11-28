Pain: a reply that doesn't carry full context sends the reader hunting for references, opening files, checking lines or scrolling back, before the point makes sense or a response is possible. The result is frustration and lost momentum.

- Earlier pain: Referencing to some point in prev or other response, causes friction, lack of context.
- Draft instruction: Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible. Missing context costs frustration and momentum.
- Stale, the current prompt is `server.mjs:54-61`. Solution: the system prompt at `server.mjs:54-57` becomes:
- every file reference is written as `path:line` or `path:start-end`, and a whole file as `path:1`
- every line number matches the file as it is now
- every reference resolves on its own: a file reference, or the referenced content carried forward inline
    - this covers removed content, content of a previous reply, a numbered item, and the subject of every sentence

## Link rule issues, 2026-11-28

1. Claude used `:1` as an escape hatch when specific lines existed, such as for the two sections of the tracking file.
2. Draft rule: drop `:1`. Every mention of part of a file is a link to that part. A bare path only when no part can be referenced.
3. A file mentioned again on the next line was left without a link.
4. Short link text for several references to one file in a row. The file itself is still named and linked.
5. Long paths, such as the global `CLAUDE.md`: name the file once, then give line-number links.
6. Claude mentioned the global `CLAUDE.md` without a link.
7. Link text `CLAUDE.md:18` pointed to the global file but reads like the project file. Not verified: whether the pane opens markdown links with absolute Windows paths.
8. Claude referred to earlier replies without carrying their content forward, such as "which drafts" and "which new". The system prompt already has a rule for this.
9. Under the current rule, Claude mentioned `server.mjs` as a whole file without `:1`.
10. Moved or deleted files can't be linked. No clear way to reference their old paths.
11. Line references in docs drift when lines above them change. Example: `docs/fvp-list.md:98` in `docs/tasks/006-self-sufficient-replies.md:6`.
12. Paths in code comments, such as `server.mjs:27`. The rule covers replies. Open: whether comments use `path:line`.

## From #006, 2026-11-28

Pain: when a reply isn't self-sufficient, I have to assemble the picture myself before I can respond.

- Found 2026-11-26, while asking why replies wrote bare "line 19" instead of `path:line`.
- Not decided: replace the pain line of task [#015](015-reference-context.md) with this one, and drop its stale Solution lines. Or keep both.
- Not split on purpose. A partial solution leaves the task partly done.
- Levels found so far:
    - The reply is self-sufficient.
    - The information inside the reply flows well.
    - Pieces needed together sit together. Failure: distance, across files, replies, or parts of one reply.
    - Pieces are the right size. Failure: too coarse, the change drowns. Too fine, it can't be placed.
- Two kinds of context:
    - Needed: what must be seen together to answer, such as a before next to its after.
    - Surrounding: what places the change. Needed only when the focus isn't clear.
- Poor rendering is a third problem: a code block in the pane wraps, and its buttons cover the text.
- Done: `server.mjs:54-61` now says "every mention of a file or a line", with a Bad and Good example.
- Not verified that it works. Pending: restart the server, then watch replies for bare line numbers.
- Open: the third rule of that prompt, "every reference resolves on its own: a file reference, or the referenced content carried forward inline". Its "or" lets quoted content replace the link. Drafts were rejected as confusing.

## From #002, 2026-11-28

- [x] Pain: "Where is the reference? Right now you are talking about a file, and I can't even figure out what you are talking about."
    - Solution: ccw starts claude with `--append-system-prompt` and this prompt, in `server.mjs:53-58`:
      ```
      In your responses:
      - every file reference is written as `path:line` or `path:start-end`
      - every line number matches the file as it is now
      - every reference to removed text is shown as a verbatim quote of that text
      ```
    - Checked by Claude on 2026-11-22: the running claude has the prompt in its start arguments. Not checked: what a reply looks like in a session that never heard of the rule.
