import { defineNuxtPlugin } from '#app'
import { ElevateThemePlugin } from '@elevate_theme/plugins'

export default defineNuxtPlugin({
  name: 'elevate-theme',
  dependsOn: ['core'],
  setup(nuxtApp) {
    const { $registry } = nuxtApp
    $registry.register('plugin', new ElevateThemePlugin({ app: nuxtApp }))
  },
})
