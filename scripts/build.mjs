import { cp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const src = resolve(root, 'src')
const lib = resolve(root, 'lib')

// `src` is plain JavaScript and already ESM, so publishing is a straight copy.
// Keeping `lib` identical to `src` means stack traces and source maps stay
// readable without a build step to debug.
await rm(lib, { recursive: true, force: true })
await mkdir(lib, { recursive: true })
await cp(src, lib, { recursive: true })

if (!existsSync(resolve(lib, 'node/index.js'))) {
  throw new Error('Build did not produce lib/node/index.js')
}

console.log('Built theme into lib/')
