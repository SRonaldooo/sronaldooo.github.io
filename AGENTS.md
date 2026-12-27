# Marginalia: context for coding agents

Personal blog and writing library of SRonaldooo. Live at <https://sronaldooo.github.io>.

This repo is public. Never commit secrets, private drafts or personal details. `draft: true` hides a post from the site, but the file can still be read on GitHub.

## Stack

- Astro 7, static output. No UI framework, no Tailwind. Client-side JavaScript only where a feature needs it: the search page and the chapter sidebar.
- Pagefind for search, `@astrojs/rss`, `@astrojs/sitemap`.
- Hosted on GitHub Pages. CI uses Node 24.

## Commands

```
npm ci                             # install exactly what the lockfile lists
npm run dev                        # local preview, search does not work here
npm run build                      # astro build, then the Pagefind index
npm run preview                    # serve dist/, search works after a build

npm run check                      # types
npm test                           # unit tests
npm run check:content              # post files: URL clashes, impossible dates, missing covers
npm run check:drafts               # builds with a temporary draft and looks for leaks, then deletes dist/
npm run check:dist                 # built pages: links, anchors, one H1, canonical URLs (build first)
npm run test:e2e                   # browser and accessibility tests (build first)
npm run check:links                # external links, warnings only (build first)
```

CI runs all of these except `check:links` on every pull request, and they must pass before a merge. `check:links` runs weekly. For browser tests on your own computer, run `npx playwright install chromium` once, or set `PW_CHANNEL=msedge` to use Edge. Stop any running preview first: Astro allows one per project.

## Layout

| Path | What it does |
| --- | --- |
| `src/content/posts/*.md` | Posts. The file name becomes the URL: `/posts/<file-name>/` |
| `src/content.config.ts`, `src/lib/schema.js` | Frontmatter schema |
| `src/lib/content.js` | Slugs, checks across posts, word count, JSON-LD |
| `src/site.js` | Site title, tagline and list of topics |
| `src/lib/posts.js` | `getPosts()` (no drafts, newest first), `slug()`, `formatDate()` |
| `src/layouts/Base.astro` | Page shell: head (canonical and social tags), header, nav, footer |
| `public/` | Favicon, social image, `robots.txt` |
| `scripts/`, `tests/` | The checks above |
| `src/pages/posts/[...id].astro` | Post page template |
| `src/components/PostList.astro` | Post list used by the home, topic and tag pages |
| `src/components/Toc.astro` | Chapter sidebar and its script, for posts with 5 or more `##` headings |
| `src/styles.css` | All styles |
| `.github/workflows/check.yml` | Build each pull request |
| `.github/workflows/deploy.yml` | Build and deploy |

## Publishing

- `main` only changes through pull requests. Work on a branch and open one. Don't merge it until the owner says so.
- Merging into `main` deploys the site automatically. Show the owner the change and get a yes first.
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

# all optional
type: research        # research, essay, guide or note
featured: false
status: developing    # developing, reviewed or archived
language: en
series: Name of series # adds previous/next links, in file-name order
related: [hello]      # file names of published posts
cover: /image.png     # in public/, also used as the social image
---
```

- Don't repeat the title as an `# H1` in the body. The template adds it.
- Quote a title that contains a colon.
- An unknown topic fails the build. Topics are set in `src/site.js`.
- So do blank titles, descriptions or tags, an `updated` earlier than `date`, two tags that would share one URL, and a `related` post that isn't published.
- Don't set `status: reviewed` without evidence of a review.

## Design

- Plain and readable: serif text in one 44rem column.
- Colours are CSS variables in `:root`, with a dark version through `prefers-color-scheme`. Use the variables and check both modes.
- Wide tables scroll sideways inside themselves. The page itself must never scroll sideways on a phone.

## Chapter sidebar

Posts with 5 or more `##` headings get a list of chapters: a sticky sidebar from 62rem wide, a sticky "Contents" bar below that. Don't write a "Contents" list in a post by hand.

- It lists `##` headings, with `###` sections folded underneath. `####` and deeper are left out.
- A `##` that starts "Part 1" and so on is styled as a part, and one that starts "1. " is indented under it.
- The script marks the current section with `aria-current` and opens its chapter. It only closes lists it opened itself.
- The 62rem breakpoint is in both `Toc.astro` and `styles.css`.
- Without JavaScript the list still works, but nothing is highlighted.

## The Malaysia economic history post

`src/content/posts/malaysia-economic-history.md` was drafted with AI and then fact-checked against sources. Keep these rules when editing it:

- **†** marks a figure that has not been checked against a source. Remove it only after opening the source and finding the figure. About 65 were left on 25 December 2026.
- A link next to a claim is the source it was checked against. Never add a citation for something you have not opened.
- Give page numbers for the Malaysia Plans.
- When sources disagree, say so in the text instead of picking one silently.
- Say when a figure is a calculation and not quoted from a source.
- No Wikipedia as a source.
- When a source is checked, update "Sources" at the end, including the "Named in the text but not opened" list.
- Heading text creates the anchor links, so changing a heading breaks links that point to it.
- Some figures appear more than once. Search the whole file before changing one.

Next to check, in order of value:

1. Eighth Malaysia Plan, chapter 5: Sabah and Sarawak's GDP per person in 1995 and 2000 (section 8.7).
2. Eighth Malaysia Plan, chapters 2, 4 and 7: unemployment in 1996–1998 and privatisation counts.
3. First Malaysia Plan, Table 2-3: growth from 1960 to 1965 (section 5.8).
4. Drabble's *An Economic History of Malaysia* (2000) and Kaur's *Economic Change in East Malaysia*: most of the colonial and wartime figures marked †.

The older plans are scans without a text layer, so they need OCR. Read tables from the page image, because OCR often gets digits wrong. The online Malay editions of the Fifth and Seventh Plans leave out the tables.
