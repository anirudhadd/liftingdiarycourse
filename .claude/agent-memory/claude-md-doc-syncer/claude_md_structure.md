---
name: CLAUDE.md structure and conventions
description: How documentation files are referenced in CLAUDE.md for this project
type: reference
---

## Reference Format

CLAUDE.md uses `@doc/filename.md` directives to reference documentation files from the `/doc` directory.

Example:
```
@AGENTS.md
@doc/datafetching.md
@doc/auth.md
@doc/data-mutations.md
@doc/routing.md
```

## Ordering Convention

Documentation files are listed in the order they are loaded/applied:
1. `@AGENTS.md` (project-wide agent instructions) — listed first
2. `@doc/` files in alphabetical order by filename

## Current Documentation Files

As of 2026-05-10:
- `@doc/auth.md` — authentication via Clerk
- `@doc/data-mutations.md` — server actions, data mutations, validation
- `@doc/datafetching.md` — server components only, data isolation rules

Note: `routing.md` was previously referenced in CLAUDE.md but does not exist in the /doc directory

## How to Add New Files

1. Create the documentation file in `/doc/` directory
2. Add a new line `@doc/newfilename.md` to CLAUDE.md in alphabetical order among the `@doc/` entries
3. Keep `@AGENTS.md` first, then list `@doc/` files alphabetically

