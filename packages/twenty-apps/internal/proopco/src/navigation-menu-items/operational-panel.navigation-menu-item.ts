import {
  defineNavigationMenuItem,
  NavigationMenuItemType,
} from 'twenty-sdk/define';

import {
  OPERATIONAL_PANEL_NAV_UNIVERSAL_IDENTIFIER,
  OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';
import { visibleToRoles } from 'src/utils/visible-to-roles.util';

export default defineNavigationMenuItem({
  universalIdentifier: OPERATIONAL_PANEL_NAV_UNIVERSAL_IDENTIFIER,
  name: 'My operational panel',
  icon: 'IconLayoutDashboard',
  position: -9,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier:
    OPERATIONAL_PANEL_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  conditionalAvailability: visibleToRoles([
    SUPERVISOR_ROLE_UNIVERSAL_IDENTIFIER,
  ]),
});
