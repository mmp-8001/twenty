import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
  SETTINGS_NAV_UNIVERSAL_IDENTIFIER,
  SETTINGS_VIEW_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: SETTINGS_NAV_UNIVERSAL_IDENTIFIER,
  position: 0,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: SETTINGS_VIEW_UNIVERSAL_IDENTIFIER,
  folderUniversalIdentifier: SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
  conditionalAvailability: visibleToRoles([
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
