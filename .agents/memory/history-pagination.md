---
name: History Infinite Scroll Pagination
description: Correct page state management for IntersectionObserver-based infinite scroll in History.jsx.
---

## Rule
When `loadHistory(reset=true)` runs, set `page` state to `2` (the next page to load), not `1`.
When the IntersectionObserver triggers `loadHistory(reset=false)`, use the current `page` value and then call `setPage(p => p + 1)` only after a successful fetch.

**Why:** If reset sets page to 1 and the observer fires before state updates, the observer load re-fetches page 1 and appends duplicates to the list.

**How to apply:** 
```js
if (reset) {
  setLoading(true);
  setPage(2);  // ← next page after page 1 is loaded
} else {
  setLoadingMore(true);
}
const currentPage = reset ? 1 : page;
// ... fetch ...
if (!reset) setPage(p => p + 1); // advance only on non-reset
```
