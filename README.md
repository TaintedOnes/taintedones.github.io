# Wilson · Chin Wei Song

A portfolio for a senior software developer in Kuala Lumpur. The page follows Wilson’s path from competitive esports to application development, with three project studies, a downloadable résumé and a single-page print layout.

[![Evening skyline and portfolio introduction](docs/desktop.webp)](docs/desktop-complete.webp)

| View | Original | Redesign |
| --- | --- | --- |
| Desktop, 1440 × 900 | [Before](docs/before-desktop.webp) | [After](docs/desktop.webp) · [Full page](docs/desktop-complete.webp) · [Light theme](docs/day.webp) |
| Mobile, 390 × 844 | [Before](docs/before-mobile.webp) | [After](docs/mobile.webp) · [Full page](docs/mobile-complete.webp) |
| Tablet, 768 × 1024 | | [After](docs/tablet.webp) |

## Run locally

Use Node.js 24 LTS and npm. The project declares Node 22.19 or later to cover its development tools. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Stop the development server before using the same port for a production preview.

```sh
npm run build
npm start
```

The homepage is generated at build time. A Next.js server handles responsive image delivery. The site requires no database, analytics service, form processor or API key.

## Navigate

- Press **Ctrl+K** or **⌘K**. Type a section or action, select with the arrow keys, confirm with Enter and dismiss with Escape.
- Choose the sun or moon to switch between the evening and morning skyline. Only the preference is stored locally. The clock always uses Kuala Lumpur time.
- Open a timeline entry or use the role totals to jump to software or esports. Expand Education to see all three qualifications.
- Filter projects and open **Case study**. Select the preview for a larger view. The mining gallery supports arrow keys and Escape. The skills groups link back to relevant work.
- **Download resume** returns the supplied PDF. **Print resume** in the command palette or the browser’s print command produces a concise version based on the site data. For the tested layout, use A4, 100% scale and no browser headers or footers.
- Contact links open email, phone, WhatsApp, LinkedIn or GitHub. The portfolio collects no form submissions.

## Update the site

| File | Purpose |
| --- | --- |
| [src/data/profile.ts](src/data/profile.ts) | Identity, professional introduction, navigation, timezone, contacts and download path |
| [src/data/career.ts](src/data/career.ts) | Jobs, qualifications, technical skills and related links |
| [src/data/projects.ts](src/data/projects.ts) | Case studies, real previews, optional demo and repository URLs |
| [src/app/site.ts](src/app/site.ts) | Site origin, title, description and Person data |
| [src/app/globals.css](src/app/globals.css) | Typography, theme tokens and motion preferences |
| [src/app/hero.css](src/app/hero.css), [sections.css](src/app/sections.css), [print.css](src/app/print.css) | Responsive layout, interaction styles and the print view |
| [docs/artwork.md](docs/artwork.md) | Image generation prompts and theme assets |

Keep `public/assets/Resume.pdf` capitalized when replacing it. The PDF is independent of the typed content. The existing `#hero`, `#about`, `#resume`, `#portfolio`, `#skills` and `#contact` links remain valid. When reordering roles, check the skills links to numbered role anchors. When adding a project, use its own screenshots or photos and provide descriptive alt text. Check the print preview after changing content.

## Technical choices

[Next.js 16 App Router](https://nextjs.org/docs/app/getting-started/server-and-client-components) prerenders the page and keeps most markup in Server Components. [React 19](https://react.dev/versions) handles local interactions. The full-size gallery loads on demand. Fonts are bundled locally, and [Lucide](https://lucide.dev/guide/react) provides individual interface icons. Native links and disclosures keep work history, projects, contact links and the PDF usable without JavaScript.

CSS handles the layout, transitions, timeline and progress indicator. CSS scroll timelines and the View Transition API are enhancements on supporting browsers. The site respects reduced motion and retains normal browser scrolling. The [Next.js ESLint guide](https://nextjs.org/docs/app/api-reference/config/eslint) describes the TypeScript 7 compiler alias and the TypeScript 6 API used by the linter. Some ESLint plugins still declare older peer ranges, so npm can print peer warnings with ESLint 10.

## Verify changes

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm test
npm audit
```

Playwright starts or reuses a local production server on port 39761. Set `TEST_URL` to test another local server. To use installed Chrome or Edge instead of the bundled browser, set `PLAYWRIGHT_CHANNEL` to `chrome` or `msedge`. For example, use `$env:PLAYWRIGHT_CHANNEL = 'chrome'` in PowerShell.

The seven [browser tests](tests/portfolio.spec.ts) exercise keyboard navigation, focus return, filtering, links, downloads, image decoding, metadata, mobile navigation, themes, motion and no-JavaScript behaviour. They run axe accessibility checks on both themes and the command dialog. The tests passed in Chrome and Edge at the time of redesign. Test widths range from 320 to 2560 CSS pixels.

### Production measurements

Lighthouse 13.9.1 ran against the local production build in headless Chrome with simulated throttling. These are single-run lab measurements. Actual visitors’ devices, hosting and network latency will affect the results. [Measurement summary](docs/lighthouse.json)

| Preset | Performance | Accessibility | Best practices | SEO | LCP | Blocking time | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 100 | 2.48 s | 26 ms | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.80 s | 0 ms | 0 |

With the production preview running, repeat the audits using Chrome.

```sh
npx lighthouse@13.9.1 http://localhost:3000/ --only-categories=performance,accessibility,best-practices,seo --output-path=./mobile.html
npx lighthouse@13.9.1 http://localhost:3000/ --preset=desktop --only-categories=performance,accessibility,best-practices,seo --output-path=./desktop.html
```

## Deploy when ready

1. Review all public files, contact information and the résumé. Everything in `public/` is served directly. Keep account screenshots, credentials and private files out of both the build and Git.
2. Set `SITE_URL` to the actual HTTPS origin **before building**. The canonical URL, sitemap, robots file, social cards and structured data use this value. The fallback is `VERCEL_PROJECT_PRODUCTION_URL` on Vercel, then `http://localhost:3000` for local development.
3. On Vercel, import the reviewed repository, choose Next.js, select Node 24, set the environment variable and use `npm ci` and `npm run build`. On a Node host, run the same commands and start the application with `npm start` behind HTTPS. The runtime needs the Next.js server and image optimizer.
4. Check the production domain, `/sitemap.xml`, `/robots.txt`, social image, résumé download and external profiles. Rebuild after changing the canonical domain.

Based on the original React résumé template. See [LICENSE](LICENSE) for attribution.
