import { rm } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

await Promise.all(
  ['lib', 'docs/.vuepress/.cache', 'docs/.vuepress/.temp', 'docs/.vuepress/dist'].map((target) =>
    rm(resolve(root, target), { recursive: true, force: true }),
  ),
)

console.log('Cleaned build output')
