import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: SETTINGS_AND_REASONS_NAV_UNIVERSAL_IDENTIFIER,
  name: 'Settings and reasons',
  icon: 'IconSettings',
  position: -12,
  type: NavigationMenuItemType.FOLDER,
  conditionalAvailability: visibleToRoles([
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
