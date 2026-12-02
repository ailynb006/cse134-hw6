<<<<<<< HEAD
| Field | Value |
| :--- | :--- |
| Repository URL | https://github.com/ailynb006/cse134b-hw3 |
| Part 1 Deployed URL | https://134b-hw3.netlify.app/part1/cheese.html |
| Part 2 Deployed URL | https://134b-hw3.netlify.app/ |

# Homework 5

## Web component design note `<facts-spotlight>`

- **Visitor Goal:** A visitor on the projects page wants to read a random cat fact and optionally toggle compact display mode for the card
- **Action Trace (Requesting a New Fact):** Clicking the **"Tell me something about cats"** control triggers an asynchronous `fetch()` call to the cat facts API inside `<facts-spotlight>`
- **Waiting State:** While the request is ongoing, the widget displays a loading state so the visitor knows a new fact is being fetched.
- **Success State:** When the response resolves with valid fact text, `<facts-spotlight>` updates its DOM content to display the new cat fact (and preserves any saved `compact` mode preference from `localStorage` inside a `try/catch` block)
- **Failure State:** If the network request fails or returns an error, the widget updates the DOM with a clear error message rather than leaving a broken or blank state, and a `<noscript>` fallback lets visitors when JavaScript is disabled

## Astro SSG Exercise (part 4)

This folder contains the files for the ssg exercise, demonstrating a shared footer astro component for index.astro ('/') and resume.astro ('/resume')

### Setup, Build and preview
=======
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
>>>>>>> eb17494 (completed setup)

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