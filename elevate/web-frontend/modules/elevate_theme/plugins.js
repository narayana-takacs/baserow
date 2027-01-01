import { BaserowPlugin } from '@baserow/modules/core/plugins'
import ElevateLogo from '@elevate_theme/components/ElevateLogo'

export class ElevateThemePlugin extends BaserowPlugin {
  static getType() {
    return 'elevate_theme'
  }

  // Baserow's Logo component shows the logo of the plugin with the highest order.
  // Enterprise uses 100, so this wins even if those modules are ever built in.
  getLogoComponent() {
    return ElevateLogo
  }

  getLogoComponentOrder() {
    return 1000
  }
}
