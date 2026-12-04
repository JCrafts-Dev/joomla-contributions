// Shared GitHub access for the build (src/_data/github.js) and the status check
// (scripts/status-diff.mjs). Read-only; a token (GITHUB_TOKEN) only raises the rate limit.

const API = "https://api.github.com";

function headers() {
  const h = { Accept: "application/vnd.github+json", "User-Agent": "joomla-contributions" };
  if (process.env.GITHUB_TOKEN) {
    h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return h;
}

// Status shown on the page, derived from GitHub state and labels.
export function deriveStatus(pr) {
  if (pr.merged) return "merged";
  if (pr.state !== "open") return "closed";
  if (pr.draft) return "draft";
  const labels = pr.labels.map((l) => l.toLowerCase());
  if (labels.includes("rtc")) return "rtc";
  if (labels.includes("updates requested")) return "changes";
  if (labels.includes("conflicting files")) return "conflict";
  return "tests";
}

function slim(d) {
  return {
    number: d.number,
    title: d.title,
    url: d.html_url,
    state: d.state,
    draft: Boolean(d.draft),
    merged: Boolean(d.merged_at),
    base: d.base?.ref ?? "",
    labels: (d.labels ?? []).map((l) => l.name),
  };
}

// fetchJson(url) must return parsed JSON; the build passes a cached fetcher.
export async function loadPullRequests(repo, numbers, fetchJson) {
  const result = {};
  for (const number of numbers) {
    try {
      const pr = slim(await fetchJson(`${API}/repos/${repo}/pulls/${number}`, headers()));
      pr.status = deriveStatus(pr);
      result[number] = pr;
    } catch (error) {
      console.warn(`[github] PR #${number}: ${error.message}`);
      result[number] = { number, status: "unknown", state: "unknown", labels: [] };
    }
  }
  return result;
}

// Open pull requests of the author that are not listed in prs.yml.
export async function findUnlisted(repo, author, listed, fetchJson) {
  try {
    const q = encodeURIComponent(`is:pr is:open author:${author} repo:${repo}`);
    const data = await fetchJson(`${API}/search/issues?q=${q}&per_page=100`, headers());
    return data.items
      .filter((i) => !listed.includes(i.number))
      .map((i) => ({ number: i.number, title: i.title, url: i.html_url }));
  } catch (error) {
    console.warn(`[github] search: ${error.message}`);
    return [];
  }
}

export async function plainFetchJson(url, hdrs) {
  const res = await fetch(url, { headers: hdrs });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.json();
}

export function listedNumbers(prsData) {
  return prsData.groups.flatMap((g) => g.prs.map((p) => p.number));
}
