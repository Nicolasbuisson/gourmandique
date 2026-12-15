# Gourmandique

Storefront for Gourmandique, a bakery. Built on the Vercel Next.js Commerce
template (Next.js App Router, React 19, Shopify Storefront API, Tailwind v4,
GSAP). `README.md` is the template's original and does not describe this
project.

## Where to find things

Read the relevant doc **before** building or restyling anything. These are the
source of truth; don't re-derive their decisions from the code.

- **[PAGE_STRUCTURE.md](PAGE_STRUCTURE.md)** says what each page **is**: the
  route map, the sections on every page in order with their `id`s, the
  section anatomy (container, vertical rhythm), the shared section components
  in `components/sections/`, how copy reaches them (the dictionaries), and how
  `/shop` maps to the template's search route. Read it when adding or changing a page,
  route, or section.
- **[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)** says what things **look like**:
  colour ramps and semantic tokens, typography (`font-display`, `text-h*`),
  radii, shadows, easing, and the light-only decision. Read it when writing any
  `className` or adding a token.

Tokens themselves live in the `@theme` block in
[app/globals.css](app/globals.css); fonts in [app/fonts.ts](app/fonts.ts).

The site is bilingual, English and French. Every page lives under
`app/[lang]/` (`/en/…`, `/fr/…`); [proxy.ts](proxy.ts) redirects unprefixed
URLs, and [lib/i18n.ts](lib/i18n.ts) holds the locale list and the link
helpers. The locale is read where it's needed, never passed down as a prop:
`getLocale()` in server components (via `next/root-params`), `useLocale()` in
client components. The "Languages" section of PAGE_STRUCTURE.md has the details.

## Rules that are easy to get wrong

- Use semantic tokens (`bg-surface`, `text-ink`, `border-line`, `bg-accent` +
  `text-on-accent`). No raw hex, no `text-white`/`bg-white`/`text-black`.
- **No `dark:` variants.** The site is light only, declared via
  `color-scheme: only light`. Don't change that to plain `light`.
- There is no `tailwind.config.js`. New tokens go in `@theme` in `globals.css`.
- Headings: `font-display text-h*`. One `<h1>` per page, in that page's hero.
- Heroes are page-local; don't unify them into one component with variants.
- The footer is rendered once, in the root layout, so don't import it into
  pages. It is revealed from under the page at a set height (`--footer-h`);
  sections above it need no special styling for that.
- **All copy lives in the dictionaries**: [dictionaries/en.json](dictionaries/en.json)
  and [dictionaries/fr.json](dictionaries/fr.json), one key per string, the same
  keys in both. They are the only content files: don't add others (no
  `lib/content/`, no per-page copy modules) and don't hardcode user-facing
  text, alt text or `aria-label`s in components. Server components call
  `getDictionary()` from `dictionaries/` (no argument: it reads the locale
  itself). Client components can't, so the nearest server component passes
  them their strings as props. Nothing imports the JSON directly; the error
  boundary is the one exception, as a client component with no server parent.
  Add every new key to both files in the same change; `en.json` defines the
  shape, and a key missing from `fr.json` fails the build.
- Internal links go through `localizePath(lang, "/shop")` so they keep the
  visitor's language. Never write a bare `href="/shop"`. Get `lang` from
  `getLocale()` or `useLocale()`; don't add a `lang` prop.
- `getLocale()` and `getDictionary()` don't work inside `"use cache"`, server
  actions or route handlers. Read the locale outside and pass it in as an
  argument there (the Shopify functions in `lib/shopify/` are cached).

## Commands

- `pnpm dev` runs the dev server (Turbopack).
- `pnpm build` runs a production build.
- `pnpm test` runs a Prettier check (the only test there is).
- `pnpm prettier` formats the repo.

## Testing in the browser

- **Wedding booking form (`/wedding#booking`), once built:** test it end to
  end in Chrome with Claude in Chrome (`/chrome`, the `claude-in-chrome`
  tools) against `pnpm dev`. Submit it filled in and with fields missing, try a
  date inside the lead time, and check that server-side errors show and that
  the success state replaces the form without navigating away. Do this on both
  `/en/wedding` and `/fr/wedding`. The form's requirements are in the Wedding
  section of PAGE_STRUCTURE.md.

## Keeping the docs current

When a decision in either doc changes, or a "To build" / "open decision" item
in PAGE_STRUCTURE.md gets done, update the doc in the same change.
