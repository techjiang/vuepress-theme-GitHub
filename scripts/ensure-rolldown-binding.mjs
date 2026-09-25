/**
 * 确保 rolldown 的原生绑定存在。
 *
 * 背景：Vite 8 通过 rolldown 编译，rolldown 把原生二进制拆成一组
 * 平台专属的 `@rolldown/binding-*` 包，并以 **optionalDependency** 声明。
 *
 * npm 在安装 optional 依赖时，会先校验该包的 `engines.node`。这些绑定包声明的是
 * `^20.19.0 || >=22.12.0`，而腾讯云 EdgeOne Makers 构建环境预装的 Node 最高只到
 * `22.11.0`。于是 npm **静默跳过**绑定包（只有一条 EBADENGINE 警告），
 * 结果是构建阶段 rolldown 抛 `Cannot find module '../rolldown-binding...node'`，
 * 整个部署失败。
 *
 * 这里做一件事：构建前检查绑定是否就位，缺失就按当前平台显式装回来。
 * 显式安装（而不是走 optional 解析）可以绕开 engines 校验 —— npm 对直接依赖
 * 只给 EBADENGINE 警告，不会跳过。
 *
 * 脚本在任何情况下都不会让安装流程失败：装不上就打印提示并退出 0，
 * 让后续构建自己报错（信息更明确）。
 */
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)

/** 读取 rolldown 的版本，读不到说明依赖没装，直接跳过。 */
function readRolldownVersion() {
  for (const id of ['rolldown/package.json', 'vite/package.json']) {
    try {
      const pkg = require(id)
      if (id.startsWith('rolldown')) return pkg.version
      // vite 把 rolldown 作为直接依赖，版本从 vite 的依赖图里取
      const dep = pkg.dependencies?.rolldown
      if (dep) {
        const resolved = require(`rolldown/package.json`)
        return resolved.version
      }
    } catch {
      // 继续尝试下一个入口
    }
  }
  return null
}

/** 判断当前环境是 glibc 还是 musl。 */
function detectLibc() {
  if (process.platform !== 'linux') return null
  if (existsSync('/lib/libc.musl-x86_64.so.1') || existsSync('/lib/ld-musl-x86_64.so.1')) {
    return 'musl'
  }
  /**
   * 用 process.report 拿 glibc 版本是 Node 的官方手段。
   * 拿不到时按 glibc 处理 —— Alpine 等 musl 环境会命中上面的文件探测。
   */
  try {
    const report = process.report?.getReport?.()
    if (report?.header?.glibcVersionRuntime) return 'gnu'
  } catch {
    // report 不可用时按 glibc 处理
  }
  return 'gnu'
}

/** 把当前平台映射到 rolldown 绑定包名。 */
function bindingPackageName() {
  const { platform, arch } = process
  const libc = detectLibc()

  const table = {
    'darwin/arm64': '@rolldown/binding-darwin-arm64',
    'darwin/x64': '@rolldown/binding-darwin-x64',
    'win32/arm64': '@rolldown/binding-win32-arm64-msvc',
    'win32/x64': '@rolldown/binding-win32-x64-msvc',
    'linux/arm64': `@rolldown/binding-linux-arm64-${libc}`,
    'linux/x64': `@rolldown/binding-linux-x64-${libc}`,
    'linux/arm': '@rolldown/binding-linux-arm-gnueabihf',
    'linux/ppc64': '@rolldown/binding-linux-ppc64-gnu',
    'linux/s390x': '@rolldown/binding-linux-s390x-gnu',
    'freebsd/x64': '@rolldown/binding-freebsd-x64',
    'android/arm64': '@rolldown/binding-android-arm64',
  }

  return table[`${platform}/${arch}`] ?? null
}

/** 绑定包是否已经可用。 */
function bindingInstalled(name) {
  try {
    require.resolve(`${name}/package.json`)
    return true
  } catch {
    return false
  }
}

const version = readRolldownVersion()

if (!version) {
  // rolldown 没被装上：本该如此（比如只装生产依赖的纯客户端场景）。
  process.exit(0)
}

const name = bindingPackageName()

if (!name) {
  // 未知平台，交回给 rolldown 自己报错。
  process.exit(0)
}

if (bindingInstalled(name)) {
  process.exit(0)
}

console.log(`[rolldown] 缺少原生绑定 ${name}，正在为 Node ${process.versions.node} 补装…`)

try {
  execFileSync(
    process.platform === 'win32' ? 'npm.cmd' : 'npm',
    ['install', '--no-save', '--no-audit', '--no-fund', '--ignore-scripts', `${name}@${version}`],
    { cwd: root, stdio: 'inherit' },
  )
} catch {
  console.error(
    `[rolldown] 补装 ${name} 失败。若构建随后报 “Cannot find module ...rolldown-binding...”，\n` +
      '请把构建环境的 Node 升到 22.12.0 或以上，或手动安装该绑定包。',
  )
  process.exit(0)
}

if (bindingInstalled(name)) {
  console.log(`[rolldown] 已补装 ${name}@${version}`)
} else {
  console.error(`[rolldown] 补装后仍未找到 ${name}，构建可能失败。`)
}
