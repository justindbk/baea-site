// Defaults for content files edited in the admin panel, so each Markdown file
// only needs its own fields. Kept here (not in the content folders) so the
// admin panel only sees the Markdown files.
const today = () => new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
const kind = (data) => {
  const p = data.page && data.page.inputPath || "";
  if (/\/events\/[^/]+\.md$/.test(p)) return "event";
  if (/\/insights\/posts\/[^/]+\.md$/.test(p)) return "post";
  return "";
};

export default {
  layout: (data) => ({ event: "event.njk", post: "post.njk" })[kind(data)] || data.layout,
  permalink: (data) => {
    const k = kind(data);
    if (k === "event") return `/events/${data.page.fileSlug}/`;
    if (k === "post") return `/insights/${data.page.fileSlug}/`;
    return data.permalink;
  },
  isPast: (data) => kind(data) === "event" ? data.page.date < today() : false,
};
