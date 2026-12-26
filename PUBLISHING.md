# Publishing guide

Static website for Research Overwatch. Cloudflare publishes the `main` branch.

Only website files belong in this repo. It is public, so keep research files, drafts and personal details out of it.

## Layout
- `overwatch.html`: the home page (`_redirects` sends `/` to it)
- `paper/`, `grant/`: one page per Wednesday, plus an index in each folder
- `assets/site.css`: the only stylesheet; colour and fonts are set at the top (home lavender fading to blush, paper pages butter, grant pages sky blue)
- `assets/home.js`: the turning globe on the home page, and the days left on its grants
- `assets/grants.js`: the board on `grant/index.html`. It reads the newest grant page in the list by itself, so there is nothing to update
- `assets/motion.js`: the movement (boxes rise into place as they come into view); every page loads it in its head, and new weeks get it by copying the last one

There are no other sections.

## Adding a week (every Wednesday)
Follow these steps exactly. Pull `main` first, and build on what is there now, never on an older copy.

1. **Paper page:** copy the newest `paper/YYYY-MM-DD.html` to the new date. Change the title, description, canonical link, heading date and the six papers.
   - Six `<li class="it">` items inside `<ol class="papers">`: linked title, then authors and journal. The numbers, the blocks (two rows of three) and their colours appear by themselves.
   - For a preprint, add `<span class="tag">Preprint</span>` at the end of the title, inside the link.
2. **Grant page:** copy the newest `grant/YYYY-MM-DD.html` to the new date. Change the same details and the calls.
   - Sections, in order: Act now, Highlights, Other relevant, Not eligible (NO-GO). Leave out a section with nothing in it.
   - Write deadlines with the day and full month ("15 January 2027", or "Opens 14 January, closes 11 March 2027"), because the grants board reads them.
   - Every call is a box (`<div class="it">` inside `<div class="cards">`), in this order: a `<p class="by">` line with the label and the funder, the linked title, the details, then `<p class="due"><strong>Deadline</strong> ...</p>` last. The colours and columns appear by themselves.
   - Highlights list Fit, Eligibility and Why it might not fit. Other relevant has one short line instead.
   - Act now uses the same boxes as `<li class="it">` items inside `<ol class="now">`, with the title linked to the call like every other box. NO-GO calls are plain items in `<ul class="out">`.
   - "Why it might not fit" gives the real remaining reason, and in Other relevant the short line says what holds a MAYBE back. UKRI and NERC calls state the general rule that the contract must last as long as the grant.
   - Label every call: `<span class="tag go">GO</span>` (green dot), `<span class="tag maybe">MAYBE</span>` (yellow dot) or `<span class="tag nogo">NO-GO</span>` (red dot).
3. **Lists:** add the new week at the top of `paper/index.html` and `grant/index.html`.
   - The newest week must be first: the grants board reads its calls from the first link in `grant/index.html`.
   - In `paper/index.html`, the line under the date just says what the six papers cover.
4. **Home page:** in `overwatch.html`, change only what sits between the four pairs of `THIS WEEK` comments:
   - **Part 1:** the top paper, which is the first paper of the week: its link, and its topic in a few plain words.
   - **Part 2:** the date and its link to the new paper page, then the six papers. The first goes in the large box, the other five in the list. Each has a short plain topic, the linked title, then authors and journal. Keep the `Preprint` tag where there is one.
   - **Part 3:** the calls under Highlights on the new grant page, GO first. Put the deadline in `data-closes="YYYY-MM-DD"` with the short date as the text ("15 January"); the page turns it into days left. For a call with no closing date, leave `data-closes` out and write "Open".
   - **Part 4:** the four weeks before this one, newest first, copied from `paper/index.html`.

## Never add
- The old names "Paper path" and "Grant path": the sections are called "Research papers" and "Research grants", with no weekday in the title
- A joke, intro line or "About this list" on the weekly pages
- Publication dates or weekday headings above the papers
- Bylines, or names of agents, bots or assistants
- Anything personal about the applicant: name, employer, contract, PhD date
- Other sections (ideas, week pages, notebook, Sky Lab, games)
- New styles, scripts, fonts, or edits to `assets/site.css` and `_redirects`
- Any file the website does not need

## Before pushing
Open the new pages next to last week's. They should look the same, with only the content changed, at desktop and phone width. Check the home page and the board on `/grant/` too. A normal week changes five files: two new pages, two indexes and `overwatch.html`.
