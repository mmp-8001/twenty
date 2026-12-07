import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  AWAITING_PAYMENT_NAV_UNIVERSAL_IDENTIFIER,
  AWAITING_PAYMENT_VIEW_UNIVERSAL_IDENTIFIER,
  COMMISSION_AND_INCOME_NAV_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: AWAITING_PAYMENT_NAV_UNIVERSAL_IDENTIFIER,
  position: 1,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: AWAITING_PAYMENT_VIEW_UNIVERSAL_IDENTIFIER,
  folderUniversalIdentifier: COMMISSION_AND_INCOME_NAV_UNIVERSAL_IDENTIFIER,
  conditionalAvailability: visibleToRoles([
    SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
