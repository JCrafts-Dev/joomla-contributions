import { readFile, writeFile } from "node:fs/promises";
import { transform } from "esbuild";
import { load as loadYaml } from "js-yaml";

export default function (eleventyConfig) {
  eleventyConfig.addDataExtension("yml,yaml", (contents) => loadYaml(contents));

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });

  // Pick the text for the current language from a { de, en } object.
  eleventyConfig.addFilter("t", (value, lang) => {
    if (value && typeof value === "object") {
      return value[lang] ?? value.en ?? "";
    }
    return value ?? "";
  });

  // Groups with only the pull requests that are open on GitHub (or whose
  // status could not be fetched); groups without one are dropped.
  eleventyConfig.addFilter("openGroups", (groups, pulls) =>
    groups
      .map((g) => ({
        ...g,
        prs: g.prs.filter((p) => {
          const gh = pulls[p.number];
          return gh && (gh.state === "open" || gh.status === "unknown");
        }),
      }))
      .filter((g) => g.prs.length > 0),
  );

  // Minify the stylesheet and the script with esbuild after the passthrough copy
  // has written them. The HTML stays as written.
  eleventyConfig.on("eleventy.after", async ({ dir }) => {
    for (const [file, loader] of [
      ["assets/site.css", "css"],
      ["assets/js/site.js", "js"],
    ]) {
      const path = `${dir.output}/${file}`;
      const { code } = await transform(await readFile(path, "utf8"), { loader, minify: true });
      await writeFile(path, code);
    }
  });

  eleventyConfig.addFilter("year", (iso) => String(iso).slice(0, 4));
  eleventyConfig.addFilter("day", (iso) => String(iso).slice(0, 10));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
  };
}
