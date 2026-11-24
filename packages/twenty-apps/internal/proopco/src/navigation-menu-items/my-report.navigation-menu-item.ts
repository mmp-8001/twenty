import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  AGENT_ROLE_UNIVERSAL_IDENTIFIER,
  MY_REPORT_NAV_UNIVERSAL_IDENTIFIER,
  REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: MY_REPORT_NAV_UNIVERSAL_IDENTIFIER,
  name: 'My report',
  icon: 'IconChartBar',
  position: -18,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  visibleToRoleUniversalIdentifiers: [AGENT_ROLE_UNIVERSAL_IDENTIFIER],
});
