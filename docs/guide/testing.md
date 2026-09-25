# Testing

There is no test runner to install and no configuration to write: the suites are
plain Node scripts over the public entry points.

```bash
npm run lint          # ESLint, flat config
npm test              # unit tests for the pure helpers
npm run test:build    # builds a fixture site and asserts the output
npm run test:browser  # drives the built fixture in Chromium
npm run test:all      # all four, in order
```

`npm run test:browser` needs a local browser once:

```bash
npx playwright install chromium
```

## What each layer is for

| Layer | File | Catches |
| --- | --- | --- |
| Lint | `eslint.config.js` | Unused code, Vue template mistakes |
| Unit | `scripts/test.mjs` | Wrong pure logic: link resolution, slugs, locale matching, heading trees, reading time |
| Integration | `scripts/test-build.mjs` | Wrong wiring: pages generated under the wrong locale, links to routes nobody created, tag links escaping their locale |
| Browser | `scripts/test-browser.mjs` | Wrong at runtime: hydration mismatches, a table of contents that never highlights, a drawer that ignores Escape, a color mode icon that disagrees with the painted scheme |

The layers are separate on purpose. A build that prints `success` can still have
generated a page nobody links to, and a page that links correctly can still
throw on the client. Each suite covers the part the previous one cannot.

## The fixture site

`test/i18n/` is a small site with a nested locale that also moves its blog. That
shape is deliberately awkward, because it is what breaks locale handling:

```
test/i18n/docs/
├── posts/          # 3 posts, tags: shared / english
├── guide/
└── zh/
    ├── posts/      # 2 posts, tags: shared / C++ / 中文标签
    └── guide/
```

The integration suite asserts, among other things, that:

- the root listing does **not** contain a Chinese post, even though
  `/zh/posts/one.html` also starts with `/`
- `shared` exists in both locales with different contents, instead of one locale
  stealing the other's archive
- `C++` and a non-ASCII tag each get their own reachable archive
- every internal link in every generated page points at a route that exists
- a tag link inside one locale never points at another locale's archive
- a post shows its date as a `<time>` element and its reading time

## Testing your own changes

`scripts/test.mjs` is a flat list of `test('name', fn)` calls, so adding a case is
one line. Prefer testing a pure helper over a component: the border between
"works" and "looks like it works" is usually a small function, and those are the
ones the fixture site exercises end to end.
