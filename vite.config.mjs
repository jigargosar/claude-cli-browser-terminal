import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lexer } from "marked";
import { defineConfig } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));
const files = {
  pkg: path.join(here, "package.json"),
  changelog: path.join(here, "CHANGELOG.md"),
  readme: path.join(here, "README.md"),
};

// The tokens of a markdown file's "## <title>" section, up to the next heading of level 2 or higher. A missing section
// fails the build, so the page never ships without it.
const section = (file, title) => {
  const tokens = lexer(readFileSync(file, "utf8"));
  const start = tokens.findIndex((t) => t.type === "heading" && t.depth === 2 && title.test(t.text));
  if (start < 0) throw new Error(`${path.basename(file)} has no "## ${title.source}" section`);
  const end = tokens.findIndex((t, i) => i > start && t.type === "heading" && t.depth <= 2);
  return tokens.slice(start + 1, end < 0 ? undefined : end);
};

// "virtual:app-info": what this build was made from, for the version label and its panel (web/app-info.js). Read at
// build time, so an installed copy shows its own version, its Unreleased notes and its keys. The keys come from
// README.md's key table, its one source.
const appInfo = () => {
  const id = "virtual:app-info";
  return {
    name: "app-info",
    resolveId: (source) => (source === id ? `\0${id}` : null),
    load(resolved) {
      if (resolved !== `\0${id}`) return null;
      // pnpm watch rebuilds when one of these changes, not only on changes in web/.
      for (const file of Object.values(files)) this.addWatchFile(file);
      const { version } = JSON.parse(readFileSync(files.pkg, "utf8"));
      const unreleased = section(files.changelog, /^\[?Unreleased\]?$/)
        .map((t) => t.raw)
        .join("")
        .trim();
      const keys = section(files.readme, /^Keys$/).find((t) => t.type === "table");
      if (!keys) throw new Error('README.md has no table in its "## Keys" section');
      return `export default ${JSON.stringify({ version, unreleased, keys: keys.raw.trim() })};`;
    },
  };
};

// Builds web/ with its browser libraries into dist/, which server.mjs serves.
export default defineConfig({
  root: "web",
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [appInfo()],
});
