# UI Coding Standards

## Component Library

**All UI components must use shadcn/ui exclusively.**

- No custom components may be created. Every interactive element, layout primitive, form control, feedback indicator, and display widget must be sourced from shadcn/ui.
- If a required component does not yet exist in `src/components/ui/`, install it via the CLI before writing any code that uses it:
  ```bash
  npx shadcn@latest add <component-name>
  ```
- Do not wrap shadcn components in additional abstraction layers. Use them directly at the call site.
- Do not modify files inside `src/components/ui/`. These are managed by the shadcn CLI and will be overwritten on updates.
- Component configuration lives in `components.json`. Style: `radix-nova`, base color: `neutral`, icon library: `lucide`.

## Date Formatting

All date formatting must use **date-fns**. No other date libraries (`moment`, `dayjs`, native `Intl`, etc.) are permitted.

### Required Format

Dates must be displayed in the following format: `Do MMM yyyy`

| Date | Displayed As |
|------|--------------|
| 2025-09-01 | 1st Sep 2025 |
| 2026-08-02 | 2nd Aug 2026 |
| 2024-07-06 | 6th Jul 2024 |
| 2027-01-03 | 3rd Jan 2027 |

### Implementation

```ts
import { format } from "date-fns";

format(date, "do MMM yyyy");
```

This produces ordinal day numbers (`1st`, `2nd`, `3rd`, `4th`, ...) with abbreviated month names and a 4-digit year.

### Rules

- Never format dates inline with string concatenation or `toLocaleDateString`.
- Always pass a `Date` object (not a string) to `format`. Parse strings first with `parseISO` if needed:
  ```ts
  import { format, parseISO } from "date-fns";

  format(parseISO(dateString), "do MMM yyyy");
  ```
