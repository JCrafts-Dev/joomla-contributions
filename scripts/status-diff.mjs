#!/usr/bin/env node
// Compares the current status of the listed pull requests with
// status-snapshot.json and reports what changed.
//
//   npm run status              dry run: print the report, change nothing
//   npm run status -- --write   also update status-snapshot.json
//
// In GitHub Actions (--write --comment) the report is posted as a comment on the
// issue titled "PR-Status" (created if missing) via the gh CLI.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { load as loadYaml } from "js-yaml";
import { loadPullRequests, findUnlisted, plainFetchJson, listedNumbers } from "../src/_lib/github.js";

const args = new Set(process.argv.slice(2));
const root = new URL("../", import.meta.url);
const snapshotFile = new URL("status-snapshot.json", root);
const ISSUE_TITLE = "PR-Status";

const site = loadYaml(readFileSync(new URL("src/_data/site.yml", root), "utf8"));
const prs = loadYaml(readFileSync(new URL("src/_data/prs.yml", root), "utf8"));
const numbers = listedNumbers(prs);

const current = await loadPullRequests(site.repo, numbers, plainFetchJson);
const unlisted = await findUnlisted(site.repo, site.github_author, numbers, plainFetchJson);
const previous = existsSync(snapshotFile) ? JSON.parse(readFileSync(snapshotFile, "utf8")) : {};

// Only these fields count as a change; titles and timestamps do not.
const view = (pr) =>
  pr ? { status: pr.status, labels: [...(pr.labels ?? [])].sort(), base: pr.base ?? "" } : null;

const lines = [];
for (const n of numbers) {
  const before = view(previous[n]);
  const after = view(current[n]);
  if (after.status === "unknown") {
    continue; // fetch failed; keep the old snapshot entry
  }
  if (!before) {
    lines.push(`- #${n}: new in the list, status **${after.status}**`);
    continue;
  }
  const parts = [];
  if (before.status !== after.status) parts.push(`status ${before.status} → **${after.status}**`);
  const added = after.labels.filter((l) => !before.labels.includes(l));
  const removed = before.labels.filter((l) => !after.labels.includes(l));
  if (added.length) parts.push(`label added: ${added.join(", ")}`);
  if (removed.length) parts.push(`label removed: ${removed.join(", ")}`);
  if (before.base !== after.base) parts.push(`base ${before.base} → ${after.base}`);
  if (parts.length) {
    const note = ["merged", "closed"].includes(after.status) ? " (drops off the page)" : "";
    lines.push(`- #${n}: ${parts.join("; ")}${note}`);
  }
}
for (const pr of unlisted) {
  lines.push(`- #${pr.number} is open but missing in prs.yml: [${pr.title}](${pr.url})`);
}

if (!lines.length) {
  console.log("No status changes.");
} else {
  const report = `Status changes (${new Date().toISOString().slice(0, 10)}):\n\n${lines.join("\n")}`;
  console.log(report);
  if (args.has("--comment")) {
    comment(report);
  }
}

if (args.has("--write")) {
  const next = { ...previous };
  for (const n of numbers) {
    if (current[n].status !== "unknown") next[n] = current[n];
  }
  for (const key of Object.keys(next)) {
    if (!numbers.includes(Number(key))) delete next[key];
  }
  writeFileSync(snapshotFile, JSON.stringify(next, null, 2) + "\n");
}

function comment(body) {
  const gh = (...a) => execFileSync("gh", a, { encoding: "utf8" }).trim();
  let issue = gh("issue", "list", "--state", "open", "--search", `"${ISSUE_TITLE}" in:title`, "--json", "number,title", "--jq", `map(select(.title == "${ISSUE_TITLE}")) | .[0].number // empty`);
  if (!issue) {
    const url = gh("issue", "create", "--title", ISSUE_TITLE, "--body", "Status changes of the listed Joomla pull requests, posted by the Pages workflow.");
    issue = url.split("/").pop();
  }
  gh("issue", "comment", issue, "--body", body);
}
