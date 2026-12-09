// Page tests, first set: can a test start ccw and claude, and does the reply reach the page?
// Run one test by name: pnpm test:page -t "unknown message type"
import { afterEach, expect, test } from "vitest";
import { ANSWER_WORD, SESSION_ID, cleanup, openPage, openSocket, startServer, status } from "./harness.mjs";

afterEach(cleanup, 40000);

// No claude and no Chrome: claude starts only when a tab sends its size, and this client never does.
test("the server reports an unknown message type and keeps the socket open", { timeout: 30000 }, async () => {
  await startServer();
  const { ws, messages, until } = await openSocket();

  ws.send(JSON.stringify({ t: "zz" }));
  await until(() => messages.some((m) => m.t === "error"), "an error message from the server", 10000);

  expect(messages.find((m) => m.t === "error").stack).toBe("Unknown message type from the page: zz");
  expect(ws.readyState).toBe(ws.OPEN);
});

test("claude's reply reaches the reply pane", { timeout: 150000 }, async () => {
  await startServer();
  const { page } = await openPage();

  await page.waitForFunction((word) => document.getElementById("reply").innerText.includes(word), { timeout: 90000 }, ANSWER_WORD);
  await page.waitForFunction(() => [...document.querySelectorAll(".turn-status .state")].some((e) => e.textContent === "Done"), {
    timeout: 30000,
  });

  expect((await status()).followed.sessionId).toBe(SESSION_ID);
});
