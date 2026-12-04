import { readFileSync } from "node:fs";
import { load as loadYaml } from "js-yaml";
import Fetch from "@11ty/eleventy-fetch";
import { loadPullRequests, findUnlisted, listedNumbers } from "../_lib/github.js";

// Cached for an hour locally, so `npm start` does not hit the rate limit.
const cachedFetchJson = (url, headers) =>
  Fetch(url, { duration: "1h", type: "json", fetchOptions: { headers } });

export default async function () {
  const site = loadYaml(readFileSync(new URL("./site.yml", import.meta.url), "utf8"));
  const prs = loadYaml(readFileSync(new URL("./prs.yml", import.meta.url), "utf8"));
  const numbers = listedNumbers(prs);

  const pulls = await loadPullRequests(site.repo, numbers, cachedFetchJson);
  const unlisted = await findUnlisted(site.repo, site.github_author, numbers, cachedFetchJson);
  for (const pr of unlisted) {
    console.warn(`[github] open PR not in prs.yml: #${pr.number} ${pr.title}`);
  }

  return { pulls, unlisted, fetched: new Date().toISOString() };
}
