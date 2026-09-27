---
title: 你好，VuePress
date: 2026-01-12
tags:
  - vuepress
  - release
excerpt: 这个主题为什么存在，以及「独立实现」换来了什么。
cover: /images/logo.png
---

# 你好，VuePress

这个主题最初脱胎于 VuePress 默认主题的一个分支，后来长得比它更远。默认主题带了一套基于
`sass-palette`、比当前 release candidate 更早的设计系统；继承它意味着继承弃用告警，以及
一套在 rc 之间不断漂移的 API。

所以这个主题被从零重写了。

## 「独立实现」意味着什么

- 没有 `extends: '@vuepress/theme-default'`
- 每个布局 —— navbar、sidebar、toc、home、blog、404 —— 都在本包内
- 运行时依赖只有 `vuepress`、`@vuepress/bundler-vite` 与 `sass`
- 行为插件（搜索、git、seo、shiki）是组合出来的，不是继承来的
