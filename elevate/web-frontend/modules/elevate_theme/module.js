import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { defineNuxtModule, addPlugin, createResolver } from 'nuxt/kit'

// Elevate Psych Services theme for Baserow.
//
// Everything here hooks into Baserow from the outside, so no upstream file is
// edited and merging a new Baserow release can't conflict with the theme.
export default defineNuxtModule({
  meta: { name: 'elevate-theme' },

  setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    nuxt.options.alias['@elevate_theme'] = resolve('./')

    // 1. Colours. Whatever main stylesheet the earlier modules chose is wrapped so
    //    our palette variables are defined first; Baserow's are all !default.
    const previousCss = nuxt.options.css[0]
    if (!previousCss) {
      throw new Error('elevate-theme must be loaded after Baserow core modules')
    }
    mkdirSync(nuxt.options.buildDir, { recursive: true })
    const wrapper = path.join(nuxt.options.buildDir, 'elevate-theme.scss')
    writeFileSync(
      wrapper,
      `@import '${resolve('./assets/scss/overrides')}';\n` +
        `@import '${previousCss.replace(/\.scss$/, '')}';\n`
    )
    nuxt.options.css[0] = wrapper

    // 2. Logo, through Baserow's plugin logo hook.
    addPlugin(resolve('./plugin.js'))

    // 3. The collapsed sidebar shows Baserow's icon file directly, with no hook,
    //    so point that one import at the Elevate sun mark instead.
    nuxt.hook('vite:extendConfig', (config) => {
      const alias = config.resolve.alias
      const entry = {
        find: /^@baserow\/modules\/core\/static\/img\/logoOnly\.svg/,
        replacement: resolve('./static/img/logo-mark.png'),
      }
      if (Array.isArray(alias)) {
        alias.unshift(entry)
      } else {
        config.resolve.alias = [
          entry,
          ...Object.entries(alias || {}).map(([find, replacement]) => ({
            find,
            replacement,
          })),
        ]
      }
    })

    // 4. Favicons and page title. Core's favicon links carry keys, so links with
    //    the same keys replace them.
    nuxt.hook('nitro:config', (nitroConfig) => {
      nitroConfig.publicAssets ||= []
      nitroConfig.publicAssets.push({ baseURL: '/', dir: resolve('./public') })
    })
    const head = nuxt.options.app.head
    head.title = 'Elevate'
    head.titleTemplate = '%s | Elevate'
    const sizes = { 16: '16x16', 32: '32x32', 48: '64x64', 192: '192x192' }
    const keyFor = { 16: 'favicon-16', 32: 'favicon-32', 48: 'favicon-64', 192: 'favicon-192' }
    head.link = (head.link || []).filter((l) => !(l.rel === 'icon' && l.key?.startsWith('favicon-')))
    for (const n of [16, 32, 48, 192]) {
      head.link.push({
        rel: 'icon',
        type: 'image/png',
        href: `/elevate/favicon_${n}.png`,
        sizes: sizes[n],
        key: keyFor[n],
      })
    }
  },
})
