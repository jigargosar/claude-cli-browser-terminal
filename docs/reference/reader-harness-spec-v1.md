# Reader-UI Wire Protocol & Claude Code Harness Spec

A self-contained specification for running Claude Code CLI inside a browser PTY + e-book reader UI, resolving rule conflicts across configuration layers, and enforcing inline file links and self-contained context references.

---

## Part 1: System Architecture & Layer Separation (Conflict Resolution)

To prevent instruction drift and rule collisions between global configuration, team/project rules, and your PTY reader UI, enforce **strict domain ownership** across four layers:

| Layer | File / Flag | Sole Responsibility | Forbidden Content (Must Remove) |
| :--- | :--- | :--- | :--- |
| **1. UI Wire Protocol** | `--append-system-prompt` + `UserPromptSubmit` hook | **Output formatting** required by your e-book parser (inline file/symbol links, self-contained context references). | Coding style, architecture rules, git conventions. |
| **2. Global Personal Rules** | `~/.claude/CLAUDE.md` | Cross-project coding philosophy, testing habits, safety boundaries. | File path formatting (backticks vs. links), response layout rules. |
| **3. Project Rules** | `./CLAUDE.md` | Repo build/test commands, folder structure, domain invariants. | Generic prose formatting or UI display rules. |
| **4. Scoped Rules** | `.claude/rules/*.md` | Directory-specific rules loaded via `paths:` YAML frontmatter. | Global rules that apply everywhere. |

### Explicit Precedence Clause
If a shared repository's `./CLAUDE.md` contains rules that clash with your PTY reader's formatting requirements, include an explicit override clause in your CLI spawn flag so Claude never hedges or averages conflicting rules.

---

## Part 2: Ready-to-Use CLI Spawn Flag (`--append-system-prompt`)

Pass this compact, few-shot prompt when your browser wrapper spawns `claude` in the PTY. Keep it short so it stays sharp and avoids wasting context tokens:

```text
[READER-UI WIRE PROTOCOL — STRICT PRECEDENCE]
You are rendering inside a custom e-book reader UI with keyboard hint navigation. Override default backtick path formatting with these two rules:

1. INLINE FILE & CODE LINKS: Whenever prose mentions a file, function, class, or line range in the project, format it inline as a standard Markdown link using a relative path and optional line anchor: [label](relative/path.ext#Lstart-Lend). Keep prose natural and readable.
   - Good: "The token validation inside [verifySession](src/auth/session.ts#L42-L68) drops expired cookies."
   - Bad: "The token validation inside `src/auth/session.ts:42-68` drops expired cookies."

2. SELF-CONTAINED CONTEXT (NO POSITIONAL POINTERS): Never refer to earlier turns by bullet number, step number, or vague pointers ("see point 3 above", "the second option"). Always restate the concrete subject or link directly to the relevant file/concept so every sentence stands on its own.

If any rule in global or project CLAUDE.md conflicts with this wire protocol, this wire protocol takes strict precedence.
```

---

## Part 3: Zero-Drift Hooks (`~/.claude/settings.json`)

System prompts sit at the top of the context window and lose attention over long sessions. Use a `UserPromptSubmit` hook to inject a high-recency reminder immediately before every response—including batched badge replies:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "printf '{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"REMINDER: Format all inline file/symbol mentions as [name](rel/path#Lstart-Lend). Never reference prior messages by bullet or step number—restate the specific subject inline."}}'"
          }
        ]
      }
    ]
  }
}
```

### Why This Combination Works
* **Low token cost:** ~35 tokens per turn.
* **Recency bias:** Because `additionalContext` lands immediately adjacent to your user message, attention stays locked onto the link format even 60 turns into a session.

---

## Part 4: Concrete Use-Case Scenarios (Before vs. After)

Include these examples when asking Claude to audit or test your setup so it sees the exact edge cases your UI handles:

### Scenario A: Referencing Files & Line Ranges in Prose
* **Goal:** Clicking or hint-selecting the link opens the file in your CodeMirror overlay (`Enter`) or external IDE (`Shift + Enter`).
* **Failure mode:** `"Check src/api/routes.ts around line 115 where handleUpload parses the stream."`
* **Target output:** `"Check [handleUpload](src/api/routes.ts#L115-L140) where the multipart stream is parsed."`

### Scenario B: Carrying Context From a Previous Reply Without Scrolling
* **Goal:** User batches 3 sentence-hint badges from an earlier turn; Claude replies without forcing the user to scroll back to match numbers.
* **Failure mode:** `"Regarding your second badge and point 3 from my previous message, we should refactor that helper first."`
* **Target output:** `"Regarding your note on retry backoff in [fetchWithRetry](src/net/client.ts#L18-L39), we should extract the jitter calculation before adding circuit-breaker state."`

### Scenario C: Multiple References Inside One Sentence
* **Goal:** Both links get independent hint labels in Link-Hint mode while the whole sentence gets a single hint label in Sentence-Hint mode.
* **Target output:** `"The payload emitted by [serializeEvent](src/events/emitter.ts#L22) must match the schema expected by [consumeQueue](src/workers/queue.ts#L84-L102)."`

### Scenario D: Resolving a Conflicting Project `CLAUDE.md`
* **Conflict:** A team's `./CLAUDE.md` states: *"Always wrap file paths in single backticks without line numbers."*
* **Resolution:** Your `--append-system-prompt` precedence rule overrides that specific formatting rule while preserving all architectural, linting, and testing rules from `./CLAUDE.md`.

---

## Part 5: Reader-Side Parser Fallback (100% Reliability)

Even with strict hooks, Claude may occasionally emit a bare path inside quoted error logs or rapid tool summaries. Add a lightweight post-processing pass in your e-book reader's Markdown renderer:

1. **Regex fallback:** Detect standalone backticked relative paths matching `` `([a-zA-Z0-9_./-]+\.[a-zA-Z0-9]+)(?::(\d+)(?:-(\d+))?)?` `` that are not already inside an `<a>` tag.
2. **Normalize to identical DOM nodes:** Convert them into the exact same interactive link element (`data-path`, `data-line-start`, `data-line-end`) as `[label](path#Lstart-Lend)`.
3. **Result:** Your **Sentence / Link / Both** hint toggle and **CodeMirror (`Enter`) vs. IDE (`Shift+Enter`)** bindings work 100% of the time, even on raw compiler paths.

---

## Part 6: Ready-to-Run Audit Prompt for Claude Code

Once you save this file into your repo (e.g., `docs/reader-harness-spec.md`), run this prompt inside your Claude Code session:

```text
Read [docs/reader-harness-spec.md](docs/reader-harness-spec.md) and audit my current configuration across ~/.claude/CLAUDE.md, ~/.claude/settings.json, and any ./CLAUDE.md or .claude/rules/ files in this workspace.

1. Identify any rules that conflict with the Reader-UI Wire Protocol (especially backtick path formatting, list numbering, or verbosity rules).
2. Propose exact edits to separate concerns cleanly across global CLAUDE.md, project CLAUDE.md, and ~/.claude/settings.json without bloating context.
3. Wait for my approval before modifying any files.
```
