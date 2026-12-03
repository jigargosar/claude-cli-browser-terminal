// #028 pane traversal (docs/tasks/028-pane-traversal.md): the focus after a send, and the divider's keys.
import { describe, expect, test } from "vitest";
import { altKey, boxShows, clickText, connectMessages, focused, pickShows, prompt, sendItems, turn, typed, useBrowser } from "./harness.mjs";

const ctx = useBrowser();
const A = turn("a", "Question", "Alpha one is first. Alpha two is second.");

describe("#028 pane traversal", () => {
  test("after a comment send from the box, the focus is on the reply text", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      await clickText(page, "Alpha one is first.");
      await pickShows(page);
      await page.keyboard.press("r");
      await boxShows(page);
      await page.keyboard.type("please");
      await altKey(page, "Enter");
      expect(await typed(page)).toEqual(["1. > Alpha one is first.\r   please", "\r"]);
      expect(await focused(page)).toBe("reply");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("after Shift with a phrase key sends, the focus is on the reply text", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      await clickText(page, "Alpha two is second.");
      await pickShows(page);
      await page.keyboard.down("Shift");
      await page.keyboard.press("KeyY");
      await page.keyboard.up("Shift");
      expect(await typed(page)).toEqual(["1. > Alpha two is second.\r   yes/ok", "\r"]);
      expect(await focused(page)).toBe("reply");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("a prompt typed in the terminal moves the focus to the reply once it arrives", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      expect(await focused(page)).toBe("terminal");
      await page.keyboard.type("hi");
      await page.keyboard.press("Enter");
      expect(await typed(page)).toEqual(["h", "i", "\r"]);
      expect(await focused(page)).toBe("terminal");
      await sendItems(page, [prompt("b-p", "hi")]);
      expect(await focused(page)).toBe("reply");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("keys typed after the Enter keep the focus in the terminal", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      await page.keyboard.type("hi");
      await page.keyboard.press("Enter");
      await page.keyboard.type("n");
      await sendItems(page, [prompt("b-p", "hi")]);
      expect(await focused(page)).toBe("terminal");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("Shift+Tab from the reply focuses the divider; arrows move it and save once released; Esc goes back", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      const split = () =>
        page.evaluate(() => ({
          value: Number(document.getElementById("divider").getAttribute("aria-valuenow")),
          width: document.getElementById("terminal-pane").offsetWidth,
          focus: document.body.dataset.focus,
        }));
      const saved = () => page.evaluate(() => window.sentToServer.filter((m) => m.t === "s").map((m) => m.settings.split));
      // Alt+` into the reply pane: no stop shows, so the reply text gets the focus.
      await altKey(page, "Backquote");
      expect(await focused(page)).toBe("reply");
      await page.keyboard.down("Shift");
      await page.keyboard.press("Tab");
      await page.keyboard.up("Shift");
      expect(await focused(page)).toBe("divider");
      const start = await split();
      expect(start).toMatchObject({ value: 50, focus: "divider" });
      await page.keyboard.down("ArrowRight");
      await page.keyboard.down("ArrowRight", { autoRepeat: true });
      // Held: it moves, but nothing is saved until the key is released.
      expect(await saved()).toEqual([]);
      await page.keyboard.up("ArrowRight");
      const right = await split();
      expect(right.value).toBe(54);
      expect(right.width).toBeGreaterThan(start.width);
      expect(await saved()).toEqual([54]);
      await page.keyboard.press("ArrowLeft");
      expect((await split()).value).toBe(52);
      expect(await saved()).toEqual([54, 52]);
      await page.keyboard.press("Escape");
      expect(await focused(page)).toBe("reply");
      // A click on the divider leaves the focus where it was.
      const box = await page.$eval("#divider", (d) => d.getBoundingClientRect().toJSON());
      await page.mouse.click(box.x + box.width / 2, box.y + 40);
      expect(await focused(page)).toBe("reply");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
