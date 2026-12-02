// Eleventy builds the site from /src into /_site.
// GitHub Actions runs this on every change (see .github/workflows/deploy.yml).

import { HtmlBasePlugin } from "@11ty/eleventy";

const slugify = (s) =>
  String(s).toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const toDate = (d) => (d instanceof Date ? d : new Date(d));

export default function (eleventyConfig) {
  // Rewrites /links for the github.io address (/baea-site/) until the custom domain is live.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy("src/CNAME");

  // ---------- Collections ----------
  eleventyConfig.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/insights/posts/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  // "Today" is the build date; the site rebuilds daily so events move from
  // upcoming to past on their own.
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");

  const allEvents = (api) =>
    api.getFilteredByGlob("src/events/*.md").filter((e) => !e.data.draft);

  eleventyConfig.addCollection("upcomingEvents", (api) =>
    allEvents(api).filter((e) => e.date >= today).sort((a, b) => a.date - b.date)
  );
  eleventyConfig.addCollection("pastEvents", (api) =>
    allEvents(api).filter((e) => e.date < today).sort((a, b) => b.date - a.date)
  );

  // One entry per tag, with its posts, for the tag filter pages.
  eleventyConfig.addCollection("postTags", (api) => {
    const map = new Map();
    api.getFilteredByGlob("src/insights/posts/*.md")
      .filter((p) => !p.data.draft)
      .sort((a, b) => b.date - a.date)
      .forEach((p) => (p.data.topics || []).forEach((t) => {
        if (!map.has(t)) map.set(t, []);
        map.get(t).push(p);
      }));
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, posts]) => ({ name, slug: slugify(name), posts }));
  });

  // ---------- Filters ----------
  eleventyConfig.addFilter("slug", slugify);
  eleventyConfig.addFilter("longDate", (d) =>
    toDate(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }));
  eleventyConfig.addFilter("shortDate", (d) =>
    toDate(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }));
  eleventyConfig.addFilter("weekday", (d) =>
    toDate(d).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" }));
  eleventyConfig.addFilter("year", (d) => toDate(d).getUTCFullYear());
  eleventyConfig.addFilter("isoDate", (d) => toDate(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("readingTime", (html) =>
    Math.max(1, Math.round(String(html).replace(/<[^>]+>/g, " ").split(/\s+/).length / 220)));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
