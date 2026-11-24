import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  OPERATIONAL_PANEL_NAV_UNIVERSAL_IDENTIFIER,
  OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: OPERATIONAL_PANEL_NAV_UNIVERSAL_IDENTIFIER,
  name: 'My operational panel',
  icon: 'IconLayoutDashboard',
  position: -9,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier:
    OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  visibleToRoleUniversalIdentifiers: [SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER],
});
