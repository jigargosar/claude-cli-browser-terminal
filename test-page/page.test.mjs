// Page tests: the real server, a real claude and the page, for the socket's messages and for comments.
// One run starts the server, claude and Chrome once, and the tests run in order in that one session.
// The copy test comes last, since it ends with claude gone and the server stopped.
// Run one test by name: pnpm test:page -t "unknown message type"
import { afterAll, beforeAll, expect, test } from "vitest";
import {
  SESSION_ID,
  endSession,
  lastPrompt,
  openPage,
  openSocket,
  pickSentence,
  sendButton,
  startServer,
  status,
  stopAll,
  turnDone,
} from "./harness.mjs";

beforeAll(startServer, 30000);
afterAll(stopAll, 40000);

// First, before the page attaches: the server takes one tab at a time, and this client counts as one.
// Claude has not started yet, since only a tab's size starts it, and this client never sends one.
test("the server reports an unknown message type and keeps the socket open", { timeout: 30000 }, async () => {
  const { ws, messages, until, close } = await openSocket();

  ws.send(JSON.stringify({ t: "zz" }));
  await until(() => messages.some((m) => m.t === "error"), "an error message from the server", 10000);

  expect(messages.find((m) => m.t === "error").stack).toBe("Unknown message type from the page: zz");
  expect(ws.readyState).toBe(ws.OPEN);
  await close();
});

test("claude's reply reaches the reply pane", { timeout: 150000 }, async () => {
  const page = await openPage();

  // The session grows with every run, so the latest reply's wording is not fixed. Any finished reply counts.
  await turnDone(page);

  expect(await page.$$eval("#reply .turn-text", (replies) => replies.at(-1).innerText.trim().length)).toBeGreaterThan(0);
  expect((await status()).followed.sessionId).toBe(SESSION_ID);
});

test("a comment sent from the page reaches claude as a prompt", { timeout: 200000 }, async () => {
  const page = await openPage();
  await turnDone(page);
  const before = await lastPrompt(page);

  const sentence = await pickSentence(page);
  await page.click('#comment-pick button[aria-label="Explain"]');
  expect((await sendButton(page)).text).toBe("Send 1 comment · Alt+Enter");
  await page.click("#comment-submit");

  // The new turn's prompt quotes the sentence and carries the comment.
  await page.waitForFunction(
    (before, quote) => {
      const prompt = [...document.querySelectorAll("#reply .prompt")].at(-1)?.innerText ?? "";
      return prompt !== before && prompt.includes(quote) && prompt.includes("explain");
    },
    { timeout: 60000 },
    before,
    sentence.slice(0, 20),
  );
  expect((await sendButton(page)).hidden).toBe(true);
  await turnDone(page);
});

test("after a disconnect, the Send button becomes Copy and the comment stays", { timeout: 200000 }, async () => {
  const page = await openPage();
  await turnDone(page);

  const sentence = await pickSentence(page);
  await page.click('#comment-pick button[aria-label="Explain"]');
  expect((await sendButton(page)).text).toBe("Send 1 comment · Alt+Enter");

  // The disconnect: claude leaves with /exit, and the server stops with it.
  expect(await endSession(page)).toBe(true);
  await page.waitForFunction(() => document.getElementById("comment-submit").textContent === "Copy 1 comment · Alt+Enter", {
    timeout: 20000,
  });

  await page.click("#comment-submit");
  await page.waitForFunction(() => document.getElementById("comment-submit").textContent === "Copied · paste once reconnected", {
    timeout: 5000,
  });
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain(sentence);
  expect(copied).toContain("explain");
  expect((await sendButton(page)).hidden).toBe(false);
});
