import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  REPORT_NAV_UNIVERSAL_IDENTIFIER,
  REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: REPORT_NAV_UNIVERSAL_IDENTIFIER,
  name: 'Management dashboard',
  icon: 'IconLayoutDashboard',
  position: -17,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: REPORT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  conditionalAvailability: visibleToRoles([
    SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
    FULL_ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
    ADMIN_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
