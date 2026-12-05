# Icebox

- Bug: sending comments to xterm misfires when a dialog is open.
- Research: how ccw can tell whether a dialog is open in the terminal, or the input box has focus.
- Bug: the reply pane sometimes lags behind the terminal.
- Bug: with the peek open, typing reaches Claude unseen, and Esc interrupts Claude instead of closing the peek. Unverified.
- A pill or key that asks for a re-reply with a named rule applied.
- Links in replies are hard to read: long paths, and every kind looks the same.
- Code blocks look poor. In wrapped blocks the buttons cover the text.
- The top of the reply pane is cluttered.
- Each reply ends with a list of the files it changed, each one a link.
- Improve how replies inline links, through the reply prompt that `server.mjs` passes to claude at start.
- Code review: What is the pragmatic way to do a code review. How to ensure that we can identify riskiest.
- QNB: keyboard navigation across replies. 
