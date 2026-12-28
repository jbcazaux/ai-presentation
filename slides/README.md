# Slides and exercise of the AI course

One React app, built with [robe-ui](https://github.com/jbcazaux/robe-ui):

- **Slides:** the presentation, one slide at a time.
- **RAG exercise:** one page per step, for people to follow at their own pace.

## Run it

robe-ui is a private package, on GitHub Packages. Once per computer, give npm a
[classic token](https://github.com/settings/tokens/new?scopes=read:packages&description=robe-ui)
with the `read:packages` scope, from an account that can read the package. It is
saved in your home folder, not in this project:

```sh
npm config set //npm.pkg.github.com/:_authToken=YOUR_TOKEN
```

Then:

```sh
npm install
npm run dev
```

## Put it online

Each push to `main` that changes this folder tests the app, builds it and
publishes it on GitHub Pages: see `.github/workflows/site.yml`. If a test fails,
the site stays as it was.

The public site never contains the speaker notes: `npm run build` takes them
out. To present with your notes, use `npm run dev`.

Do this once, in the settings on GitHub:

1. In the **robe-ui package**, under "Manage Actions access", add this
   repository with the Read role.
2. In **this repository**, under "Pages", choose "GitHub Actions" as the source.

## Present

| Key                    | What it does                              |
| ---------------------- | ----------------------------------------- |
| → or Space, ←          | Next, previous                            |
| Home, End              | First, last slide                         |
| N                      | Speaker notes, in their own window (not on the public site) |
| O                      | List of all slides                        |
| F                      | Full screen                               |

The two windows stay on the same slide, whichever one you use to move. Both must
be open in the same browser.

## Change the content

The text comes from two Notion pages, saved in `content/slides.md` and
`content/rag.md`. The app doesn't read Notion by itself: after a change in
Notion, these files must be updated.

- Each slide starts with `## N. Title`, and slides are separated by `---`.
- A block called "Speaker notes" never appears on a slide. In the exercise, a
  switch shows it.
- A heading with nothing under it is displayed with "TODO" in front.
- Long slides have two tabs: see `TABS` in `src/presentation/screens.ts`.
- `src/presentation/SlideBody.tsx` chooses how each slide looks: a flow, cards,
  two columns to compare, a chart... A slide that isn't listed there gets a
  simple default look.
- `src/presentation/chapters.ts` gives each chapter its color, from the design
  tokens.
- In the exercise, `src/exercise/parts.ts` finds the parts that have their own
  look: "Your turn" (text followed by a "Hint" or "Solution" toggle), "Check:",
  and lists of four names or more. `src/exercise/phases.ts` groups the steps and
  gives each group its color.

Then run `npm test`: it checks that every word of the two files is understood.

## Update robe-ui

```sh
npm install --save-exact @jbcazaux/robe-ui@latest
npm test && npm run build
```
