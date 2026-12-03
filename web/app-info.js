// The version label and its panel (index.html): the version, the Unreleased part of CHANGELOG.md and README.md's key
// table, all written in at build time (vite.config.mjs), so an installed copy shows what it was built from.
import info from "virtual:app-info";
import { render } from "./markdown.js";

document.getElementById("app-info-button").textContent = `v${info.version}`;
document.getElementById("app-info-title").textContent = `ccw ${info.version}`;
document.getElementById("app-info-unreleased").innerHTML = info.unreleased
  ? render(info.unreleased)
  : '<p class="empty">No unreleased changes.</p>';
document.getElementById("app-info-keys").innerHTML = render(info.keys);
