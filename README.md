# Bay Area Economic Development Alliance website

The website for bayareaeconomicalliance.com. It is built with Eleventy, a static site generator, and hosted free on GitHub Pages.

| Page | What it does |
|---|---|
| Home | Intro, next events, latest Insights, and a newsletter signup |
| About | Mission, focus areas, values, and the founder bio |
| Events | Upcoming and past events, each with a detail page and an RSVP link to Luma |
| Insights | Blog with six posts per page and topic filters |
| Get involved | Contact form with an optional newsletter opt-in |

- **Forms** save to a Google Sheet through a small Google Apps Script (`apps-script/Code.gs`).
- **Admin panel:** [Pages CMS](https://app.pagescms.org) edits posts, events, the About page and site settings in the browser.

---

## 1. Put the site on GitHub (one time)

1. Create a **public** repository, for example `baea-site`, and upload everything in this folder. GitHub's "uploading an existing file" page accepts drag-and-drop.
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
   The workflow in `.github/workflows/deploy.yml` builds the site on every change. It also rebuilds once a day, so past events drop out of "Upcoming" on their own.
3. Under **Settings → Pages → Custom domain**, enter `bayareaeconomicalliance.com`. Once the DNS check passes, tick **Enforce HTTPS**.

## 2. Point the domain at GitHub (GoDaddy, one time)

1. Under **Domain → DNS → Forwarding**, delete the forward to the Canva site.
2. Under **DNS Records**:
   - Delete any `A` record named `@`, including GoDaddy's "Parked" one.
   - Add four `A` records named `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Set a `CNAME` named `www` to `<github-username>.github.io`.
3. The change takes effect within a few minutes to a few hours.

## 3. Connect the forms to a Google Sheet (one time, about 5 minutes)

1. In Google Drive, create a Google Sheet called **BAEDA website submissions**.
2. In the sheet, choose **Extensions → Apps Script**. Delete what's there, paste in `apps-script/Code.gs`, and save.
   - Optional: put your email in `NOTIFY_EMAIL` to get an email for each new message.
3. Choose **Deploy → New deployment**, click the gear, and pick **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, approve the permissions, and copy the **Web app URL**.
4. Paste the URL into the admin panel under **Site settings → Form endpoint**. You can also edit `src/_data/site.json` directly.

Messages from the "Get involved" page go to the **Messages** tab. Newsletter signups go to the **Newsletter** tab. Duplicate emails are skipped. To send a newsletter, export that tab to Mailchimp, Buttondown or Gmail.

## 4. The admin panel (Pages CMS)

1. Go to **https://app.pagescms.org** and sign in with GitHub.
2. Open the `baea-site` repository. You'll see:
   - **Insights (blog posts):** write a new post, add topics, and save. Tick **Draft** to keep a post hidden until it's ready.
   - **Events:** add the date, venue, time, a one-line summary, the Luma link, and a full description.
   - **About page:** edit the mission, focus areas, values, and the founder's photo and bio.
   - **Site settings:** contact email, LinkedIn, and the form endpoint.
3. Each save publishes automatically within about a minute.

To give someone else access, add them as a collaborator on the GitHub repository.

---

## Before launch
- [ ] Set the real contact email in Site settings. It's currently a placeholder, `hello@bayareaeconomicalliance.com`.
- [ ] Review the focus area descriptions and the Insights posts. The posts are adapted from LinkedIn, and some dates are approximate.
- [ ] Add the next event.

## Working on the code (optional)
```
npm install
npm start        # preview at http://localhost:8080
npm run build    # writes the site to _site/
```
Files: pages are in `src/`, posts in `src/insights/posts/`, events in `src/events/`, styles in `src/assets/style.css`, and layouts in `src/_includes/`.
