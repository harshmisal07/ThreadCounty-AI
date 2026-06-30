---
name: Blog Named Exports
description: CATEGORY_COLORS must be exported from Blog.jsx for BlogPost.jsx to import; build breaks otherwise.
---

## Rule
`CATEGORY_COLORS` in `src/pages/Blog.jsx` must be declared with `export const`, not a plain `const`.

**Why:** `BlogPost.jsx` uses a named import `{ CATEGORY_COLORS }` from `./Blog`. If it is not exported, Vite build throws `[MISSING_EXPORT]` and the app fails to build.

**How to apply:** Any time you add shared constants to `Blog.jsx` that are also used in `BlogPost.jsx`, export them explicitly.
