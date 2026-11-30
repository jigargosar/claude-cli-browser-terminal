Pain: Navigating links in the peek and the reading pane either doesn't work or requires the mouse.

## Scope

- The reply pane only.
- The peek's own navigation is out: scrolling it, its links, going back, giving it the keys.

## Rules

- Every key is unique within its layer.
- Shift means the secondary action. A plain key does the primary one.
- Labels are lowercase. Only Shift on the last letter counts, so Caps Lock never triggers the secondary action.

## Layers

### Reading: nothing open

- F shows labels, in the current label mode.
- L rotates the label mode: sentences + links, sentences, links, then around again.
    - The mode is saved, so it survives a reload.
    - The turn bar shows it, such as "F: sentences + links".
- Tab and Shift+Tab move through the pane's stops, file links included.
- Enter on a focused link opens the peek. Shift+Enter opens the editor.
- Esc closes the peek.
- Alt+` into the pane lands on a button, never on a link, so the reply doesn't scroll.

### Labels: after F

- A plain last letter does the primary action.
    - A sentence: the pills open.
    - A link: the peek opens.
- Shift on the last letter does the secondary action.
    - A sentence: the comment box opens, skipping the pills.
    - A link: the editor opens at the line.
- F or Esc ends the labels. An open peek stays open.
- Sentence labels are sepia, at the sentence's start. Link labels are blue, at the link's end.
- A label that would overlap another moves right, past it.

### Pills: a sentence is picked

- A pill's letter adds its comment.
- Shift plus the letter adds the comment, then sends all comments.
- Shift+R opens the comment box and sends nothing, since Reply has no text.

## Older pages

- Sentences can't be picked there, so F labels links only, in any mode.

## Walkthroughs

### Peek at a link

- You read a reply that names `web/refs.js:80`.
- Press F. A blue label appears at the end of the link.
- Type it. The peek opens on the left, at that line.

### Edit at a link

- Press F, and type the link's blue label with Shift on the last letter.
- The editor opens at that line, and the peek closes.

### Reach a link with Tab

- Press Tab until the ring is on the link.
- Enter opens the peek. Shift+Enter opens the editor.

### Reply to a sentence at once

- Press F, and type the sentence's sepia label with Shift on the last letter.
- The comment box opens. Write, then Enter saves.

### Quick reply and send

- Pick a sentence, by a click or by its label.
- Press Shift plus a pill's letter, such as Shift+Y.
- "yes/ok" is added and all comments go to claude.

### Fewer labels

- The labels crowd the reply. Press L until the turn bar shows "F: links" or "F: sentences".
- F now labels only those.

## Won't Fix

- Links in code blocks. Never needed so far.

## Sources

- Inbox: "Clicking a markdown link in the peek view should open that file and location in the peek view. Navigation is critical for my workflow."
- #002 Left over, `docs/tasks/002-file-refs.md`: "A click on a line number opens the editor there." and "Select or click a line in the peek to open the editor at that line."
- #021, `docs/tasks/021-edit-in-peek.md`: "Editing the line I see in the peek is cumbersome."
- #019, `docs/tasks/019-quick-response-send.md`: the pills' Shift to send covers its pain.
