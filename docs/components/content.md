# Content

## Cards

`WCard` accepts `title`, `subtitle`, `icon`, `image`, `link`, `footer` and a
`horizontal` flag. `WCardList` is a grid wrapper: set `cols` to control the
number of columns.

<WCardList :cols="3">
  <WCard title="Blog" subtitle="Built in">
  Collects posts from `/posts/`, sorts them by date and paginates the listing.
  </WCard>
  <WCard title="Search" subtitle="Local">
  Indexes every page locally and ships a worker with the site.
  </WCard>
  <WCard title="Home" subtitle="Frontmatter">
  Hero, actions and features come from the page frontmatter.
  </WCard>
</WCardList>

```md
<WCardList :cols="3">
  <WCard title="Blog" subtitle="Built in">
  Collects posts from <code>/posts/</code>.
  </WCard>
</WCardList>
```

A card with a link renders as a router link:

<WCardList :cols="2">
  <WCard title="Guide" subtitle="Start here" link="/guide/">
  Install the theme and run the docs site.
  </WCard>
  <WCard title="Configuration" subtitle="Reference" link="/guide/configuration.md">
  Every option the theme understands.
  </WCard>
</WCardList>

## Steps

`WSteps` numbers its children. `start` shifts the starting number and `type`
switches the marker style (`default` or `simple`).

<WSteps>
<WStep title="Create the site">
  Run `npm init vuepress` or add VuePress to an existing project.
</WStep>
<WStep title="Install the theme">
  `npm install vuepress-theme-github`
</WStep>
<WStep title="Configure">
  Pass `githubTheme({ ... })` as the theme in `.vuepress/config.js`.
</WStep>
<WStep title="Write">
  Add markdown files and a `sidebar` config.
</WStep>
</WSteps>

## Badges

`Badge` takes `text` and `type` (`tip`, `info`, `warning`, `danger`, `success`,
`default`) plus `vertical` to control alignment.

<WBadgeGroup>
  <Badge text="tip" type="tip" />
  <Badge text="info" type="info" />
  <Badge text="warning" type="warning" />
  <Badge text="danger" type="danger" />
  <Badge text="success" type="success" />
  <Badge text="default" type="default" />
</WBadgeGroup>

## Friend links

`FriendLinks` renders a blogroll. Pass `items` as an array of `{ name, link,
desc, avatar }`, or write them as a checkbox list in markdown and pass them in.

<FriendLinks :items="[
  { name: 'Vue', link: 'https://vuejs.org', desc: 'The Progressive JavaScript Framework' },
  { name: 'VuePress', link: 'https://vuepress.vuejs.org', desc: 'Vue-powered static site generator' },
  { name: 'Vite', link: 'https://vite.dev', desc: 'Next generation frontend tooling' },
]" />
