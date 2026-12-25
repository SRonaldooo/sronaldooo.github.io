# Marginalia

My personal writing library: <https://sronaldooo.github.io>

## Write a post

Add a `.md` file to `src/content/posts/`. The file name becomes the web address.

```markdown
---
title: My title
description: One line about it.
date: 2026-12-31
topic: History   # History, Politics, Tech or Random
tags: [malaysia]
---

Write here.
```

Open a pull request. Once its checks pass and it is merged into `main`, the site rebuilds by itself.

`draft: true` hides a post from the site, **but the file is still public in this repo**. Keep private drafts on your own computer.

## Preview locally

Needs Node 24.

```
npm ci
npm run dev
```

Search only works after `npm run build && npm run preview`.

Tests and checks are listed in [AGENTS.md](AGENTS.md).

## Search engines

The site has a sitemap (`/sitemap-index.xml`) and `robots.txt`. To ask for indexing and see how it goes:

1. [Google Search Console](https://search.google.com/search-console): add `https://sronaldooo.github.io/` as a "URL prefix" property, verify it, then submit the sitemap.
2. [Bing Webmaster Tools](https://www.bing.com/webmasters): add the site (it can import from Search Console), then submit the sitemap.

Verification uses a file or tag that the service gives you. Put a file in `public/`. Neither step guarantees that a page gets indexed.
