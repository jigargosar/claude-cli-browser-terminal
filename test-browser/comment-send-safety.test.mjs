// #004 comment send safety (docs/tasks/004-comment-send-safety.md): comments survive a new turn, older pages take
// comments, the three comment looks, and /clear.
import { describe, expect, test } from "vitest";
import {
  altKey,
  boxShows,
  clickText,
  connectMessages,
  labelAt,
  looks,
  pickShows,
  prompt,
  sendItems,
  serverSends,
  turn,
  typed,
  useBrowser,
} from "./harness.mjs";

const ctx = useBrowser();
const A = turn("a", "First question", "Alpha one is first. Alpha two is second.\n\nAlpha three is in a new paragraph. Alpha four ends it.");
const B = turn("b", "Second question", "Beta one is first. Beta two is second.");

const ui = (page) =>
  page.evaluate(() => ({
    turn: document.getElementById("turn-label").textContent,
    submit: document.getElementById("comment-submit").hidden ? null : document.getElementById("comment-submit").textContent,
    pill: document.getElementById("turn-pending").hidden ? null : document.getElementById("turn-pending").textContent,
  }));

// A click on the sentence, then a phrase key: the phrase becomes its comment.
const comment = async (page, text, key = "f") => {
  await clickText(page, text);
  await pickShows(page);
  await page.keyboard.press(key);
};

describe("#004 comment send safety", () => {
  test("an unsent comment survives a new turn; Send counts it as older, the pill leads back to it", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      await comment(page, "Alpha one is first.");
      expect(await ui(page)).toEqual({ turn: "Turn 1 of 1", submit: "Send 1 comment · Alt+Enter", pill: null });
      // A dialog answer or a prompt typed in the terminal starts a new turn.
      await sendItems(page, B);
      expect((await looks(page)).comment).toEqual(["Alpha one is first."]);
      expect(await ui(page)).toEqual({
        turn: "Turn 2 of 2",
        submit: "Send 1 comment · Alt+Enter · 1 from older turns",
        pill: "1 unsent · turn 1",
      });
      await page.click("#turn-pending");
      expect((await ui(page)).turn).toBe("Turn 1 of 2");
      // The comment's text shows again, so its range has boxes.
      expect(await page.evaluate(() => [...CSS.highlights.get("comment")][0].getClientRects().length)).toBeGreaterThan(0);
      expect((await ui(page)).pill).toBe(null);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("an older page takes comments: click, F, edit and delete", async () => {
    const { page, errors } = await ctx.open(connectMessages([...A, ...B]));
    try {
      await page.click("#turn-prev");
      expect((await ui(page)).turn).toBe("Turn 1 of 2");
      // Click.
      await comment(page, "Alpha two is second.", "e");
      expect((await looks(page)).comment).toEqual(["Alpha two is second."]);
      expect((await ui(page)).submit).toBe("Send 1 comment · Alt+Enter · 1 from older turns");
      // F labels the older page's sentences; a label picks one.
      await page.keyboard.press("f");
      const label = await labelAt(page, "Alpha three");
      await page.keyboard.type(label);
      await pickShows(page);
      expect((await looks(page)).picked).toEqual(["Alpha three is in a new paragraph."]);
      await page.keyboard.press("Escape");
      // Edit: a click on the comment opens it.
      await clickText(page, "Alpha two is second.");
      await boxShows(page);
      expect(await page.$eval("#comment-box textarea", (t) => t.value)).toBe("explain");
      await page.keyboard.type(" more");
      await page.keyboard.press("Enter");
      await clickText(page, "Alpha two is second.");
      await boxShows(page);
      expect(await page.$eval("#comment-box textarea", (t) => t.value)).toBe("explain more");
      // Delete: an empty save.
      await page.$eval("#comment-box textarea", (t) => t.select());
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Enter");
      expect(await looks(page)).toMatchObject({ comment: [], "comment-sending": [], "comment-sent": [] });
      expect((await ui(page)).submit).toBe(null);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("Send turns comments dashed until the prompt holds them, then faded; an edit makes one unsent again", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      await comment(page, "Alpha one is first.");
      await altKey(page, "Enter");
      expect(await looks(page)).toMatchObject({ comment: [], "comment-sending": ["Alpha one is first."], "comment-sent": [] });
      // xterm sends a paste with CR line ends, then the page sends Enter.
      expect(await typed(page)).toEqual(["1. > Alpha one is first.\r   fix it", "\r"]);
      // Still on its way: Send stays, so a resend includes it.
      expect((await ui(page)).submit).toBe("Send 1 comment · Alt+Enter");
      // A prompt that is not the message, e.g. typed into an open dialog's place, confirms nothing.
      await sendItems(page, [prompt("other-p", "something else")]);
      expect((await looks(page))["comment-sending"]).toEqual(["Alpha one is first."]);
      // The transcript holds the paste: a newline, then the paste tag (docs/tasks/004-comment-send-safety.md).
      await sendItems(page, [prompt("sent-p", '\n<pasted_content id="1">1. > Alpha one is first.\n   fix it</pasted_content>')]);
      expect(await looks(page)).toMatchObject({ comment: [], "comment-sending": [], "comment-sent": ["Alpha one is first."] });
      expect(await ui(page)).toMatchObject({ submit: null, pill: null });
      // Edit the sent comment: unsent again.
      await page.click("#turn-prev");
      await page.click("#turn-prev");
      expect((await ui(page)).turn).toBe("Turn 1 of 3");
      await clickText(page, "Alpha one is first.");
      await boxShows(page);
      await page.keyboard.type(" now");
      await page.keyboard.press("Enter");
      expect(await looks(page)).toMatchObject({ comment: ["Alpha one is first."], "comment-sending": [], "comment-sent": [] });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("/clear clears every comment, on every page", async () => {
    const { page, errors } = await ctx.open(connectMessages([...A, ...B]));
    try {
      await comment(page, "Beta one is first.");
      await page.click("#turn-prev");
      await comment(page, "Alpha one is first.");
      expect((await looks(page)).comment).toHaveLength(2);
      // A new session: server.mjs sends the empty list, then the new session's items one by one.
      await serverSends(page, { t: "items", items: [] });
      await sendItems(page, turn("c", "After clear", "Gamma one is first."));
      expect(await looks(page)).toMatchObject({ comment: [], "comment-sending": [], "comment-sent": [] });
      expect(await ui(page)).toEqual({ turn: "Turn 1 of 1", submit: null, pill: null });
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
