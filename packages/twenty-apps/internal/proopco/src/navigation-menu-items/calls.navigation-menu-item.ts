import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  CALLS_NAV_UNIVERSAL_IDENTIFIER,
  CALLS_VIEW_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: CALLS_NAV_UNIVERSAL_IDENTIFIER,
  position: -10,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: CALLS_VIEW_UNIVERSAL_IDENTIFIER,
  visibleToRoleUniversalIdentifiers: [ADMIN_ROLE_UNIVERSAL_IDENTIFIER],
});
