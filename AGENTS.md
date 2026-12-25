# Marginalia: context for coding agents

Personal blog and writing library of SRonaldooo. Live at <https://sronaldooo.github.io>.

This repo is public. Never commit secrets, private drafts or personal details. `draft: true` hides a post from the site, but the file can still be read on GitHub.

## Stack

- Astro 7, static output. No UI framework, no Tailwind, no client-side JavaScript except on the search page.
- Pagefind for search, `@astrojs/rss`, `@astrojs/sitemap`.
- Hosted on GitHub Pages. CI uses Node 24.

## Commands

```
npm install
npm run dev                        # local preview, search does not work here
npm run build                      # astro build, then the Pagefind index
npm run preview                    # serve dist/, search works after a build
```

There are no tests or linters. `npm run build` is the check: it must pass before every push.

## Layout

| Path | What it does |
| --- | --- |
| `src/content/posts/*.md` | Posts. The file name becomes the URL: `/posts/<file-name>/` |
| `src/content.config.ts` | Frontmatter schema |
| `src/site.js` | Site title, tagline and list of topics |
| `src/lib/posts.js` | `getPosts()` (no drafts, newest first), `slug()`, `formatDate()` |
| `src/layouts/Base.astro` | Page shell: head, header, nav, footer |
| `src/pages/posts/[...id].astro` | Post page template |
| `src/components/PostList.astro` | Post list used by the home, topic and tag pages |
| `src/styles.css` | All styles |
| `.github/workflows/deploy.yml` | Build and deploy |

## Publishing

- Every push to `main` deploys the site automatically. Show the owner the change and get a yes before pushing.
- Commits must use the SRonaldooo account. Check `git config user.name` and `git config user.email` first.

## Posts

```markdown
---
title: My title
description: One line about it.
date: 2026-12-31
updated: 2027-01-15   # optional
topic: History        # History, Politics, Tech or Random
tags: [malaysia]
draft: false          # optional
---
```

- Don't repeat the title as an `# H1` in the body. The template adds it.
- Quote a title that contains a colon.
- An unknown topic fails the build. Topics are set in `src/site.js`.

## Design

- Plain and readable: serif text in one 44rem column.
- Colours are CSS variables in `:root`, with a dark version through `prefers-color-scheme`. Use the variables and check both modes.
- Wide tables scroll sideways inside themselves. The page itself must never scroll sideways on a phone.

## Planned features

Ideas from the owner. Nothing here is built yet, so agree on the design first.

**Chapter sidebar for long posts.** Notes for whoever builds it:

- `render(post)` in `[...id].astro` also returns `headings` (`depth`, `slug`, `text`), so no extra package is needed.
- `body` is capped at 44rem, so a sidebar needs a layout change on wide screens. On phones it should collapse, for example into a `<details>` block.
- The test case is `malaysia-economic-history.md`: about 43,000 words, 20 `##` headings and over 100 `###` headings. Showing every heading at once is too much. Consider listing `##` and opening the `###` headings of the current chapter only.
- In that post, "Part 1" and chapter "1." are both `##`, so heading depth alone does not show which chapters belong to which part.
- It also has a handwritten "Contents" list, which would duplicate a sidebar.
- Short posts should not get a sidebar.
- Keep the sidebar outside `data-pagefind-body`, or its text will show up in search results.
- Useful extras: highlight the current section, keyboard access, and `scroll-margin-top` if anything becomes sticky.

## The Malaysia economic history post

`src/content/posts/malaysia-economic-history.md` was drafted with AI and then fact-checked against sources. Keep these rules when editing it:

- **†** marks a figure that has not been checked against a source. Remove it only after opening the source and finding the figure. About 65 were left on 25 December 2026.
- A link next to a claim is the source it was checked against. Never add a citation for something you have not opened.
- Give page numbers for the Malaysia Plans.
- When sources disagree, say so in the text instead of picking one silently.
- Say when a figure is a calculation and not quoted from a source.
- No Wikipedia as a source.
- When a source is checked, update "Sources" at the end, including the "Named in the text but not opened" list.
- Heading text creates the anchor links. If a heading changes, fix the "Contents" list too.
- Some figures appear more than once. Search the whole file before changing one.

Next to check, in order of value:

1. Eighth Malaysia Plan, chapter 5: Sabah and Sarawak's GDP per person in 1995 and 2000 (section 8.7).
2. Eighth Malaysia Plan, chapters 2, 4 and 7: unemployment in 1996–1998 and privatisation counts.
3. First Malaysia Plan, Table 2-3: growth from 1960 to 1965 (section 5.8).
4. Drabble's *An Economic History of Malaysia* (2000) and Kaur's *Economic Change in East Malaysia*: most of the colonial and wartime figures marked †.

The older plans are scans without a text layer, so they need OCR. Read tables from the page image, because OCR often gets digits wrong. The online Malay editions of the Fifth and Seventh Plans leave out the tables.
