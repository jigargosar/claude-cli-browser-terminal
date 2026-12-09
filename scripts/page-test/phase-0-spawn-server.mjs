// Phase 0 of docs/icebox-task-references/automated-page-tests.md.
// Run it from a plain terminal, in any folder: node scripts/page-test/phase-0-spawn-server.mjs
// It starts one ccw server, which opens a tab in the browser. Claude starts when the tab attaches, and answers PROMPT.
// Ctrl+C stops the server, and claude with it.
import { spawn } from "node:child_process";

// One line, so no newline has to survive the command line. It starts with a plain word, since the server hides a
// prompt that starts with "<". The instructions are XML, and the reply is JSON that matches the schema.
const PROMPT =
  "hi " +
  "<instructions>Reply with one JSON object and nothing else. No code fence, no other text, no tools. " +
  "The object must match the JSON schema in the schema tag.</instructions> " +
  '<schema>{"type":"object","properties":{"received":{"const":"hi"},"reply":{"type":"string"}},' +
  '"required":["received","reply"],"additionalProperties":false}</schema>';

// The server passes every argument on to claude. The last one is claude's first prompt.
const server = spawn(
  process.execPath,
  ["server.mjs", "--model", "haiku", "--effort", "low", "--session-id", "7b0e6f4a-3c1d-4e8a-9f52-1a6c0d2e8b47", PROMPT],
  {
    // The repo's folder: claude runs there, and the server finds dist/ there.
    cwd: `${import.meta.dirname}/../..`,
    stdio: "inherit",
    // A fixed port, so Claude can ask this server which transcript it follows: GET http://localhost:7683/status
    env: { ...process.env, CC_WEB_PORT: "7683" },
  },
);
server.on("exit", (code) => process.exit(code ?? 1));
