# Comment flow today

- Checked in the code on 2026-12-11.
- Related design: `docs/icebox-task-references/comment-delivery.md`.

## From writing a comment to the next page

1. A click on a sentence opens the comment box. A saved comment goes into the comment list in `web/views/comments.js`. The list lives only in page memory.
2. While the list has any comment, `pending()` in `web/views/comments.js` is true.
3. A reload or close asks for permission first: the `beforeunload` listener in `web/views/comments.js`.
4. A new turn that arrives while comments are pending is appended below the current page: `drawLive` in `web/views/last.js`, through `keep`. The page doesn't move, so the comments keep their place.
5. Send pastes all comments into the terminal as one message, then presses Enter: the `send` wiring in `web/main.js`.
6. Right after, `sendAll` in `web/views/comments.js` empties the list. The highlights and the Send button go. Pending is now false.
7. Claude's reply starts a new turn. With nothing pending, `onItem` in `web/main.js` replaces the page and clears the comments.
8. Earlier turns stay reachable with the previous and next buttons, as read-only pages.

## How the merged page is decided

- Pending only means the comment list isn't empty. It doesn't track whether anything was sent.
- A comment stays in the list from the moment it is written until Send.
- When a new turn arrives:
    - After Send, the list is empty. The new turn replaces the page.
    - Without Send, for example after typing in the terminal instead, the list holds the comments. The new turn is appended below them.
- On the merged page, the comments show as highlights on the text they quote: `render` in `web/views/comments.js`.
- So ccw decides on one thing only: whether unsent comments exist.
- Nothing checks whether a sent message reached Claude. Send clears the comments before any confirmation.
