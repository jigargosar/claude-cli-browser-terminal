// #034 jump to reply start (docs/tasks/034-jump-to-reply-start.md): Alt+J and the turn bar button scroll the latest
// reply's start to just under the sticky turn status.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { altKey, connectMessages, focused, prompt, sendItems, turn, useBrowser } from "./harness.mjs";

const ctx = useBrowser();
// The long reply from the comment box test, so the reply scrolls.
const fixture = JSON.parse(await readFile(path.join(import.meta.dirname, "fixture.json"), "utf8"));
const LONG = fixture.find((i) => i.kind === "reply").text;

// How far the latest reply's first text is from where the jump puts it: the bottom of the stuck turn status plus the
// status's own bottom margin (views/last.js jumpToReply).
const offBy = (page) =>
  page.evaluate(() => {
    const root = document.querySelector("#reply [data-turn]:not([hidden])");
    const text = root.querySelector(".turn-text").getBoundingClientRect();
    const bar = root.querySelector(".turn-status");
    return text.top - (bar.getBoundingClientRect().bottom + parseFloat(getComputedStyle(bar).marginBottom));
  });
// The jump scrolls smoothly: waits until it lands.
const lands = (page) =>
  page.waitForFunction(() => {
    const root = document.querySelector("#reply [data-turn]:not([hidden])");
    const text = root.querySelector(".turn-text").getBoundingClientRect();
    const bar = root.querySelector(".turn-status");
    return Math.abs(text.top - (bar.getBoundingClientRect().bottom + parseFloat(getComputedStyle(bar).marginBottom))) < 1;
  });
const toBottom = (page) => page.$eval("#reply", (r) => (r.scrollTop = r.scrollHeight));

describe("#034 jump to the latest reply's start", () => {
  test("Alt+J from the terminal lands on the reply's start, and the focus stays in the terminal", async () => {
    const { page, errors } = await ctx.open(connectMessages(turn("a", "Question", LONG)));
    try {
      expect(await focused(page)).toBe("terminal");
      await toBottom(page);
      expect(Math.abs(await offBy(page))).toBeGreaterThan(100);
      await altKey(page, "KeyJ");
      await lands(page);
      expect(await focused(page)).toBe("terminal");
      // xterm never saw the key.
      expect(await page.evaluate(() => window.sentToServer.filter((m) => m.t === "i"))).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("the button follows the latest turn from an older page and lands on its start", async () => {
    const { page, errors } = await ctx.open(connectMessages([...turn("a", "First", "Alpha one."), ...turn("b", "Second", LONG)]));
    try {
      await page.click("#turn-prev");
      expect(await page.$eval("#turn-label", (l) => l.textContent)).toBe("Turn 1 of 2");
      await page.click("#turn-jump");
      expect(await page.$eval("#turn-label", (l) => l.textContent)).toBe("Turn 2 of 2");
      await lands(page);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("while the latest turn has no text yet, the button is dimmed and Alt+J does nothing", async () => {
    const { page, errors } = await ctx.open(connectMessages(turn("a", "First", LONG)));
    try {
      expect(await page.$eval("#turn-jump", (b) => b.disabled)).toBe(false);
      await sendItems(page, [prompt("b-p", "Second, no reply yet")]);
      expect(await page.$eval("#turn-jump", (b) => b.disabled)).toBe(true);
      const before = await page.$eval("#reply", (r) => r.scrollTop);
      await altKey(page, "KeyJ");
      await new Promise((r) => setTimeout(r, 300));
      expect(await page.$eval("#reply", (r) => r.scrollTop)).toBe(before);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
