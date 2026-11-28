# Check: how references resolve, 2026-11-28

- Sent to the running ccw server, `POST /refs/resolve` on port 53938, project root `claude-cli-browser-terminal`.
- Read-only. The server only checks whether files exist.
- Not checked in the browser.

| Sent | Resolved to | Note |
|:--|:--|:--|
| `web/refs.js` | `web/refs.js` | Path from the root. |
| `refs.js` | `web/refs.js` | Bare name, the only file ending with it. |
| `docs/old/015-reference-context.md` | nothing | A path that doesn't exist stays plain, even when its file name exists elsewhere. |
| `docs/tasks/006-self-sufficient-replies.md` | nothing | Deleted file stays plain. |
| `015-reference-context.md` | `docs/tasks/015-reference-context.md` | Bare name, unique. |
| `tasks/015-reference-context.md` | `docs/tasks/015-reference-context.md` | Partial path, unique ending. |
| `CLAUDE.md` | `CLAUDE.md` | Wrong file risk: always the project's, never the global one. |
| `README.md` | `README.md` | Wrong file risk: the root one wins, though other `README.md` files exist under `docs/`. |
| `main.js` | `web/main.js` | Bare name, unique. |
| `~/.claude/CLAUDE.md` | `C:/Users/jigar/.claude/CLAUDE.md` | Outside the project, opens. |
| `C:/Users/jigar/.claude/CLAUDE.md` | `C:/Users/jigar/.claude/CLAUDE.md` | Outside the project, opens. |
| `../CLAUDE.md` | outside, no file | Stays plain. |
| `docs/tasks` | nothing | Folder stays plain. |

## Findings

- A link opens the wrong file when a reply writes a bare name and a file of that name sits at the project root, such as `CLAUDE.md` or `README.md`.
- A path with folders that doesn't exist never links. The fallback matches the whole written path as an ending, not just the file name.
