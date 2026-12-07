import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  REASONS_NAV_UNIVERSAL_IDENTIFIER,
  REASONS_VIEW_UNIVERSAL_IDENTIFIER,
  SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: REASONS_NAV_UNIVERSAL_IDENTIFIER,
  position: 1,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: REASONS_VIEW_UNIVERSAL_IDENTIFIER,
  folderUniversalIdentifier: SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
  conditionalAvailability: visibleToRoles([
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
