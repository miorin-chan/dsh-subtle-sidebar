import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { bySel, pointerAway, pressLetterShortcut, type Pilot } from '@miorin/dsh-plugin-shots'

const left = bySel('button[data-sidebar-toggle]')
const right = bySel('button[data-sidebar-right-expand]')
const rail = `(${left})?.closest('[data-window-drag]')?.parentElement`
const composerCard = `[...document.querySelectorAll('[data-composer-card]')].find(e => e.getClientRects().length) ?? null`

export default {
  async seed({ home }) {
    const patch = join(home, 'profiles/web/cordis.patch.yml')
    await writeFile(patch, (await readFile(patch, 'utf8')).replace('name: Fixture model', 'name: 演示模型'))
  },
  scenes: [{
    id: 'main',
    async capture(page) {
      // CDP requires `mobile` on Emulation.setDeviceMetricsOverride, and capture.mts already passes
      // `scale: 2` for non-mobile frames; keeping dpr=1 yields crisp 2x Retina (1920x1120) without 4x doubling.
      await page.session.send('Emulation.setDeviceMetricsOverride', {
        width: 960, height: 560, deviceScaleFactor: 1, mobile: false,
      })
      const collapsed = `document.querySelector('[data-sidebar-collapsed]:has([data-slot="sidebar"])')`
      const bindings = await page.waitFor(`(() => {
        const left = (${left})?.getAttribute('aria-keyshortcuts')
        const right = (${right})?.getAttribute('aria-keyshortcuts')
        if (!document.querySelector('[data-dsh-subtle-sidebar]') || !${collapsed}
          || !left?.endsWith('+B')) return false
        return { left, right }
      })()`) as { left: string, right: string }
      const startup = await page.eval(`(${left})?.getAttribute('aria-label')`)
      await pressLetterShortcut(page, bindings.left, 'B')
      const opened = await page.waitFor(`!${collapsed} && (${left})?.getAttribute('aria-label') === '收起侧边栏' && (${left}).getAttribute('aria-label')`)
      await pressLetterShortcut(page, bindings.left, 'B')
      await pointerAway(page)
      const witness = await page.waitFor(`(() => {
        const sidebar = ${rail}
        const toggle = ${left}
        const label = toggle?.getAttribute('aria-label')
        const width = sidebar?.getBoundingClientRect().width
        if (!${collapsed} || label !== '打开侧边栏' || !(width > 0 && width < 80)) return false
        return { collapsed: true, visibleWidth: Math.round(width), toggleLabel: label,
          leftBinding: toggle.getAttribute('aria-keyshortcuts'), rightBinding: (${right})?.getAttribute('aria-keyshortcuts') }
      })()`)
      // Retain the genuine new-session view so the rail reads as the collapsed layout.
      return { finder: rail, frame: [left, composerCard, 'document.documentElement'], padding: 0,
        witness: { startup, openedWithShortcut: opened, restored: witness } }
    },
  }],
} satisfies Pilot
