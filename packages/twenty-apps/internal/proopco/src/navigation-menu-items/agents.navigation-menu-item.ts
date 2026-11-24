import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ADMINS_NAV_UNIVERSAL_IDENTIFIER,
  AGENTS_NAV_UNIVERSAL_IDENTIFIER,
  AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: AGENTS_NAV_UNIVERSAL_IDENTIFIER,
  position: 0,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: AGENTS_VIEW_UNIVERSAL_IDENTIFIER,
  folderUniversalIdentifier: ADMINS_NAV_UNIVERSAL_IDENTIFIER,
  visibleToRoleUniversalIdentifiers: [
    SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ],
});
