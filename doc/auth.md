# Authentication

## Clerk is the Auth Provider

This app uses [Clerk](https://clerk.com/) for authentication. Do **not** implement custom auth logic, session management, JWT handling, or password flows. Clerk owns all of that.

## Middleware — Protect Routes

Route protection is handled in `src/middleware.ts` via `clerkMiddleware`. Every request passes through it automatically (see the `matcher` config). To restrict specific routes to signed-in users, use `createRouteMatcher` inside the middleware — do **not** add auth checks inside layouts.

```ts
// src/middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isProtectedRoute = createRouteMatcher(['/dashboard(.*)'])

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
```

## Getting the User ID in Server Components

Use `auth()` from `@clerk/nextjs/server` inside Server Components and Server Actions. Always redirect if `userId` is null — never render protected content without it.

```ts
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function ProtectedPage() {
  const { userId } = await auth();
  if (!userId) redirect("/login");

  // pass userId into /data helper functions
}
```

- **DO NOT** use `currentUser()` when you only need the ID — `auth()` is cheaper (no network call)
- **DO NOT** read the user ID from URL params, form fields, or cookies — always use `auth()`
- **DO NOT** call `auth()` in Client Components — it only works server-side

## UI Components — Clerk Components in Client Context

Wrap the entire app in `<ClerkProvider>` once, in the root layout. Use Clerk's pre-built components for sign-in/sign-up UI.

```tsx
// src/app/layout.tsx
import { ClerkProvider, SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ClerkProvider>
          <header>
            <Show when="signed-out">
              <SignInButton mode="modal" />
              <SignUpButton mode="modal" />
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </header>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
```

- **DO NOT** nest multiple `<ClerkProvider>` instances
- Use `<Show when="signed-in">` / `<Show when="signed-out">` for conditional UI — do not replicate this logic with `useAuth()` state booleans

## What NOT to Do

- **DO NOT** build custom login/signup pages — use Clerk's hosted pages or modal flows
- **DO NOT** store auth tokens, sessions, or passwords in the database
- **DO NOT** pass `userId` as a prop from client components up to server actions — derive it server-side from `auth()`
- **DO NOT** trust `userId` values from user-supplied input — always get it from `auth()`

Violating the last point is a **security vulnerability** and must never be merged (see also: User Data Isolation in `datafetching.md`).
