# Dr. K. Rajmohan · Portfolio

Live website: https://rajmohan-kalyanasundaram.github.io/portfolio/

## The one rule

**To change anything on the website, use the admin page (easiest) or edit only `data/data.js`.**
Everything else is website code and never needs to be touched.

## Admin page (update from the front end)

Open **https://rajmohan-kalyanasundaram.github.io/portfolio/admin/** (not linked from the site, hidden from search engines).

1. **Connect to GitHub (one time)**: follow the on-screen steps to make a fine-grained token with *Contents: Read and write* for the `portfolio` repository, paste it in, press *Test connection*.
2. Pick a section on the left and edit. Use *+ Add*, *↑ ↓* and *Delete* for lists such as publications and patents.
3. **CV & photo** tab: choose a new PDF (File → Save as PDF in Word first) or a new photo.
4. *Preview* shows your unsaved edits in a new tab. *Save to GitHub* publishes; the live site updates in 1–2 minutes.
5. No token? Use *Download data.js* and upload that file into the `data/` folder on GitHub.

Safety notes: the token stays in your browser only (ticked "remember" = saved on that device, otherwise cleared when the tab closes). Without the token nobody can change your site, even if they find the admin page. If the token is ever lost or shared, delete it in GitHub → Settings → Developer settings and make a new one. Unsaved edits are kept as a draft in your browser if the tab closes.

## What is in this folder

| File | What it is | Do I edit it? |
|---|---|---|
| `admin/` | The admin page (forms that edit `data/data.js`) | No |
| `data/data.js` | **All your content**: name, about, research, publications, patents, experience, education, skills, FDPs, contact, CV link | **Yes — only this** |
| `assets/img/profile.jpg` | Your photo | Replace the file (keep the same name) |
| `assets/resume/Dr_K_Rajmohan_CV.pdf` | Your CV (from the latest resume) | Replace the file (keep the same name) |
| `index.html` | Page shell | No |
| `css/style.css` | Colours, fonts, layout | No |
| `js/app.js` | Builds the page from `data/data.js` | No |
| `404.html` | Page shown for broken links | No |

## How to update your data

Open `data/data.js` in any text editor (Notepad is fine) and:

* **Change text**: edit only what is inside the "quotation marks".
* **Add a publication**: copy one whole `{ ... },` block inside `publications: [ ... ]`, paste it below, change the text. Order does not matter; the site sorts newest first. Use `type: "journal"`, `"conference"` or `"chapter"`.
* **Add a patent / FDP / certification**: same idea, copy one line, paste, edit.
* **Remove something**: delete the whole `{ ... },` block.
* **Hide a section**: make its list empty, for example `patents: [],`.
* **Dates**: write as `"2026-08-18"` (year-month-day). For a current job use `to: null`.
* **Counts** (17 publications, 8 patents, 5 FDPs) update automatically. The "12+ Years of teaching" number and "Teaching experience" line are typed by hand in `stats` and `about.facts`.
* **Phone number**: left blank on purpose so it is not public. Fill `phone: "..."` if you want it shown.
* **New optional sections** (hidden until filled): `metrics` (citations, h-index), `projects` (funded projects and consultancy), `awards`, `memberships`, `service` (reviewer, committee, convener roles) and `talks`. Research IDs (Google Scholar, ORCID, Scopus, Vidwan) go in `person.social`.
* **Teaching section**: fill the `teaching: []` list with courses and a "Courses taught" section appears.

Tip: after editing, open `index.html` in your browser to check. If the page is blank, there is a typing mistake in `data.js` (usually a missing comma or quote).

## Publish on GitHub Pages (free)

1. Open your `portfolio` repository on GitHub.
2. Click **Add file → Upload files** and drag in everything from this folder (keep the folders). Same file names replace the old ones.
3. Click **Commit changes**. The live site refreshes in 1–2 minutes.

Later updates: change `data/data.js` on your computer and upload just that one file, or click the file in GitHub, press the pencil icon, edit and commit.

## Optional

* The link preview used by WhatsApp/LinkedIn is read from the `<head>` of `index.html` (`og:title`, `og:description`). Change those two lines if your title or role changes.
* If the website address ever changes, update it in `index.html` (canonical and `og:url`) and `404.html`.
