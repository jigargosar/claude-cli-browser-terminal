// Runs as claude's SessionStart and Stop hooks, set up in server.mjs.
// - SessionStart: prints the reply rules, which claude code adds to claude's context.
// - Stop: checks the finished reply's file references. Claude gets one chance to correct them.
// Only what can be checked against the disk is checked. A whole-file link that should name lines passes.
import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { text } from "node:stream/consumers";
import { globbySync } from "globby";
import { marked } from "marked";
import { REF } from "./file-ref-pattern.mjs";
import { REPLY_RULES } from "./reply-rules.mjs";

const input = JSON.parse(await text(process.stdin));

const isFile = (abs) => statSync(abs, { throwIfNoEntry: false })?.isFile() ?? false;

// Like resolveRef in server.mjs: a path from the folder, else a name that ends exactly one project path.
let projectFiles = null;
const findFile = (ref) => {
  const abs = path.resolve(input.cwd, ref.replace(/^~(?=[\\/])/, homedir()));
  if (isFile(abs)) return abs;
  projectFiles ??= globbySync("**", { cwd: input.cwd, gitignore: true, dot: true, ignore: [".git/**"] });
  const tail = ref.replaceAll("\\", "/").replace(/^\.\//, "");
  const hits = projectFiles.filter((f) => f.endsWith(`/${tail}`));
  return hits.length === 1 ? path.join(input.cwd, hits[0]) : null;
};

const linkProblem = (href) => {
  const m = [...href.matchAll(REF)][0];
  // A web link, or a target that is no file reference.
  if (m?.[0] !== href) return null;
  const file = findFile(m[1]);
  if (!file) return `The link target ${href} is not a file.`;
  const last = Number(m[3] ?? m[2] ?? 0);
  const count = readFileSync(file, "utf8").split("\n").length;
  return last > count ? `The link target ${href} is past the end of the file, which has ${count} lines.` : null;
};

const problemsOf = (reply) => {
  const problems = new Set();
  const skipped = new Set();
  marked.walkTokens(marked.lexer(reply), (token) => {
    if (skipped.has(token)) return;
    // Link text is linked already. A block quote is someone else's words.
    if (token.type === "link" || token.type === "blockquote" || token.type === "image") {
      marked.walkTokens(token.tokens ?? [], (inner) => skipped.add(inner));
      if (token.type === "link") problems.add(linkProblem(token.href));
      return;
    }
    if (token.tokens || (token.type !== "text" && token.type !== "codespan")) return;
    for (const m of token.text.matchAll(REF)) {
      // Inline code with more than the path is a command or code, not a reference.
      if (token.type === "codespan" && m[0] !== token.text) continue;
      if (findFile(m[1])) problems.add(`${m[0]} is not a link.`);
    }
  });
  problems.delete(null);
  return [...problems];
};

if (input.hook_event_name === "SessionStart") process.stdout.write(REPLY_RULES);

// stop_hook_active: claude is already correcting, so a second miss goes through instead of looping.
if (input.hook_event_name === "Stop" && !input.stop_hook_active) {
  const problems = problemsOf(input.last_assistant_message ?? "");
  if (problems.length) {
    const reason = `<reply-check-failed>
<problems>
${problems.map((p) => `- ${p}`).join("\n")}
</problems>
<what-to-do>
Send the whole reply again with these references corrected, and nothing else changed.
Each file reference is an inline link whose text is a few words of the sentence, and whose target names the lines the sentence is about.
Don't mention this check.
</what-to-do>
</reply-check-failed>`;
    process.stdout.write(JSON.stringify({ decision: "block", reason }));
  }
}
