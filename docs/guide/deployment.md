# Deployment

The theme is a normal VuePress 2 theme, so the documentation site is deployed the
same way as any other VuePress site: build it, then serve the directory
`docs/.vuepress/dist`.

```bash
npm install
npm run docs:build  # build the theme into lib/, then the site into docs/.vuepress/dist
```

`docs:build` builds the theme first, so it is the only command a host needs:

```
install:  npm ci
build:    npm run docs:build
output:   docs/.vuepress/dist
```

## Install command

Whatever platform you use, the build has to run from the repository root and it
has to build the **theme** before it builds the **site**. `docs/.vuepress/config.js`
imports the theme from `../../lib/node/index.js`, and `lib/` is generated — it is
not committed. That is why `docs:build` is `node scripts/build.mjs && vuepress
build docs` rather than a bare `vuepress build docs`.

Order matters. Running `vuepress build docs` on its own on a fresh checkout
fails before it renders anything:

```
[UNRESOLVED_IMPORT] Could not resolve '../../lib/node/index.js' in docs/.vuepress/config.js
```

Building twice is harmless — `scripts/build.mjs` replaces `lib/`. If a host
requires a separate build command, `npm run build && npm run docs:build` is
equivalent and still correct.

`npm ci` needs the lockfile to be in sync with `package.json`. If you edited
dependencies by hand, run `npm install` once and commit the updated
`package-lock.json`.

## Static hosting

The generated site is plain HTML, CSS and JS, so any static host works:

| Host | What to set |
| --- | --- |
| EdgeOne Pages | install `npm ci`, build `npm run docs:build`, output `docs/.vuepress/dist`, Node **22.18** or newer |
| Vercel | same commands, output directory `docs/.vuepress/dist` |
| Netlify | same commands, publish directory `docs/.vuepress/dist` |
| GitHub Pages | run `npm run docs:build`, publish `docs/.vuepress/dist` to the Pages branch |
| Any web server | copy `docs/.vuepress/dist` to the document root |

## Things that break a static build

Three failures cover almost every broken deploy of a VuePress repository
connected to a host's Git integration.

### 1. The platform reports `CNB not authorized`

The host cannot read the repository. This is a credential problem, not a code
problem: for a private CNB repository you have to connect the host to CNB with an
access token (read access to the repository is enough), or make the repository
public. The build never really starts, so nothing in the repository can fix it.

### 2. Build failures from the `main` branch

`main` only holds the bootstrap commit — `.gitignore`, `LICENSE` and `README.md`.
There is no `package.json`, so any deploy branch that points at `main` fails with
`No package.json found` or `Could not read package.json`, and there is no
VuePress site to build there in the first place.

Deploy the branch that contains the theme (the release branch), or merge that
branch into `main` first. The output directory is always `docs/.vuepress/dist`.

### 3. Build failures from a missing `lib/`

`docs/.vuepress/config.js` imports `../../lib/node/index.js`. `lib/` is in
`.gitignore`, so a host whose build command is a bare `vuepress build docs`
fails on the missing theme with `Could not resolve '../../lib/node/index.js'`.

`npm run docs:build` already builds the theme first. Only a host that overrides
the command with `vuepress build docs` runs into this — use `npm run docs:build`
there too, or prefix it with `npm run build`.

## Node version

The build needs **Node 22.18 or newer**. That is the floor VuePress `2.0.0-rc.31`
itself declares, and Vite 8 and `@vueuse/core` 15 pull the transitive tree up to
at least Node 20.19, so anything older fails inside `npm install` before the
theme is even built. `package.json` declares the same floor in `engines`, and
CI pins `node:22.20`.

Set the Node version in the platform settings, or pin it in the repository with
an `.nvmrc`:

```
22.20
```

## SPA fallback

The site is a single page application with prerendered HTML. Every generated
route is written as a real file (`/guide/` becomes `guide/index.html`, and
`404.html` is generated too), so no rewrite rule is usually needed. If your
host serves only the exact file paths, add a fallback to `/404.html` so unknown
URLs render the theme's 404 page.
