# Automated page tests

- Status: a plan, written on 2026-12-09, not yet reviewed by the user.
- Goal: `pnpm test:page` drives the real page against the real server, with a stand-in for claude.
    - It costs nothing and needs no approval, unlike `pnpm test`, which starts a real claude session.
- `puppeteer-core` is already a dependency. It drives Chrome over CDP.

## Steps

1. Server: one environment variable, `CC_WEB_CLAUDE_STAND_IN`, holds a script path.
    - When it is set, `startClaude` in `server.mjs` spawns node with that script in place of `claude.exe`.
    - This is the only change to the server.
2. Stand-in script.
    - It writes a transcript to a temp folder.
    - It posts `SessionStart` with that path to `CC_WEB_SESSION_URL`, with the same body as `hookScript` in `server.mjs`.
    - It logs every byte it receives to a file, so a test can read what the page sent.
3. Fixture transcript: three hand-written lines, a prompt, a reply and a turn end.
    - The shapes are the ones `knownItemsOf` in `server.mjs` reads.
    - Hand-written, so no real transcript enters the repo.
4. Harness.
    - It starts the server with `CC_WEB_NO_OPEN=1` in a temp folder, so the project's `.ccw-cache` stays untouched.
    - It launches Chrome through `puppeteer-core` with `channel: "chrome"`.
    - It grants the clipboard permissions to the page's origin.
5. Test, send while connected: comment a sentence and click Send.
    - The stand-in's log holds the message and the Enter. The Send button is hidden.
6. Test, copy after a disconnect: comment a sentence and kill the server.
    - The button reads "Copy 1 comment · Alt+Enter".
    - A click fills the clipboard with the message, and the comment stays on the page.
7. Test, unknown message type: a plain `ws` client sends `{"t":"zz"}`.
    - It gets an `error` message back, and the socket stays open.
    - No browser is needed. Claude never starts, since only an `r` message starts it.
8. Scripts: `test:page` with its `test:page:about` entry in `package.json`.
    - The tests live in a folder of their own, since `test:unit` runs everything under `test/`.
    - `test:page` runs `vite build` first, as `pnpm test` does.

## Not verified

- node-pty running node as the stand-in on Windows.
- Chrome sits where `channel: "chrome"` looks. `executablePath` is the fallback.

## From the puppeteer 25.14.0 docs

- With `puppeteer-core`, `launch` needs `executablePath` or `channel`.
- The clipboard needs a permission grant. `overridePermissions` is marked obsolete in favor of `setPermission`.

## Delegation

- Steps 2 to 7 can go to an agent, with Claude reviewing the result.
