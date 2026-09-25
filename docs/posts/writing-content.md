---
title: 用内置组件写内容
date: 2026-03-01
tags:
  - components
  - markdown
excerpt: 卡片、步骤、徽章与友链，在任何 markdown 文件里都能用。
---

# 用内置组件写内容

每个组件都全局注册，所以 markdown 可以直接使用。

## 卡片

<WCardList :cols="2">
  <WCard title="零配置" subtitle="布局">
  侧边栏、页内目录与上一页/下一页都从主题已经读取的同一份配置推导而来。
  </WCard>
  <WCard title="深色模式" subtitle="外观">
  默认跟随系统偏好，并提供会持久化的手动切换。
  </WCard>
</WCardList>

## 提示块

<WNote type="tip" title="提示">
  提示块由几十行 SCSS 实现，主题不引入任何 CSS 框架。
</WNote>
