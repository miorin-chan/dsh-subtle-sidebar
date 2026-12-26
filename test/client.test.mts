import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTestContext, loadClientBundle } from '@miorin/dsh-plugin-test-kit'
import { createElement } from 'react'
import { create, act } from 'react-test-renderer'

const bundle = loadClientBundle(new URL('../client.js', import.meta.url), {
  expectedId: '@miorin/dsh-subtle-sidebar',
})

function fixture({ collapsed = false, knownFrame = true } = {}) {
  let toggles = 0
  const ctx = createTestContext({
    services: {
      layout: { toggleSidebar() { toggles += 1 } },
    },
  })
  bundle.plugin.apply(ctx)
  function mount() {
    const entry = ctx.slots.require('shell.overlay')
    assert.equal(entry.options.id, 'dsh-subtle-sidebar')
    let root
    act(() => {
      root = create(createElement(entry.component), {
        createNodeMock: () => ({
          closest: () => ({
            parentElement: knownFrame ? { matches: () => true, hasAttribute: () => collapsed } : null,
          }),
        }),
      })
    })
    return () => act(() => root.unmount())
  }
  return {
    mount,
    hasSlot: () => ctx.slots.has('shell.overlay'),
    toggleCount: () => toggles,
    async dispose() {
      await ctx.dispose()
      ctx.assertClean()
    },
  }
}

test('declares only the layout and slots service injections', () => {
  assert.deepEqual([...bundle.plugin.inject], ['layout', 'slots'])
})

test('collapses the native sidebar once without reopening it on a slot remount', async () => {
  const f = fixture()
  assert.equal(f.hasSlot(), true)
  f.mount()()
  f.mount()()
  assert.equal(f.toggleCount(), 1)
  await f.dispose()
  assert.equal(f.hasSlot(), false)
})

test('leaves an already closed sidebar and an unrecognized frame alone', async () => {
  for (const options of [{ collapsed: true }, { knownFrame: false }]) {
    const f = fixture(options)
    f.mount()()
    assert.equal(f.toggleCount(), 0)
    await f.dispose()
  }
})
