# VRK public website review

## What changed

- Replaced conflicting public CSS imports with a single public layout system and retained the dedicated CCTV, timeline and FAQ styles. Removed redundant CCTV rules, decorative radar and watermark, an animated signature handler, wheel smoothing and the long intro delay. Restored native scrolling and kept the optional 3D viewer.
- Applied locally hosted Inter and Noto Sans Devanagari with extra Hindi line height and natural tracking. Headings scale up to 76px in English and 64px in Hindi. Body text scales from approximately 15 to 17.5px. Main sections share a 1280px content width.
- The original Jodhpur photograph now has two smaller WebP sources and responsive preload. Below 1000px the headline follows the photograph. Below 1180px the full navigation switches to a menu and only the language strip stays sticky. Below 640px the WhatsApp shortcut sits by the footer to prevent content overlap.
- Refined the control room, Jodhpur artwork, services, interactive solutions, property categories, process timeline, CCTV, benefits, plans, installation notice, careers, FAQ, contact, footer and both policy pages. The plan selector and cards share the same values used to submit enquiries. The header quote link still goes to Contact. Select Plan opens the enquiry dialog.
- Fixed a tablet title overflow, CCTV label contrast, mobile hero label wrapping, active section order, and Escape handling after the submit button loses focus.

## Browser verification

Chrome via Playwright on Windows, using desktop browser viewport emulation. Both languages were tested at 320, 360, 375, 390, 412, 430, 480, 768, 820, 1024, 1280, 1366, 1440, 1536 and 1920 CSS pixels.

| Check | Result |
| --- | --- |
| Homepage, privacy and terms document widths | No horizontal document overflow on the final run |
| Homepage text and layout elements checked for horizontal overflow | No reported overflow on the final run |
| Annual plan dialog at all widths | Correct ₹36,000 summary, panel within viewport and Escape dismissal |
| Menu below 1180px | Open and Escape tested in both languages |
| Hindi default and language retention on reload | Passed |
| FAQ, solution disclosure, CCTV preview | Exercised at 390 and 1440px in both languages |
| Mobile quote navigation and sticky strip | Contact reached with the language strip at the top |
| Enquiry and plan forms | Empty-form validation and four intercepted submissions across both languages. Six-month selection sent ₹18,000. No live submissions |
| TypeScript, production build and Git whitespace checks | Passed. Vite warns about the on-demand 3D camera chunk |

## Screenshot index

| View | Hindi | English |
| --- | --- | --- |
| Desktop | [1440px](hi1440.png) | [1440px](en1440.png) |
| Tablet | [768px](hi768.png) | [768px](en768.png) |
| Phone | [390px](hi390.png) | [390px](en390.png) |
| Small phone | [320px](hi320.png) | [320px](en320.png) |
| Plans | [Desktop](planshi1440.png) · [Phone](planshi390.png) | [Desktop](plansen1440.png) · [Phone](plansen390.png) |
| Enquiry dialog | [Desktop](modalhi1440.png) · [Phone](modalhi390.png) | [Desktop](modalen1440.png) · [Phone](modalen390.png) |
| Reduced full-page overviews | [Desktop](hi1440.jpg) · [Phone](hi390.jpg) | [Desktop](en1440.jpg) · [Phone](en390.jpg) |

## File inventory

- Public app, markup and language handling in `src/App.tsx`, `src/siteMarkup.ts`, `src/publicWebsite.ts`, `src/i18n.ts`, `src/englishUi.ts` and new `src/securityPlans.ts`.
- Motion and media in `src/BrandIntro.ts`, `src/CameraPreview.tsx`, `src/cctvDemo.ts`, `src/cinemaMotion.ts` and `src/scrollMotion.ts`.
- Layout and assets in `index.html`, `cinema.css`, `cctv-demo.css`, `process-steps.css`, `public/fonts/`, `public/vrk-fonts.css` and the two new `public/hero-cinema/fort-*.webp` files.
- Privacy and terms HTML in both the project root and public directory, plus `public/legal-language.css`.
- Existing uncommitted changes included the replacement hero photograph, three removed Jodhpur variants and the removed HeroCinema component. These were retained. No backend, portal, environment, deployment or project dependency changes.

## Before publication

The privacy text says enquiries only open email and are never submitted or stored. Both forms POST to `/api/enquiries`. The general form uses email as a fallback. The existing wording was preserved pending approval of accurate data-handling information.

No lint script is defined. Lighthouse, physical devices, Safari, Firefox, screen readers, live persistence, external destinations and 3D rendering were not verified. No deployment or push was performed.
