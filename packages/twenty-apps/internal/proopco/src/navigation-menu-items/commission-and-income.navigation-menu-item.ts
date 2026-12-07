import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  COMMISSION_AND_INCOME_NAV_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: COMMISSION_AND_INCOME_NAV_UNIVERSAL_IDENTIFIER,
  name: 'Commission and income',
  icon: 'IconCoins',
  position: -14,
  type: NavigationMenuItemType.FOLDER,
  conditionalAvailability: visibleToRoles([
    SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
