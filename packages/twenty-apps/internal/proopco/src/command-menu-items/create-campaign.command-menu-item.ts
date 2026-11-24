import {
  defineCommandMenuItem,
  targetObjectReadPermissions,
} from 'twenty-sdk/define';

import {
  CAMPAIGN_OBJECT_UNIVERSAL_IDENTIFIER,
  CREATE_CAMPAIGN_COMMAND_UNIVERSAL_IDENTIFIER,
  CREATE_CAMPAIGN_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

// Replaces Twenty's create button, which campaigns turn off; Agents cannot read the Audit log, so it hides from them.
export default defineCommandMenuItem({
  universalIdentifier: CREATE_CAMPAIGN_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'New campaign',
  shortLabel: 'New campaign',
  icon: 'IconPlus',
  isPinned: true,
  availabilityType: 'GLOBAL_OBJECT_CONTEXT',
  availabilityObjectUniversalIdentifier: CAMPAIGN_OBJECT_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier:
    CREATE_CAMPAIGN_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  conditionalAvailabilityExpression: targetObjectReadPermissions.auditLog,
});
