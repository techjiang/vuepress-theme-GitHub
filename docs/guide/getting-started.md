# Getting started

## Install

```bash
npm install vuepress@2.0.0-rc.31 vuepress-theme-github
```

> `vuepress` is a peer dependency. The theme is tested against `2.0.0-rc.31`.

## Wire up the theme

Create `docs/.vuepress/config.js`:

```js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  title: 'My project',
  theme: githubTheme({
    repo: 'https://github.com/you/your-repo',
  }),
})
```

## Run it

```bash
vuepress dev docs    # local development
vuepress build docs  # production build
```

## What you get

| Feature | Controlled by |
| --- | --- |
| Repository button | `repo` |
| Navbar links | `navbar` |
| File tree | `sidebar` |
| Readme typography | always on |
| Edit link | `editLink` |
