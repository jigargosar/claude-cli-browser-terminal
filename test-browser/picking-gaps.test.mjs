// #033 picking gaps (docs/tasks/033-picking-gaps.md): F on a commented sentence opens its comment, a double click on a
// link opens the editor with no pills, and the user's message and points that start with a link pick like the rest.
import { describe, expect, test } from "vitest";
import { boxShows, clickText, connectMessages, labelAt, labels, looks, pickShows, turn, useBrowser } from "./harness.mjs";

const ctx = useBrowser();

describe("#033 picking gaps", () => {
  test("F on a commented sentence opens its comment, as a click does; no second comment", async () => {
    const { page, errors } = await ctx.open(connectMessages(turn("a", "Question", "Alpha one is first. Alpha two is second.")));
    try {
      await clickText(page, "Alpha one is first.");
      await pickShows(page);
      await page.keyboard.press("f");
      expect((await looks(page)).comment).toEqual(["Alpha one is first."]);
      await page.keyboard.press("f");
      await page.keyboard.type(await labelAt(page, "Alpha one"));
      await boxShows(page);
      expect(await page.$eval("#comment-box textarea", (t) => t.value)).toBe("fix it");
      expect(await page.$eval("#comment-pick", (p) => p.hidden)).toBe(true);
      await page.keyboard.press("Escape");
      expect((await looks(page)).comment).toEqual(["Alpha one is first."]);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("a double click on a link opens the editor at its line, selects no word and shows no pills or peek", async () => {
    const { page, errors } = await ctx.open(connectMessages(turn("a", "Question", "The wiring lives in web/main.js:12 and nowhere else.")));
    try {
      await page.waitForSelector(".file-ref.ok");
      const { x, y } = await page.$eval(".file-ref.ok", (l) => {
        const r = l.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
      ctx.opened.length = 0;
      await page.mouse.click(x, y, { count: 2 });
      // Past the 250 ms in which a single click waits to peek (web/refs.js).
      await new Promise((r) => setTimeout(r, 400));
      expect(ctx.opened).toEqual([{ path: "web/main.js", line: 12 }]);
      expect(
        await page.evaluate(() => ({
          collapsed: getSelection().isCollapsed,
          pick: document.getElementById("comment-pick").hidden,
          picked: CSS.highlights.get("picked").size,
          peek: document.querySelector(".ref-peek").hidden,
        })),
      ).toEqual({ collapsed: true, pick: true, picked: 0, peek: true });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("click and F pick sentences in the user's message at the top", async () => {
    const items = turn("a", "Please check the prompt sentence. It has two sentences.", "Alpha one is first.");
    const { page, errors } = await ctx.open(connectMessages(items));
    try {
      await clickText(page, "It has two sentences.");
      await pickShows(page);
      expect((await looks(page)).picked).toEqual(["It has two sentences."]);
      await page.keyboard.press("Escape");
      await page.keyboard.press("f");
      await page.keyboard.type(await labelAt(page, "Please check"));
      await pickShows(page);
      expect((await looks(page)).picked).toEqual(["Please check the prompt sentence."]);
      await page.keyboard.press("y");
      expect((await looks(page)).comment).toEqual(["Please check the prompt sentence."]);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("click and F pick a point that starts with a link", async () => {
    const items = turn("a", "Question", "Where things are:\n\n- web/main.js:10 holds the wiring. It grows by one line per module.\n- Nothing else.");
    const { page, errors } = await ctx.open(connectMessages(items));
    try {
      await page.waitForSelector("li .file-ref.ok");
      await clickText(page, "holds the wiring");
      await pickShows(page);
      expect((await looks(page)).picked).toEqual(["web/main.js:10 holds the wiring."]);
      await page.keyboard.press("Escape");
      await page.keyboard.press("f");
      // The sentence's label sits at the point's start, on the link; the link's own label at the link's end.
      expect((await labels(page)).filter((l) => l.link)).toHaveLength(1);
      await page.keyboard.type(await labelAt(page, "web/main.js:10"));
      await pickShows(page);
      expect((await looks(page)).picked).toEqual(["web/main.js:10 holds the wiring."]);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
