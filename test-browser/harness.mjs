// Shared setup for the feature tests. Builds the page into a temp folder with Vite, serves it as static files, and
// stands in for server.mjs: a stub WebSocket plays the messages server.mjs would send (see its connection handler and
// itemsOf), and small /refs/* handlers answer the reply's file links. server.mjs and claude never start.
import { mkdtemp, rm } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sirv from "sirv";
import { build } from "vite";
import { afterAll, beforeAll } from "vitest";

export const ROOT = path.resolve(import.meta.dirname, "..");

// Items as server.mjs's knownItemsOf makes them. Each gets a later timestamp, so the page's "latest output" moves on.
let clock = 0;
const at = () => new Date(Date.UTC(2026, 11, 3, 10, 0, 0) + clock++ * 1000).toISOString();
export const prompt = (id, text) => ({ id, kind: "prompt", text, at: at() });
export const reply = (id, text) => ({ id, kind: "reply", text, stopReason: "end_turn", at: at() });
export const turnEnd = (id) => ({ id, kind: "turn_end", durationMs: 5000, at: at() });
// One whole turn: the prompt, Claude's text, its end.
export const turn = (id, promptText, replyText) => [prompt(`${id}-p`, promptText), reply(`${id}-r`, replyText), turnEnd(`${id}-e`)];

// What server.mjs sends a new tab, in its order: project, settings, items, waiting. The screen (o) is left out.
export const connectMessages = (items, { project = null, settings = {} } = {}) => [
  ...(project ? [{ t: "project", project }] : []),
  { t: "settings", settings },
  { t: "items", items },
  { t: "waiting", waiting: false },
];

// Runs in the page, before its scripts. Stands in for the socket to server.mjs (web/socket.js): once open, it sends
// the messages a new tab gets. window.serverSends sends one more later. What the page sends back is kept in
// window.sentToServer.
const stubSocket = (messages) => {
  // Counts the view transitions still running (views/last.js crossfades a new turn), so settle() can wait for them.
  window.transitions = 0;
  const start = document.startViewTransition.bind(document);
  document.startViewTransition = (update) => {
    window.transitions++;
    const transition = start(update);
    transition.finished.finally(() => window.transitions--);
    return transition;
  };
  window.sentToServer = [];
  window.WebSocket = class {
    readyState = 0;
    constructor() {
      window.serverSends = (m) => this.onmessage({ data: JSON.stringify(m) });
      setTimeout(() => {
        this.readyState = 1;
        for (const m of messages) window.serverSends(m);
      });
    }
    send(data) {
      window.sentToServer.push(JSON.parse(data));
    }
  };
};

const readBody = async (req) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  return JSON.parse(body);
};

// The /refs/* endpoints of server.mjs, faked: every reference resolves to itself, a file is a few numbered lines, and
// an open is only recorded.
const refs = (opened) => async (req, res) => {
  if (req.method === "POST" && req.url === "/refs/resolve") {
    const { refs: list } = await readBody(req);
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ resolved: list.map((r) => ({ path: r })) }));
    return true;
  }
  if (req.method === "GET" && req.url.startsWith("/refs/file?")) {
    const text = Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join("\n");
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ text, head: null }));
    return true;
  }
  if (req.method === "POST" && req.url === "/refs/open") {
    opened.push(await readBody(req));
    res.writeHead(204).end();
    return true;
  }
  return false;
};

// Call once per test file, at the top level. Returns the context the tests use: open(), and opened (the /refs/open
// requests so far).
export const useBrowser = () => {
  const ctx = { opened: [] };
  let outDir = null;
  let server = null;
  let browser = null;
  let url = null;

  beforeAll(async () => {
    outDir = await mkdtemp(path.join(tmpdir(), "ccw-browser-test-"));
    await build({ configFile: path.join(ROOT, "vite.config.mjs"), build: { outDir, emptyOutDir: true }, logLevel: "warn" });
    const serve = sirv(outDir);
    const fake = refs(ctx.opened);
    server = http.createServer(async (req, res) => {
      if (await fake(req, res)) return;
      serve(req, res, () => res.writeHead(404).end());
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    url = `http://127.0.0.1:${server.address().port}/`;
    // HEADED=1 shows the Chrome window and slows each step, so a person can watch the test.
    const headed = process.env.HEADED === "1";
    browser = await puppeteer.launch({ channel: "chrome", headless: !headed, slowMo: headed ? 150 : 0 });
  }, 120_000);

  afterAll(async () => {
    await browser?.close();
    if (server) await new Promise((resolve) => server.close(resolve));
    if (outDir) await rm(outDir, { recursive: true });
  });

  // Opens the page with the messages a new tab gets. Any error on the page is collected, so a test can fail on it.
  ctx.open = async (messages, { width = 1600, height = 1000, ready = "#reply [data-turn]:not([hidden]) .turn-text" } = {}) => {
    const page = await browser.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.stack ?? String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.setViewport({ width, height });
    await page.evaluateOnNewDocument(stubSocket, messages);
    // The test files run side by side, each with its own Chrome, so a load can be slow. The ready selector below is
    // what the test waits for.
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    if (ready) await page.waitForSelector(ready);
    await settle(page);
    return { page, errors };
  };
  return ctx;
};

// A new turn crossfades in (views/last.js). Waits until no view transition runs: while one runs, its overlay takes
// every click.
export const settle = (page) => page.waitForFunction(() => window.transitions === 0);

// One more message from the server, then the page settles.
export const serverSends = async (page, ...messages) => {
  for (const m of messages) await page.evaluate((m) => window.serverSends(m), m);
  await settle(page);
};
export const sendItems = (page, items) => serverSends(page, ...items.map((item) => ({ t: "item", item })));

// A point on the start of `text` in the page on view: the reply text or the prompt. The text must sit inside one text
// node. Its block scrolls to the middle first, so the sticky turn status covers nothing.
export const pointOn = (page, text, { offset = 2 } = {}) =>
  page.evaluate(
    (text, offset) => {
      const root = document.querySelector("#reply [data-turn]:not([hidden])");
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const i = node.data.indexOf(text);
        if (i === -1) continue;
        node.parentElement.scrollIntoView({ block: "center", behavior: "instant" });
        const range = document.createRange();
        range.setStart(node, i + offset);
        range.setEnd(node, i + offset + 1);
        const r = range.getClientRects()[0];
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      throw new Error(`"${text}" is not on the page on view`);
    },
    text,
    offset,
  );

// A click on `text` picks its sentence, and the phrase grid shows.
export const clickText = async (page, text) => {
  const { x, y } = await pointOn(page, text);
  await page.mouse.click(x, y);
};
export const pickShows = (page) =>
  page.waitForFunction(() => {
    const pick = document.getElementById("comment-pick");
    return !pick.hidden && pick.style.visibility === "";
  });
export const boxShows = (page) =>
  page.waitForFunction(() => {
    const box = document.getElementById("comment-box");
    return !box.hidden && box.style.visibility === "" && document.activeElement === box.querySelector("textarea");
  });

// The ranges in each comment highlight (views/comments.js), as their text.
export const looks = (page) =>
  page.evaluate(() =>
    Object.fromEntries(
      ["comment", "comment-sending", "comment-sent", "picked"].map((name) => [name, [...CSS.highlights.get(name)].map((r) => r.toString())]),
    ),
  );

// The text typed into the terminal, as the page sent it to the server (t: "i").
export const typed = (page) => page.evaluate(() => window.sentToServer.filter((m) => m.t === "i").map((m) => m.d));

// Alt with one key, as a person presses it.
export const altKey = async (page, key) => {
  await page.keyboard.down("Alt");
  await page.keyboard.press(key);
  await page.keyboard.up("Alt");
};

// Which element has the focus: "terminal", "reply" (the reply text), or its id or tag.
export const focused = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    if (document.getElementById("terminal-pane").contains(a)) return "terminal";
    if (a === document.getElementById("reply")) return "reply";
    return a.id || a.tagName.toLowerCase();
  });

// The labels F shows (views/hints.js): their text and where they start.
export const labels = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".hint:not([hidden])")].map((h) => ({
      label: h.textContent.toLowerCase(),
      link: h.classList.contains("link"),
      left: parseFloat(h.style.left),
      top: parseFloat(h.style.top),
    })),
  );
// The label F put at the start of the sentence that holds `text`, on the page on view.
export const labelAt = async (page, text) => {
  const start = await page.evaluate((text) => {
    const root = document.querySelector("#reply [data-turn]:not([hidden])");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const i = node.data.indexOf(text);
      if (i === -1) continue;
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getClientRects()[0];
      return { left: r.left, top: r.top };
    }
    throw new Error(`"${text}" is not on the page on view`);
  }, text);
  const found = (await labels(page)).find((l) => !l.link && Math.abs(l.left - start.left) < 1 && Math.abs(l.top - start.top) < 1);
  if (!found) throw new Error(`no label at the start of "${text}"`);
  return found.label;
};
