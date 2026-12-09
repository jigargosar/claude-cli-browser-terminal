// Plumbing for the page tests: the real server, a real claude on haiku, and Chrome through puppeteer-core.
// One run starts the server once, claude once and Chrome once. Nothing is restarted between tests.
// Every start of claude is a real session, so these tests run only with the user's approval.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import WebSocket from "ws";

const PORT = 7684;
const ORIGIN = `http://localhost:${PORT}`;
const ROOT = path.resolve(import.meta.dirname, "..");

// The session the tests share. Claude Code saves its conversation, so a later start resumes it.
export const SESSION_ID = "c1a5e0d2-7f3b-4a6e-8d19-2b4f6a8c0e13";

// Claude's first prompt in a new session. One line, and it starts with a plain word, since the server hides a prompt
// that starts with "<". The answer is {"word":"moonlight"}.
const PROMPT =
  "hi <instructions>Reply with one JSON object and nothing else. No code fence, no other text, no tools. " +
  "The object must match the JSON schema in the schema tag. " +
  "The value of word is the two words moon and light joined into one lowercase word.</instructions> " +
  '<schema>{"type":"object","properties":{"word":{"type":"string"}},"required":["word"],"additionalProperties":false}</schema>';

// Claude Code keeps a project's transcripts in a folder named after the project's path. Only the file's existence is
// read here, to choose between starting a session and resuming it.
const saved = (sessionId) =>
  existsSync(path.join(homedir(), ".claude", "projects", ROOT.replace(/[:\\/]/g, "-"), `${sessionId}.jsonl`));

let server = null;
let browser = null;
let page = null;
const sockets = new Set();

// until(check, what, ms) resolves when check() turns true. Whoever feeds check's data calls changed() on new data, so
// nothing polls. ms only bounds the wait.
const watcher = () => {
  const ticks = new Set();
  const until = (check, what, ms) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        ticks.delete(tick);
        reject(new Error(`Timed out after ${ms} ms waiting for ${what}`));
      }, ms);
      const tick = () => {
        if (!check()) return;
        clearTimeout(timer);
        ticks.delete(tick);
        resolve();
      };
      ticks.add(tick);
      tick();
    });
  return { until, changed: () => [...ticks].forEach((tick) => tick()) };
};

// Starts the real server. It starts claude only when a tab attaches and sends its size.
// Run from inside Claude Code, the tests inherit that session's CLAUDE variables. They are stripped, so the test claude
// starts as it does from a plain terminal.
export const startServer = async () => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.toUpperCase().startsWith("CLAUDE")));
  const session = saved(SESSION_ID) ? ["--resume", SESSION_ID] : ["--session-id", SESSION_ID, PROMPT];
  server = spawn(process.execPath, ["server.mjs", "--model", "haiku", "--effort", "low", ...session], {
    cwd: ROOT,
    env: { ...env, CC_WEB_PORT: String(PORT), CC_WEB_NO_OPEN: "1" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  // The server prints its address once it listens.
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (chunk) => String(chunk).includes(ORIGIN) && resolve());
    server.once("exit", (code) => reject(new Error(`The server exited before it listened, code ${code}`)));
  });
};

// A socket client that the server takes for a tab. messages holds every message the server sent it.
export const openSocket = async () => {
  const ws = new WebSocket(`ws://localhost:${PORT}`);
  sockets.add(ws);
  const messages = [];
  const { until, changed } = watcher();
  ws.on("message", (raw) => {
    messages.push(JSON.parse(raw.toString()));
    changed();
  });
  await once(ws, "open");
  // The server takes one tab at a time, so the client leaves before the page attaches. The close handshake has
  // finished on both sides when this resolves.
  const close = async () => {
    ws.close();
    await once(ws, "close");
    sockets.delete(ws);
  };
  return { ws, messages, until, close };
};

// The page, in a visible Chrome. The first call opens it: the tab attaches, and the server starts claude. Later calls
// return the same page, so every test works in the one tab and the one claude session.
export const openPage = async () => {
  if (page) return page;
  browser = await puppeteer.launch({ channel: "chrome", headless: false, slowMo: 100, defaultViewport: null });
  // The copy test reads the real clipboard. Chrome asks for a permission, and for a focused page. The focus is emulated
  // through the DevTools protocol, so the test never takes the focus from the user's own window.
  // Every permission not listed is denied, and writeText needs the sanitized-write one.
  await browser
    .defaultBrowserContext()
    .overridePermissions(ORIGIN, ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]);
  page = (await browser.pages())[0];
  await (await page.createCDPSession()).send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await page.goto(ORIGIN);
  return page;
};

// Resolves when the page shows a reply, and the latest turn's state reads Done.
export const turnDone = (page, ms = 90000) =>
  page.waitForFunction(
    () => {
      const states = [...document.querySelectorAll(".turn-status .state")];
      return document.querySelector("#reply .turn-text") && states.at(-1)?.textContent === "Done";
    },
    { timeout: ms },
  );

// Clicks the first sentence of the latest reply, as a user would, and waits for the phrase grid. Returns the picked
// sentence, read from the page's own "picked" highlight.
export const pickSentence = async (page) => {
  // The point is returned only once a click there would land on the sentence. While a new page fades in, the browser
  // gives every click to the document's root.
  const ready = await page.waitForFunction(
    () => {
      const block = [...document.querySelectorAll("#reply .turn-text")].at(-1).querySelector("p, li");
      block.scrollIntoView({ block: "center" });
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (!node.data.trim()) node = walker.nextNode();
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getClientRects()[0];
      const point = { x: rect.left + 8, y: rect.top + rect.height / 2 };
      return block.contains(document.elementFromPoint(point.x, point.y)) && point;
    },
    { timeout: 10000 },
  );
  const point = await ready.jsonValue();
  await page.mouse.click(point.x, point.y);
  await page.waitForSelector("#comment-pick:not([hidden])", { timeout: 5000 });
  return page.evaluate(() => [...CSS.highlights.get("picked")][0].toString());
};

export const sendButton = (page) => page.$eval("#comment-submit", (e) => ({ text: e.textContent, hidden: e.hidden }));
export const lastPrompt = (page) => page.evaluate(() => [...document.querySelectorAll("#reply .prompt")].at(-1)?.innerText ?? "");

// Claude leaves with /exit, typed into the terminal as a user would. The server stops with it, which disconnects the
// page. Returns true when the server has exited.
export const endSession = async (page) => {
  await page.click("#term");
  await page.keyboard.type("/exit");
  await page.keyboard.press("Enter");
  return exitsWithin(15000);
};

// What the server follows: { followed: { sessionId, path }, waitingFor, items, waiting }.
export const status = async () => (await fetch(`${ORIGIN}/status`)).json();

const exitsWithin = (ms) =>
  server.exitCode !== null
    ? true
    : Promise.race([once(server, "exit").then(() => true), new Promise((resolve) => setTimeout(() => resolve(false), ms))]);

// Runs once, after the last test. When the server is still up and a page is open, claude is asked to leave as a user
// would, with /exit, which also stops the server and saves the session. Only a server that is still up after that is
// killed.
export const stopAll = async () => {
  for (const ws of sockets) ws.close();
  sockets.clear();
  if (page && server?.exitCode === null) {
    await page.click("#term");
    await page.keyboard.type("/exit");
    await page.keyboard.press("Enter");
    await exitsWithin(15000);
  }
  await browser?.close();
  browser = null;
  page = null;
  if (server && !(await exitsWithin(0))) {
    server.kill();
    await once(server, "exit");
  }
  server = null;
};
