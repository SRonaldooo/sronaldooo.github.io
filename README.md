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

Commit to `main` and the site rebuilds by itself.

`draft: true` hides a post from the site, **but the file is still public in this repo**. Keep private drafts on your own computer.

## Preview locally

```
npm install
npm run dev
```

Search only works after `npm run build && npm run preview`.
