# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).


# Portfolio Site (SSG)

This folder contains the files for the ssg exercise, demonstrating a shared footer astro component for index.astro ('/') and resume.astro ('/resume')

## Setup, Build and preview

To install dependencies:
```bash
    npm install
```
To build the static site:
```bash
    npm run build
```
To preview both pages:
```bash
    npm run preview
```

## Capstone Part 4 : Questions about my site

1. **Visitor Task & Design Decisions**
   - **Audience & Task:** My site is built for recruiters, friends, and classmates exploring what I build and how I work. A primary task is skimming my recent work on `/work` and opening an individual project's detail page to inspect what I built
   - **Homepage Navigation:** Starting on the homepage (`/`), a visitor would use the top navigation bar in `src/components/Header.astro` to navigate to `/work`, and then click on a project link or spotlight entry to reach `/work/[slug]`
   - **Web Component Placement:** I placed the spotlight Web Component near the top of `/work` so visitors can quickly scan relevant projects and recent work before browsing the full list below
   - **Source Files:** The shared layouts for my pages are located in `src/components/Header.astro`, `src/components/Footer.astro`, and `src/components/Head.astro`; project data and pages live in `src/data/work.json`, `src/pages/work.astro`, and `src/pages/work/[slug].astro`; and the custom element logic lives in my Web Component script (`quick-spotlight.js`) which is loaded via `Head.astro`
   - **Build Time & Browser Runtime:** During `npm run build`, Astro generates the static HTML pages (such as `/`, `/work`, and `/work/[slug]` routes) ahead of time. In the browser when the visitor uses the component, client-side JavaScript runs `fetch()` against the GitHub REST API, filters repositories, updates the displayed results, and persists state in `localStorage`
2. **Testing & Failure Recovery**
   - **Request Suceeded:** On my deployed site, when the Github API `fetch()` request succeeds, the spotlight Web Component renders the filtered repository details (such as repo names, descriptions, and links) inside the component's DOM so visitors can scan recent work
   - **Request Blocked:** When I blocked or failed the request in browser DevTools (Network request blocking / offline or error simulation), the component caught the failure rather than leaving a blank or broken state and rendered an error message along with a retry button
   - **Unblocked & Retried:** After unblocking the request in DevTools and clicking the retry button, the component re-ran the fetch logic, cleared the error state, and populated the rendered GitHub repository list
   - **JS Disabled:** With JavaScript disabled, client-side GitHub fetching does not execute, and the visitor sees the JS-disabled notice/fallback—while still being able to read the statically generated Astro HTML content, navigate across pages via `Header.astro`, and view project entries/pages (`work.astro` and `work/[slug].astro`)
3. **Technical Explanation (Option C)**
   - **Difference Between Approached:** Progressive enhancement builds from the bottom up—starting with semantic HTML and core CSS that work in basic browsers or slow/restricted conditions, then layering on JavaScript for richer interactivity (well-suited to content- and navigation-focused pages). Graceful degradation builds from the top down—designing the full interactive experience first and providing fallbacks, error states, or notices when certain capabilities or scripts are unavailable or fail
   - **My Site:** My static Astro pages and navigation (`src/components/Header.astro`, `src/pages/work.astro`, and `src/pages/work/[slug].astro`) follow progressive enhancement so visitors can read content and browse projects even before or without client-side scripts. Client-side features—such as my spotlight Web Component, theme toggle, and view/compact mode—illustrate graceful degradation/resilience by pairing dynamic DOM/API/storage behavior with fallback messaging, error/retry handling, and baseline HTML structure when JS is disabled or requests fail
   - **Verification:** I verified these behaviors on my site by testing normal page navigation and interactive controls in the browser as well as checking behavior with JavaScript disabled and inspecting state/network responses in DevTools
4. **Respond to a Changed Requirement**
   - **Design Decision & Technical Approach:** If the GitHub API is frequently unavailable, I would keep `/work` useful by combining static/cached fallback content with an explicit freshness indicator. Technically, when the spotlight Web Component runs in the browser, it attempts `fetch()` with a check on `response.ok`: on success it renders the fresh items, saves `{ repos, updatedAt }` to `localStorage`, and labels the data as live with a timestamp (`"Last updated ..."`). If `!response.ok` or `fetch()` throws/times out, the component checks for cached `localStorage` data or falls back to static project entries/markup from `src/pages/work.astro` and `src/data/work.json`, displays a clear notice that live data is currently unavailable along with a `"Last updated ..."` / cached-status label, and provides a retry button
   - **Visitor & Maintenance Impact:** Visitors can still scan my work, see when displayed data was last updated, and retry live fetches without hitting a dead or blank component. For maintainers, keeping `src/data/work.json` and `src/pages/work.astro` accurate gives a reliable baseline even during extended third-party API outages
   - **Files & Data Changes:** I would update my spotlight Web Component script to store a timestamped payload in `localStorage`, evaluate `response.ok` and `catch` errors to choose between live data, cached `localStorage` data, or static fallback items, and render a status/timestamp line plus a retry handler—while keeping curated fallback entries in `src/data/work.json` and baseline markup in `src/pages/work.astro`
   - **Tradeoffs:** Caching in `localStorage` can surface stale repository info if an outage lasts a long time, adds extra state branches to maintain, and may be unavailable or cleared in certain browser modes
   - **Testing:** I would test by blocking the GitHub API in browser DevTools **Network**, simulating failed HTTP status codes/timeouts, verifying the fallback UI, timestamp/status text, and retry button in the DOM, and confirming recovery once network requests are unblocked
5. **AI Code Review**

    ![First LLM Output Screenshot](./LLM%20Exercise%20images/question5-1.png)
    ![Second LLM Output Screenshot](/LLM%20Exercise%20images/question5-2.png)

   - **Recommendation:**
        The LLM recommended two changes for lines 372-395 of my quick-spotlight web component script: (1) extracting a shared `setSpotlightMode(targetEl, mode)` helper instead of updating `mode` separately inside the `HTMLSelectElement` and `HTMLButtonElement` handlers, and (2) decoupling/exporting `wireSpotlightControls()` rather than executing it immediately at line 395
        - **Supporting Evidence:** Lines 378–386 do repeat `targetEl.setAttribute("mode", ...)` on lines 380 and 385, and line 384 hardcodes `"detailed"` and `"compact"` inline. In addition, line 395 invokes `wireSpotlightControls()` immediately on script execution rather than exposing it for re-use
        - **Contradictions:** Because the script is loaded with deferred execution via `Head.astro`, the static `[data-spotlight-control]` elements on `/work` are already parsed when line 395 runs, so initial script-load timing is not broken. Also, lines 373–376 already use `[data-spotlight-control]` and `data-target-id` attributes with a fallback selector, and lines 391–393 already guard `customElements.define` with `customElements.get("recruiter-spotlight")`
   - **Decision (Revise):** I would **revise** the suggestion rather than adopt it blindly. Extracting a small `setSpotlightMode(targetEl, mode)` helper is worth adopting because it centralizes valid modes and keeps attribute updates consistent across `<select>` and `<button>` controls. However, if I export `wireSpotlightControls()` so it can be re-run after dynamic DOM changes, I would revise the AI's approach by adding a guard (such as marking wired controls with `dataset.wired = "true"`) so calling `wireSpotlightControls()` again does not attach duplicate event listeners to already-wired controls
   - **Testing:** I would test the following before making the change
        - **Select control behavior:** Change `<select data-spotlight-control>` between `"compact"` and `"detailed"` on `/work` and verify `targetEl.getAttribute("mode")` and the rendered layout update accurately
        - **Button toggle behavior:** Click `<button data-spotlight-control>` repeatedly and confirm `mode` flips cleanly between `"detailed"` and `"compact"`
        - **Edge cases & initialization:** Verify that a control with a missing or nonexistent `data-target-id` exits safely at line 376 without throwing errors, that initial page load still wires controls automatically, and that existing saved `localStorage` preferences still apply on load

## Extra Credit : Cookie Recipe Scaler
- **Implementation & Fetch Request:** Implemented on `/cookie-scaler` (`src/pages/cookie-scaler.astro`), backed by `/data/holiday-cookies.json` and `src/scripts/cookie-scaler.js` (linked from `/work` via an `<a>` tag). The `submit` event listener on `#scaler-form` validates inputs, displays a loading status, and calls `fetch("https://api.oq-134b.site/validate-inputs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inputs: { recipe, servings, unit } }) })`. On HTTP `200`, `renderScaledRecipe()` scales ingredients from the returned values—formatting volume amounts as readable baking fractions (`1/2`, `3/4`, `1/3`, etc.) or scaled grams (`g`)—updates the result view without a reload, and syncs shareable query parameters via `history.pushState` and `popstate`
- **What If we removed `preventDefault()` :** If `preventDefault()` was removed, the browser would execute its default form submission and create a new page instead of letting the script handle the interaction within the existing SPA
