# Automated page tests

- Problem: a page fix is checked only by hand.
- Solution: `pnpm test:page` drives the real page, the real server and a real claude through `puppeteer-core`.
- One phase at a time. Every decision in a phase needs the user's approval.

## Phase 1: one reply reaches the page

- Problem: nothing proves that a test can start ccw, prompt claude, and see the reply in the reply pane.
- Solution: one test, in a visible Chrome, slowed down so the user can watch.
    1. Start `node server.mjs --model haiku --effort low --session-id <uuid>` with `CC_WEB_NO_OPEN=1` and a fixed port(whic how, dont write crap plan)
    2. Launch Chrome with `headless: false` and `slowMo: 250`, and open the page.
    3. Click the terminal, type the prompt, press Enter.
    4. Wait for the reply pane to show the expected text.
- Waiting: only `puppeteer-core`'s own waiting, such as `waitForSelector`, on elements marked with `data-testid`. No sleeps.
- Prompt, one line: `Test. <instruction>Output exactly the content of the output tag. No other text. No tools.</instruction> <output>Alpha one is here. Beta two is here.</output>` (what bs, hear? explain)
    - The test compares the reply pane's text with the content of `<output>`.
    - The prompt starts with a plain word, since the server hides a prompt that starts with `<`.
- Session id: (save file??) claude saves every session as a file, and `/resume` lists them all. An explicit id tells the test's session apart from the user's.
- Done when: one run passes while the user watches. No further runs before that.
- Open problems:
    - The global rules say a session started from inside another claude session writes no transcript file. The reply pane reads only that file.
    - No element on the page tells when claude is ready for typing.
    - Not verified: what claude does when the session id already exists.
- Choices by Claude, not yet approved by the user:
    - `data-testid` on the terminal and the reply, a small change to `web/index.html`.
    - The prompt's structure.
    - Port 7683 for the test server, since the `test` script uses 7682.
    - `slowMo: 250`, the value from puppeteer's own example.
    - One fixed UUID kept in the test file, against a new UUID on every run.
