- [ ] Pain: Picking text is inconsistent. F on a commented sentence adds a second comment, a double click on a link selects a word and opens the pills, and some text, such as my previous message at the top, can't be picked.

From the Inbox, verbatim:

- bug: with the keyboard, a comment on an already commented range is added as a new comment. With the mouse, the existing one opens. Both should edit the existing comment.
- bug: double-clicking a link in a reply does a single-click word selection, and the popup pills misbehave.
- Some text on the page can't be selected like the rest. In the last reply, my message from the previous turn, shown at the top, gets no F hints, and click doesn't select a sentence, though mouse selection works. Points that start with a link don't select the line. Check everything the rest of the page supports, then fix the gaps.

- Done when: F on a commented sentence opens the existing comment, as a click does.
- Done when: a double click on a link opens the editor at the line, and no pills show.
- Done when: click and F work on the previous message at the top, and on points that start with a link, as on the rest of the reply.
- The Done when lines are Claude's drafts.
- Status, 2026-12-03: built and integrated on branch `worktree-agent-a45166353b410cb28`, waiting on the user's manual checks. See `docs/handoff.md`.
