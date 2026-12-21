# particlexclimate.com

Static website for Research Overwatch. Cloudflare publishes the `main` branch.

Only website files belong in this repo. It is public, so keep research files, drafts and personal details out of it.

## Layout
- `overwatch.html`: the home page (`_redirects` sends `/` to it)
- `paper/`, `grant/`: one page per Wednesday, plus an index in each folder
- `assets/site.css`: the only stylesheet; colour and fonts are set at the top

There are no other sections.

## Adding a week
1. Copy the newest page in `paper/` and `grant/`, and change the dates (title, description, canonical link, heading) and the content. Paper pages are just the numbered list of six: no dates per paper, no intro line, no "About this list". Grant pages have no intro line or "About this list" either; label each call with `tag go` (green), `tag maybe` (yellow) or `tag nogo` (red).
2. Add the new week at the top of each folder's `index.html`.
3. Update the block between the `THIS WEEK` comments in `overwatch.html`.

Keep the page markup as it is: no extra styles or scripts, no bylines, and nothing personal about applicants on grant pages.
