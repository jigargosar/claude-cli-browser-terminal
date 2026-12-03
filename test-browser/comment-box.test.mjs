// Browser test: the comment box always stays inside the viewport (docs/tasks/008-comment-window-size.md).
// The page is built by Vite into a temp folder and served as static files, so server.mjs and claude never start.
// A stub WebSocket, set up before the page's own scripts run, plays what server.mjs sends a new tab, with the
// conversation from fixture.json. The installed Chrome runs headless, driven by Puppeteer over CDP.
import { mkdtemp, readFile, rm } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sirv from "sirv";
import { build } from "vite";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "..");
const WINDOWS = [
  { name: "wide", width: 1600, height: 1000 },
  // Under 1000px wide the panes stack (base.css), and 90vw is less than the box's 560px.
  { name: "narrow", width: 600, height: 900 },
  { name: "short", width: 1400, height: 450 },
];
// Which visible line of the reply gets the click.
const LINES = ["top", "middle", "bottom"];

let outDir = null;
let server = null;
let browser = null;
let url = null;
let messages = null;

beforeAll(async () => {
  const items = JSON.parse(await readFile(path.join(import.meta.dirname, "fixture.json"), "utf8"));
  messages = [
    { t: "settings", settings: {} },
    { t: "items", items },
    { t: "waiting", waiting: false },
  ];
  outDir = await mkdtemp(path.join(tmpdir(), "ccw-browser-test-"));
  await build({ configFile: path.join(ROOT, "vite.config.mjs"), build: { outDir, emptyOutDir: true }, logLevel: "warn" });
  const serve = sirv(outDir);
  server = http.createServer((req, res) => serve(req, res, () => res.writeHead(404).end()));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${server.address().port}/`;
  browser = await puppeteer.launch({ channel: "chrome", headless: true });
}, 120_000);

afterAll(async () => {
  await browser?.close();
  if (server) await new Promise((resolve) => server.close(resolve));
  if (outDir) await rm(outDir, { recursive: true });
});

// Runs in the page, before its scripts. Stands in for the socket to server.mjs (web/socket.js): once open, it sends
// the messages a new tab gets. What the page sends back is kept in window.sentToServer.
const stubSocket = (messages) => {
  window.sentToServer = [];
  window.WebSocket = class {
    readyState = 0;
    constructor() {
      setTimeout(() => {
        this.readyState = 1;
        for (const m of messages) this.onmessage({ data: JSON.stringify(m) });
      });
    }
    send(data) {
      window.sentToServer.push(JSON.parse(data));
    }
  };
};

// Any error on the page fails the test, so a broken page never passes by accident.
const openPage = async ({ width, height }) => {
  const page = await browser.newPage();
  // Under the test's timeout, so a wait that never ends fails with what it waited for.
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.stack ?? String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewport({ width, height });
  await page.evaluateOnNewDocument(stubSocket, messages);
  await page.goto(url);
  await page.waitForSelector("#reply .turn-text p");
  // The new turn crossfades in (views/last.js). Clicks wait until it ends.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => !a.effect?.pseudoElement?.startsWith("::view-transition")),
  );
  return { page, errors };
};

// A point on the text of one visible line of the reply: the top one, the middle one or the bottom one. The reply
// first scrolls its text up to just under the sticky turn status (turn.css), so its lines span the whole pane, and the
// top line has little room above it inside the pane.
const linePoint = (page, which) =>
  page.evaluate((which) => {
    const reply = document.getElementById("reply");
    const view = reply.getBoundingClientRect();
    const status = reply.querySelector(".turn-status");
    const first = () => reply.querySelector(".turn-text p").getClientRects()[0];
    reply.scrollTop += first().top - view.top;
    // Stuck now, so its bottom stays put.
    const top = status.getBoundingClientRect().bottom;
    reply.scrollTop -= top - first().top;
    const lines = [];
    for (const block of reply.querySelectorAll(".turn-text p, .turn-text li")) {
      const range = document.createRange();
      range.selectNodeContents(block);
      for (const r of range.getClientRects()) {
        if (r.width > 0 && r.top >= top && r.bottom <= view.bottom) lines.push(r);
      }
    }
    lines.sort((a, b) => a.top - b.top);
    const line = { top: lines[0], middle: lines[Math.floor(lines.length / 2)], bottom: lines.at(-1) }[which];
    const point = { x: line.left + Math.min(20, line.width / 2), y: line.top + line.height / 2 };
    // Nothing may cover the line, or the click picks nothing.
    const hit = document.elementFromPoint(point.x, point.y);
    if (!hit.closest(".turn-text")) throw new Error(`${which} line at ${point.x},${point.y} is covered by ${hit.outerHTML.slice(0, 120)}`);
    return point;
  }, which);

describe.each(WINDOWS)("$name window, $width x $height", (win) => {
  test.each(LINES)("comment box on the %s line stays inside the viewport", async (which) => {
    const { page, errors } = await openPage(win);
    try {
      const { x, y } = await linePoint(page, which);
      await page.mouse.click(x, y);
      await page.waitForSelector("#comment-pick:not([hidden])", { visible: true });
      await page.click('#comment-pick button[aria-label="Reply"]');
      // views/comments.js shows the box hidden, places it, then focuses its textarea.
      await page.waitForFunction(() => {
        const box = document.getElementById("comment-box");
        return !box.hidden && box.style.visibility === "" && document.activeElement === box.querySelector("textarea");
      });
      const { box, viewport } = await page.evaluate(() => ({
        box: document.getElementById("comment-box").getBoundingClientRect().toJSON(),
        viewport: { width: innerWidth, height: innerHeight },
      }));
      const outside = [
        box.left < 0 && `left edge ${box.left}px past 0`,
        box.top < 0 && `top edge ${box.top}px past 0`,
        box.right > viewport.width && `right edge ${box.right}px past ${viewport.width}`,
        box.bottom > viewport.height && `bottom edge ${box.bottom}px past ${viewport.height}`,
      ].filter(Boolean);
      expect(outside, `clicked at ${Math.round(x)},${Math.round(y)}`).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
