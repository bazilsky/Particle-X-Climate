# particlexclimate.com

Static website for Research Overwatch. Cloudflare Pages publishes the `main` branch.

Only website files belong in this repo. It is public, so keep research files, drafts and personal details out of it.

## Layout
- `overwatch.html`: the home page (`_redirects` serves it at `/`)
- `week/`, `grant/`, `paper/`: one page per Wednesday, plus an index in each folder
- `idea/`, `custom-idea/`, `guess-the-plot*`: archive
- `assets/site.css`: the only shared stylesheet; colour and fonts are set at the top

## Adding a week
1. Copy the newest page in `grant/`, `paper/` and `week/`, and change the dates (title, description, canonical link, heading) and the content.
2. Add the new week at the top of each folder's `index.html`.
3. Update the block between the `THIS WEEK` comments in `overwatch.html`.

Keep the page markup as it is: no extra styles or scripts, no bylines, and nothing personal about applicants on grant pages.
